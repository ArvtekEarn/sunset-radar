import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeService } from '../src/service.js';
import { NOW, fakeFetch, memCache } from './fixtures.js';

function memKvs() {
  const m = new Map();
  return {
    m,
    get: async (k) => (m.has(k) ? structuredClone(m.get(k)) : undefined),
    set: async (k, v) => { m.set(k, structuredClone(v)); },
    query() {
      let prefix = ''; let lim = 20; let cur = 0;
      const q = {
        where: (_f, c) => { assert.equal(c.condition, 'BEGINS_WITH'); prefix = c.values[0]; return q; }, limit: (n) => { lim = n; return q; }, cursor: (c) => { cur = Number(c); return q; },
        getMany: async () => {
          const all = [...m.entries()].filter(([k]) => k.startsWith(prefix)).map(([key, value]) => ({ key, value }));
          const results = all.slice(cur, cur + lim);
          return { results, nextCursor: cur + lim < all.length ? String(cur + lim) : undefined };
        },
      };
      return q;
    },
  };
}

test('save, report and weekly rescan with auto-create across many projects', async () => {
  const kvs = memKvs();
  let t = NOW;
  const svc = makeService({ fetchJson: fakeFetch(), cache: memCache(), kvs, now: () => t });
  const pj = JSON.stringify({ dependencies: { request: '^2', express: '^5' } });
  for (let i = 0; i < 25; i++) await svc.saveManifest('P' + i, pj, 'package.json');
  const last = await svc.lastScan('P3');
  assert.equal(last.counts.critical, 1);
  assert.equal(last.scannedAt, new Date(NOW).toISOString());
  await kvs.set('settings:P1', { autoCreate: true });
  const posted = [];
  const jira = async (path, init = {}) => {
    if (path.includes('issuetypes')) return { ok: true, status: 200, json: async () => ({ issueTypes: [{ id: '1', name: 'Task' }] }) };
    if (path.includes('search')) return { ok: true, status: 200, json: async () => ({ issues: [] }) };
    posted.push(JSON.parse(init.body)); return { ok: true, status: 201, json: async () => ({ key: 'P1-1' }) };
  };
  assert.ok((await svc.rescanAll(jira)).every((o) => o.skipped === 'fresh'), 'scanned today: not rescanned');
  assert.equal(posted.length, 0);
  t = NOW + 8 * 86400000;
  const out = await svc.rescanAll(jira);
  assert.equal(out.length, 25, 'paginates past 20');
  assert.ok(out.every((o) => !o.skipped && !o.error));
  assert.equal(posted.length, 1, 'only P1 has auto-create on');
  assert.equal(posted[0].fields.project.key, 'P1');
  assert.deepEqual(out.find((o) => o.projectKey === 'P1').issues.created, [{ name: 'request', key: 'P1-1' }]);
});

test('checkPackage normalises the ecosystem name', async () => {
  const svc = makeService({ fetchJson: fakeFetch(), cache: null, kvs: memKvs(), now: () => NOW });
  assert.equal((await svc.checkPackage('Python', ' nose ')).risk, 'high');
  assert.equal((await svc.checkPackage(undefined, 'request')).risk, 'critical');
});
