import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, assessDependency, assessAll, summarize, mapLimit, MAX_DEPS } from '../src/lib/health.js';
import { NOW, fakeFetch, memCache } from './fixtures.js';

const a = (name, ecosystem = 'npm', extra = {}) => assessDependency({ ecosystem, name }, { fetchJson: fakeFetch(), now: NOW, ...extra });

test('deprecated package is critical, with the maintainer message and a successor', async () => {
  const r = await a('request');
  assert.equal(r.risk, 'critical');
  assert.match(r.reasons[0], /deprecated.*issues\/3142/);
  assert.match(r.successor, /fetch/);
  assert.equal(r.latest, '2.88.2');
  assert.equal(r.lastRelease, '2020-02-11T16:35:36Z');
});

test('archived repository is critical (scorecard reason)', async () => {
  const r = await a('old-archived');
  assert.equal(r.risk, 'critical');
  assert.equal(r.repo, 'github.com/someone/old-archived');
  assert.ok(r.reasons.some((x) => /archived/.test(x)));
});

test('11 years without a release and Maintained 0 is high, with successor', async () => {
  const r = await a('nose', 'pypi');
  assert.equal(r.risk, 'high');
  assert.ok(r.reasons.some((x) => /No release for 11\.5 years/.test(x)));
  assert.ok(r.reasons.some((x) => /Maintained" 0\/10/.test(x)));
  assert.equal(r.successor, 'pytest');
  assert.equal(r.link, 'https://pypi.org/project/nose/');
});

test('recent release is ok and costs a single API call', async () => {
  const calls = [];
  const r = await assessDependency({ ecosystem: 'npm', name: 'express' }, { fetchJson: fakeFetch(calls), now: NOW });
  assert.equal(r.risk, 'ok');
  assert.equal(calls.length, 1);
  assert.equal(r.successor, null);
});

test('2.5 years quiet but actively maintained repo stays ok; 2+ years with no repo data is medium', async () => {
  assert.equal((await a('quiet-but-fine')).risk, 'ok');
  const s = await a('stale-two-years');
  assert.equal(s.risk, 'medium');
});

test('unknown package and failed lookup are "unknown", not errors', async () => {
  assert.equal((await a('no-such-pkg-xyz')).risk, 'unknown');
  const f = await a('boom');
  assert.equal(f.risk, 'unknown');
  assert.match(f.reasons[0], /Lookup failed: deps.dev HTTP 503/);
  assert.equal((await assessDependency({ ecosystem: 'cargo', name: 'x' }, { fetchJson: fakeFetch(), now: NOW })).risk, 'unknown');
});

test('cache avoids repeat calls', async () => {
  const calls = []; const cache = memCache();
  await assessDependency({ ecosystem: 'pypi', name: 'nose' }, { fetchJson: fakeFetch(calls), cache, now: NOW });
  const n = calls.length;
  const r = await assessDependency({ ecosystem: 'pypi', name: 'nose' }, { fetchJson: fakeFetch(calls), cache, now: NOW });
  assert.equal(calls.length, n);
  assert.equal(r.risk, 'high');
});

test('assessAll sorts by risk, counts, truncates, and summarize lists only actionable', async () => {
  const deps = ['express', 'request', 'stale-two-years', 'old-archived', 'nope'].map((name) => ({ ecosystem: 'npm', name }));
  deps.push({ ecosystem: 'pypi', name: 'nose' });
  const rep = await assessAll(deps, { fetchJson: fakeFetch(), now: NOW });
  assert.deepEqual(rep.results.map((r) => r.risk), ['critical', 'critical', 'high', 'medium', 'unknown', 'ok']);
  assert.deepEqual(rep.counts, { critical: 2, high: 1, medium: 1, unknown: 1, ok: 1 });
  const text = summarize(rep);
  assert.match(text, /^Scanned 6 dependencies: 2 critical, 1 high, 1 medium, 1 unknown, 1 ok\./);
  assert.ok(!/express/.test(text));
  assert.match(text, /\[CRITICAL\] npm:request@2\.88\.2/);
  const many = Array.from({ length: MAX_DEPS + 5 }, (_, i) => ({ ecosystem: 'npm', name: 'p' + i }));
  const big = await assessAll(many, { fetchJson: async () => null, now: NOW });
  assert.equal(big.results.length, MAX_DEPS);
  assert.equal(big.truncated, 5);
});

test('mapLimit keeps order and respects the limit', async () => {
  let live = 0; let peak = 0;
  const out = await mapLimit([5, 1, 3, 2, 4], 2, async (x) => { live++; peak = Math.max(peak, live); await new Promise((r) => setTimeout(r, x)); live--; return x * 10; });
  assert.deepEqual(out, [50, 10, 30, 20, 40]);
  assert.ok(peak <= 2);
});

test('classify thresholds', () => {
  const base = { found: true, latest: '1', deprecated: false, archived: false, maintainedScore: null };
  assert.equal(classify({ ...base, lastRelease: '2026-01-01T00:00:00Z' }, NOW).risk, 'ok');
  assert.equal(classify({ ...base, lastRelease: '2024-11-01T00:00:00Z' }, NOW).risk, 'medium');
  assert.equal(classify({ ...base, lastRelease: '2023-01-01T00:00:00Z' }, NOW).risk, 'high');
  assert.equal(classify({ ...base, lastRelease: '2023-01-01T00:00:00Z', maintainedScore: 9 }, NOW).risk, 'medium');
  assert.equal(classify({ ...base, lastRelease: '2025-06-01T00:00:00Z', maintainedScore: 0 }, NOW).risk, 'medium');
});
