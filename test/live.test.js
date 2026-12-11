// Live checks against deps.dev (network). Run: npm run test:live
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assessAll, Budget } from '../src/lib/health.js';
import { parseManifest } from '../src/lib/parse.js';
import { BUDGETS } from '../src/service.js';
import { memCache } from './fixtures.js';

const fetchJson = async (url, init) => {
  const r = await fetch(url, init);
  if (r.status === 404) return null;
  if (!r.ok) throw Object.assign(new Error('deps.dev HTTP ' + r.status), { status: r.status });
  return r.json();
};
const sample = (f) => readFileSync(new URL('../samples/' + f, import.meta.url), 'utf8');
const show = (rep) => { for (const r of rep.results) console.log(r.risk.padEnd(8), r.ecosystem + ':' + r.name, '|', r.reasons.join(' ').slice(0, 140)); };

test('real packages', { skip: !process.env.LIVE, timeout: 60000 }, async () => {
  const deps = [['npm', 'request'], ['npm', 'express'], ['npm', 'node-sass'], ['npm', 'tslint'], ['npm', 'moment'], ['pypi', 'nose'], ['pypi', 'requests'], ['pypi', 'mock']].map(([ecosystem, name]) => ({ ecosystem, name }));
  const rep = await assessAll(deps, { fetchJson, budget: new Budget(BUDGETS.ui) });
  show(rep);
  const by = Object.fromEntries(rep.results.map((r) => [r.name, r.risk]));
  assert.equal(by.request, 'critical');
  assert.equal(by.express, 'ok');
  assert.equal(by.requests, 'ok');
  assert.ok(['high', 'medium', 'critical'].includes(by.nose));
});

test('demo samples (the video)', { skip: !process.env.LIVE, timeout: 60000 }, async () => {
  for (const f of ['demo-package.json', 'demo-requirements.txt']) {
    const { deps } = parseManifest(sample(f), f);
    const rep = await assessAll(deps, { fetchJson, budget: new Budget(BUDGETS.ui) });
    console.log('\n' + f, JSON.stringify(rep.counts), 'calls', rep.calls); show(rep);
    assert.equal(rep.pending, 0);
    assert.ok(rep.counts.critical + rep.counts.high >= 3, f + ': at least three critical or high');
  }
});

test('147-dependency package.json within the UI budget (19 s, 90 requests per call)', { skip: !process.env.LIVE, timeout: 180000 }, async () => {
  const { deps } = parseManifest(sample('big-package.json'), 'package.json');
  const cache = memCache();
  let rep; let rounds = 0; let calls = 0;
  const t0 = Date.now();
  do {
    const t = Date.now();
    rep = await assessAll(deps, { fetchJson, cache, budget: new Budget(BUDGETS.ui) });
    rounds++; calls += rep.calls;
    console.log(`round ${rounds}: ${((Date.now() - t) / 1000).toFixed(1)} s, ${rep.calls} requests, pending ${rep.pending}`);
    assert.ok(rep.calls <= 90);
    assert.ok(Date.now() - t < 20000);
  } while (rep.pending && rounds < 6);
  console.log(`total ${((Date.now() - t0) / 1000).toFixed(1)} s, ${calls} requests, ${rounds} rounds`, JSON.stringify(rep.counts));
  assert.equal(rep.pending, 0);
  assert.ok(rep.counts.unknown <= 3, 'lookups should not fail: ' + rep.results.filter((r) => r.risk === 'unknown').map((r) => r.name + ' ' + r.reasons[0]).join('; '));
});
