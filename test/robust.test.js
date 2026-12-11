// Hardening: big manifests (budget, batching, continuation), retries/timeouts, workspace and pyproject variants, bad input.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseManifest } from '../src/lib/parse.js';
import { assessAll, robustFetch, Budget, BudgetError, summarize, PENDING_REASON, MAX_DEPS } from '../src/lib/health.js';
import { NOW, fakeFetch, memCache } from './fixtures.js';

const names = (r) => r.deps.map((d) => d.name).sort();

// ---------- npm workspaces ----------
test('pnpm/yarn workspace root: workspace:, catalog:, patch:, portal: and git specs', () => {
  const r = parseManifest(JSON.stringify({
    name: 'mono', private: true, workspaces: ['packages/*'],
    dependencies: { '@acme/core': 'workspace:*', lodash: 'catalog:', 'left-pad': 'patch:left-pad@npm%3A1.3.0#./patches/lp.patch', local: 'portal:../local', gh: 'github:user/repo' },
    devDependencies: { typescript: 'catalog:default', tslint: '^6.1.3' },
    pnpm: { overrides: { request: '2.88.2' } },
  }), 'package.json');
  assert.deepEqual(names(r), ['left-pad', 'lodash', 'tslint', 'typescript']);
  assert.equal(r.deps.find((d) => d.name === 'left-pad').spec, '1.3.0');
  assert.equal(r.deps.find((d) => d.name === 'lodash').spec, '*');
  assert.ok(r.notes.some((n) => /workspace root/.test(n)));
  assert.ok(r.notes.some((n) => /3 local, git or workspace dependencies skipped/.test(n)));
});

test('yarn workspace root with no dependencies of its own is not an error, it explains', () => {
  const r = parseManifest(JSON.stringify({ private: true, workspaces: { packages: ['apps/*', 'libs/*'] } }));
  assert.equal(r.deps.length, 0);
  assert.match(r.notes[0], /workspace root/);
});

// ---------- pyproject variants ----------
test('Poetry: main, dev and group tables; python, path and git deps skipped', () => {
  const r = parseManifest(`[tool.poetry]
name = "svc"

[tool.poetry.dependencies]
python = "^3.10"
requests = "^2.31"
Django = { version = "^4.2", extras = ["argon2"] }
"zope.interface" = "*"   # quoted key
mylib = { path = "../mylib", develop = true }
gitdep = { git = "https://github.com/a/b.git" }

[tool.poetry.dev-dependencies]
nose = "*"

[tool.poetry.group.test.dependencies]
pytest = "^8.0"
mock = {version = ">=4"}

[build-system]
requires = ["poetry-core"]
`, 'pyproject.toml');
  assert.equal(r.format, 'pyproject.toml');
  assert.deepEqual(r.deps.map((d) => [d.name, d.spec, d.dev]), [
    ['requests', '^2.31', false], ['django', '^4.2', false], ['zope-interface', '*', false],
    ['nose', '*', true], ['pytest', '^8.0', true], ['mock', '>=4', true]]);
});

test('PEP 621 variants: one-line list, brackets and # inside strings, comments, uv and PDM dev tables', () => {
  const r = parseManifest(`[project]
name = "x"
dependencies = ["httpx>=0.27", "requests[socks]>=2", 'pytz']
[project.optional-dependencies]
docs = [  # the docs ] build
  "sphinx>=7",  # ] tricky
  "mkdocs ; python_version >= '3.9'",
]
[tool.uv]
dev-dependencies = ["ruff"]
[tool.pdm.dev-dependencies]
lint = ["flake8"]
`);
  assert.deepEqual(r.deps.map((d) => [d.name, d.dev]), [['httpx', false], ['requests', false], ['pytz', false], ['sphinx', true], ['mkdocs', true], ['ruff', true], ['flake8', true]]);
});

test('pyproject with dynamic dependencies explains; unclosed list is an error', () => {
  const r = parseManifest('[project]\nname = "x"\ndynamic = ["version", "dependencies"]\n');
  assert.equal(r.deps.length, 0);
  assert.match(r.notes[0], /dynamic/);
  assert.throws(() => parseManifest('[project]\ndependencies = [\n "a",\n'), /not closed/);
});

// ---------- requirements.txt ----------
test('pip-compile output with hashes, parenthesised versions, editable and URL lines', () => {
  const r = parseManifest([
    '# via pip-compile', 'django==4.2.7 \\', '    --hash=sha256:aaa \\', '    --hash=sha256:bbb', '    # via -r requirements.in',
    'nose (>=1.3)', '-e .', '-e git+https://x/y.git#egg=y', './local/pkg', 'requests==2.31.0 \\', '    --hash=sha256:ccc',
  ].join('\n'), 'requirements.txt');
  assert.deepEqual(r.deps.map((d) => [d.name, d.spec]), [['django', '==4.2.7'], ['nose', '>=1.3'], ['requests', '==2.31.0']]);
});

// ---------- bad input ----------
test('bad input gives a clear error, never a crash', () => {
  assert.throws(() => parseManifest(''), /empty/);
  assert.throws(() => parseManifest(undefined), /empty/);
  assert.throws(() => parseManifest('null', 'package.json'), /JSON object/);
  assert.throws(() => parseManifest('[1,2]', 'package.json'), /JSON object/);
  assert.throws(() => parseManifest('{"name":"x","version":"1.0.0"}'), /No dependencies found in this package.json/);
  assert.throws(() => parseManifest(JSON.stringify({ lockfileVersion: 3, packages: { '': {} } })), /package-lock/);
  assert.throws(() => parseManifest('Hello team, here is the list of things we use in production today.'), /No dependencies found in this requirements.txt/);
  assert.throws(() => parseManifest('[tool.black]\nline-length = 88\n', 'pyproject.toml'), /No dependencies found in this pyproject.toml/);
  assert.throws(() => parseManifest('x'.repeat(150001)), /too large/);
});

test('markdown fences and a BOM are stripped (Rovo users paste code blocks)', () => {
  assert.deepEqual(names(parseManifest('```json\n{"dependencies":{"request":"^2"}}\n```')), ['request']);
  assert.deepEqual(names(parseManifest('﻿```\nnose\nmock==4\n```')), ['mock', 'nose']);
});

// ---------- big manifests: budget, batching, continuation ----------
// A synthetic registry: p0..pN. Every 3rd package had its last release in 2021 (needs repo + scorecard).
function synthFetch(calls) {
  const B = 'https://api.deps.dev/v3';
  return async (url, init) => {
    calls.push(init && init.method === 'POST' ? 'POST ' + url : url);
    if (init && init.method === 'POST') {
      const { requests } = JSON.parse(init.body);
      if (url.endsWith('versionbatch')) return { responses: requests.map((request) => ({ request, version: { relatedProjects: [{ relationType: 'SOURCE_REPO', projectKey: { id: 'github.com/o/' + request.versionKey.name } }] } })), nextPageToken: '' };
      return { responses: requests.map((request) => ({ request, project: { scorecard: { checks: [{ name: 'Maintained', score: 0, reason: '0 commit(s)' }] } } })), nextPageToken: '' };
    }
    const m = url.match(/^https:\/\/api\.deps\.dev\/v3\/systems\/npm\/packages\/p(\d+)$/);
    if (!m) throw new Error('unexpected ' + url);
    const old = Number(m[1]) % 3 === 0;
    return { versions: [{ versionKey: { version: '1.0.0' }, publishedAt: old ? '2021-01-01T00:00:00Z' : '2026-11-01T00:00:00Z', isDefault: true }] };
  };
}

test('150 dependencies: 2 batch calls instead of 100, run stays within 90 requests, second run finishes from cache', async () => {
  const deps = Array.from({ length: 150 }, (_, i) => ({ ecosystem: 'npm', name: 'p' + i }));
  const cache = memCache();
  const calls1 = [];
  const r1 = await assessAll(deps, { fetchJson: synthFetch(calls1), cache, now: NOW, budget: new Budget({ maxCalls: 90 }) });
  assert.ok(calls1.length <= 90, `first run made ${calls1.length} calls`);
  assert.equal(calls1.filter((c) => c.startsWith('POST')).length, 2, 'one versionbatch + one projectbatch');
  assert.equal(r1.pending, 150 - 86);
  assert.ok(r1.results.filter((r) => r.pending).every((r) => r.reasons[0] === PENDING_REASON && r.risk === 'unknown'));
  assert.match(summarize(r1), /64 not checked yet in this run/);
  assert.ok(!/Not checked yet/.test(summarize(r1)), 'pending ones are not listed one by one');

  const calls2 = [];
  const r2 = await assessAll(deps, { fetchJson: synthFetch(calls2), cache, now: NOW, budget: new Budget({ maxCalls: 90 }) });
  assert.equal(r2.pending, 0);
  assert.equal(calls2.filter((c) => !c.startsWith('POST')).length, 64, 'only the rest is fetched');
  assert.equal(r2.counts.high, 50, 'every 3rd: 5 years old and Maintained 0');
  assert.equal(r2.counts.ok, 100);
});

test(`over ${MAX_DEPS} dependencies are truncated and counted`, async () => {
  const deps = Array.from({ length: MAX_DEPS + 7 }, (_, i) => ({ ecosystem: 'npm', name: 'p' + i }));
  const r = await assessAll(deps, { fetchJson: synthFetch([]), now: NOW, budget: new Budget() });
  assert.equal(r.results.length, MAX_DEPS);
  assert.equal(r.truncated, 7);
  assert.equal(r.pending, 0);
});

test('time budget: when the clock runs out, the rest is pending, not an error', async () => {
  let t = 0; const clock = () => t;
  const slow = async (url, init) => { t += 1000; return synthFetch([])(url, init); };
  const deps = Array.from({ length: 40 }, (_, i) => ({ ecosystem: 'npm', name: 'p' + i }));
  const r = await assessAll(deps, { fetchJson: slow, now: NOW, concurrency: 1, budget: new Budget({ ms: 19000, clock }) });
  assert.ok(r.pending > 0 && r.pending < 40, 'pending ' + r.pending);
  assert.equal(r.results.filter((x) => /Lookup failed/.test(x.reasons[0])).length, 0);
});

test('batch endpoint down: falls back to single calls and still finds the scorecard', async () => {
  const calls = [];
  const r = await assessAll([{ ecosystem: 'pypi', name: 'nose' }, { ecosystem: 'npm', name: 'old-archived' }], { fetchJson: fakeFetch(calls, { batchFails: true }), now: NOW, retry: { sleep: async () => {} } });
  const by = Object.fromEntries(r.results.map((x) => [x.name, x.risk]));
  assert.equal(by.nose, 'high');
  assert.equal(by['old-archived'], 'critical');
  assert.ok(calls.some((c) => c.endsWith('/projects/github.com%2Fnose-devs%2Fnose')));
});

// ---------- retries and timeouts ----------
const err = (status) => Object.assign(new Error('deps.dev HTTP ' + status), { status });

test('429 and 503 are retried with backoff; 404-style errors are not', async () => {
  let n = 0; const waits = [];
  const flaky = async () => { n++; if (n < 3) throw err(n === 1 ? 429 : 503); return { ok: 1 }; };
  const f = robustFetch(flaky, new Budget(), { sleep: async (ms) => { waits.push(ms); } });
  assert.deepEqual(await f('u'), { ok: 1 });
  assert.equal(n, 3);
  assert.deepEqual(waits, [1200, 800]);
  let m = 0;
  const bad = robustFetch(async () => { m++; throw err(400); }, new Budget(), { sleep: async () => {} });
  await assert.rejects(bad('u'), /400/);
  assert.equal(m, 1);
});

test('a hanging request times out and becomes "unknown: lookup failed"', async () => {
  const hang = () => new Promise(() => {});
  const r = await assessAll([{ ecosystem: 'npm', name: 'x' }], { fetchJson: hang, now: NOW, retry: { timeoutMs: 30, retries: 1, sleep: async () => {} } });
  assert.equal(r.results[0].risk, 'unknown');
  assert.match(r.results[0].reasons[0], /timed out/);
});

test('the budget refuses calls past its limit', () => {
  const b = new Budget({ maxCalls: 2 });
  b.take(); b.take();
  assert.throws(() => b.take(), BudgetError);
});

test('the sample buttons use the same text as samples/, and it parses', async () => {
  const { readFileSync } = await import('node:fs');
  const { NPM_SAMPLE, PYPI_SAMPLE } = await import('../src/lib/samples.js');
  assert.equal(NPM_SAMPLE, readFileSync(new URL('../samples/demo-package.json', import.meta.url), 'utf8'));
  assert.equal(PYPI_SAMPLE, readFileSync(new URL('../samples/demo-requirements.txt', import.meta.url), 'utf8'));
  assert.equal(parseManifest(NPM_SAMPLE, 'package.json').deps.length, 16);
  assert.equal(parseManifest(PYPI_SAMPLE, 'requirements.txt').deps.length, 9);
});
