// Jira side: turn risky dependencies into Jira tasks, without duplicates.
// requestJira(path, init) -> Response-like { ok, status, json() }, injected (Forge: api.asUser().requestJira with route``).

export const LABEL = 'sunset-radar';

const text = (t) => ({ type: 'text', text: t });
const para = (...c) => ({ type: 'paragraph', content: c });
const link = (t, href) => ({ type: 'text', text: t, marks: [{ type: 'link', attrs: { href } }] });

export function issueSummary(r) {
  return `Replace ${r.risk === 'critical' ? 'deprecated' : 'unmaintained'} dependency ${r.name} (${r.ecosystem})`.slice(0, 250);
}

export function issueDescription(r, source = '') {
  const content = [
    para(text(`Sunset Radar rated ${r.ecosystem} package `), { type: 'text', text: r.name, marks: [{ type: 'code' }] }, text(` as ${r.risk.toUpperCase()}.`)),
    { type: 'bulletList', content: r.reasons.map((x) => ({ type: 'listItem', content: [para(text(x))] })) },
  ];
  if (r.successor) content.push(para(text('Suggested successor: '), text(r.successor)));
  const links = [];
  if (r.link) links.push(link('registry page', r.link));
  if (r.repo) { links.push(text(' · ')); links.push(link('source repository', 'https://' + r.repo)); }
  if (links.length) content.push(para(text('Links: '), ...links));
  if (source) content.push(para(text('Found in: ' + source)));
  content.push(para(text('Data: deps.dev (Open Source Insights) and OpenSSF Scorecard. Check the suggestion before migrating.')));
  return { type: 'doc', version: 1, content };
}

export function jqlEscape(s) { return String(s).replace(/["\\]/g, ''); }

async function json(res) { try { return await res.json(); } catch { return null; } }

export async function pickIssueType(requestJira, projectKey) {
  const res = await requestJira(`/rest/api/3/issue/createmeta/${encodeURIComponent(projectKey)}/issuetypes`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Cannot read issue types of project ${projectKey} (HTTP ${res.status}).`);
  const body = await json(res);
  const types = (body && (body.issueTypes || body.values)) || [];
  const usable = types.filter((t) => !t.subtask);
  const pref = usable.find((t) => /^task$/i.test(t.name)) || usable.find((t) => /^(story|bug)$/i.test(t.name)) || usable[0];
  if (!pref) throw new Error(`Project ${projectKey} has no issue type that can be created.`);
  return pref.id;
}

export async function existingKeys(requestJira, projectKey) {
  const jql = `project = "${jqlEscape(projectKey)}" AND labels = "${LABEL}" AND statusCategory != Done`;
  const res = await requestJira('/rest/api/3/search/jql', {
    method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ jql, fields: ['summary'], maxResults: 500 }),
  });
  if (!res.ok) return new Map();
  const body = await json(res);
  const map = new Map();
  for (const is of (body && body.issues) || []) map.set((is.fields && is.fields.summary) || '', is.key);
  return map;
}

export async function createIssues(requestJira, projectKey, results, { source = '', risks = ['critical', 'high'] } = {}) {
  if (!/^[A-Z][A-Z0-9_]{0,19}$/.test(projectKey || '')) throw new Error('Invalid project key: ' + projectKey);
  const todo = results.filter((r) => risks.includes(r.risk));
  if (todo.length === 0) return { created: [], skipped: [] };
  const typeId = await pickIssueType(requestJira, projectKey);
  const open = await existingKeys(requestJira, projectKey);
  const created = []; const skipped = [];
  for (const r of todo.slice(0, 50)) {
    const summary = issueSummary(r);
    if (open.has(summary)) { skipped.push({ name: r.name, key: open.get(summary) }); continue; }
    const res = await requestJira('/rest/api/3/issue', {
      method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { project: { key: projectKey }, issuetype: { id: typeId }, summary, labels: [LABEL, 'dependencies'], description: issueDescription(r, source) } }),
    });
    const body = await json(res);
    if (!res.ok) { skipped.push({ name: r.name, error: `HTTP ${res.status}` + (body && body.errors ? ' ' + JSON.stringify(body.errors).slice(0, 200) : '') }); continue; }
    created.push({ name: r.name, key: body.key });
    open.set(summary, body.key);
  }
  return { created, skipped };
}
