// Live check against deps.dev (network). Run: npm run test:live
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessAll } from '../src/lib/health.js';

const fetchJson = async (url) => { const r = await fetch(url); if (r.status === 404) return null; if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };

test('real packages', { skip: !process.env.LIVE, timeout: 60000 }, async () => {
  const deps = [['npm', 'request'], ['npm', 'express'], ['npm', 'node-sass'], ['npm', 'tslint'], ['npm', 'moment'], ['pypi', 'nose'], ['pypi', 'requests'], ['pypi', 'mock']].map(([ecosystem, name]) => ({ ecosystem, name }));
  const rep = await assessAll(deps, { fetchJson });
  for (const r of rep.results) console.log(r.risk.padEnd(8), r.ecosystem + ':' + r.name, '|', r.reasons.join(' '));
  const by = Object.fromEntries(rep.results.map((r) => [r.name, r.risk]));
  assert.equal(by.request, 'critical');
  assert.equal(by.express, 'ok');
  assert.equal(by.requests, 'ok');
  assert.ok(['high', 'medium', 'critical'].includes(by.nose));
});
