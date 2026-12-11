import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createIssues, issueSummary, issueDescription, LABEL } from '../src/lib/jira.js';

function fakeJira({ types = [{ id: '10001', name: 'Task', subtask: false }, { id: '10002', name: 'Sub-task', subtask: true }], open = [] } = {}) {
  const calls = []; let n = 100;
  const res = (status, body) => ({ ok: status < 300, status, json: async () => body });
  const fn = async (path, init = {}) => {
    calls.push({ path, init, body: init.body ? JSON.parse(init.body) : null });
    if (path.includes('/issuetypes')) return res(200, { issueTypes: types });
    if (path === '/rest/api/3/search/jql') return res(200, { issues: open });
    if (path === '/rest/api/3/issue') {
      const b = JSON.parse(init.body);
      if (b.fields.summary.includes('failing')) return res(400, { errors: { summary: 'bad' } });
      return res(201, { key: 'DEMO-' + (++n) });
    }
    return res(404, {});
  };
  fn.calls = calls;
  return fn;
}

const R = (name, risk) => ({ ecosystem: 'npm', name, risk, reasons: ['why ' + name], successor: name === 'request' ? 'fetch' : null, link: 'https://www.npmjs.com/package/' + name, repo: 'github.com/x/' + name });

test('creates one Task per critical/high, labelled, with ADF description', async () => {
  const j = fakeJira();
  const out = await createIssues(j, 'DEMO', [R('request', 'critical'), R('nose', 'high'), R('mid', 'medium'), R('fine', 'ok')], { source: 'package.json' });
  assert.deepEqual(out.created.map((c) => c.name), ['request', 'nose']);
  const posts = j.calls.filter((c) => c.path === '/rest/api/3/issue');
  assert.equal(posts.length, 2);
  const f = posts[0].body.fields;
  assert.equal(f.issuetype.id, '10001');
  assert.deepEqual(f.labels, [LABEL, 'dependencies']);
  assert.equal(f.summary, 'Replace deprecated dependency request (npm)');
  assert.equal(f.description.type, 'doc');
  assert.ok(JSON.stringify(f.description).includes('Suggested successor'));
  const search = j.calls.find((c) => c.path === '/rest/api/3/search/jql');
  assert.match(search.body.jql, /project = "DEMO" AND labels = "sunset-radar"/);
});

test('skips dependencies that already have an open task, and reports API errors', async () => {
  const j = fakeJira({ open: [{ key: 'DEMO-7', fields: { summary: issueSummary(R('request', 'critical')) } }] });
  const out = await createIssues(j, 'DEMO', [R('request', 'critical'), R('failing', 'high'), R('nose', 'high')]);
  assert.deepEqual(out.created.map((c) => c.name), ['nose']);
  assert.deepEqual(out.skipped.map((s) => [s.name, s.key || s.error.slice(0, 8)]), [['request', 'DEMO-7'], ['failing', 'HTTP 400']]);
});

test('medium included on request; Story fallback when no Task type; bad key rejected', async () => {
  const j = fakeJira({ types: [{ id: '5', name: 'Story', subtask: false }] });
  const out = await createIssues(j, 'DEMO', [R('mid', 'medium')], { risks: ['critical', 'high', 'medium'] });
  assert.equal(out.created.length, 1);
  assert.equal(j.calls.find((c) => c.path === '/rest/api/3/issue').body.fields.issuetype.id, '5');
  await assert.rejects(() => createIssues(j, 'bad key"', [R('x', 'high')]), /Invalid project key/);
  assert.deepEqual(await createIssues(j, 'DEMO', [R('x', 'ok')]), { created: [], skipped: [] });
});

test('summary wording and description content', () => {
  assert.equal(issueSummary(R('nose', 'high')), 'Replace unmaintained dependency nose (npm)');
  const d = JSON.stringify(issueDescription(R('nose', 'high'), 'requirements.txt'));
  assert.ok(d.includes('Found in: requirements.txt'));
  assert.ok(d.includes('https://github.com/x/nose'));
});
