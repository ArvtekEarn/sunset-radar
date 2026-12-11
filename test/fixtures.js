// deps.dev response shapes, trimmed from real answers (Dec 2026).
export const NOW = Date.parse('2026-12-11T12:00:00Z');
export const R = {
  'https://api.deps.dev/v3/systems/npm/packages/request': { versions: [
    { versionKey: { version: '2.88.0' }, publishedAt: '2018-07-17T00:00:00Z', isDefault: false },
    { versionKey: { version: '2.88.2' }, publishedAt: '2020-02-11T16:35:36Z', isDefault: true, isDeprecated: true, deprecatedReason: 'request has been deprecated, see https://github.com/request/request/issues/3142' } ] },
  'https://api.deps.dev/v3/systems/npm/packages/express': { versions: [
    { versionKey: { version: '5.2.0' }, publishedAt: '2026-10-01T00:00:00Z', isDefault: true } ] },
  'https://api.deps.dev/v3/systems/pypi/packages/nose': { versions: [
    { versionKey: { version: '1.3.7' }, publishedAt: '2015-06-02T09:12:40Z', isDefault: true, isDeprecated: false } ] },
  'https://api.deps.dev/v3/systems/pypi/packages/nose/versions/1.3.7': { relatedProjects: [{ projectKey: { id: 'github.com/nose-devs/nose' }, relationType: 'SOURCE_REPO' }] },
  'https://api.deps.dev/v3/projects/github.com%2Fnose-devs%2Fnose': { starsCount: 1300, scorecard: { checks: [{ name: 'Maintained', score: 0, reason: '0 commit(s) and 0 issue activity found in the last 90 days -- score normalized to 0' }] } },
  'https://api.deps.dev/v3/systems/npm/packages/old-archived': { versions: [
    { versionKey: { version: '1.0.0' }, publishedAt: '2023-03-01T00:00:00Z', isDefault: true } ] },
  'https://api.deps.dev/v3/systems/npm/packages/old-archived/versions/1.0.0': { links: [{ label: 'SOURCE_REPO', url: 'git+https://github.com/someone/old-archived.git' }] },
  'https://api.deps.dev/v3/projects/github.com%2Fsomeone%2Fold-archived': { scorecard: { checks: [{ name: 'Maintained', score: 0, reason: 'project is archived' }] } },
  'https://api.deps.dev/v3/systems/npm/packages/quiet-but-fine': { versions: [
    { versionKey: { version: '3.0.0' }, publishedAt: '2024-06-01T00:00:00Z', isDefault: true } ] },
  'https://api.deps.dev/v3/systems/npm/packages/quiet-but-fine/versions/3.0.0': { relatedProjects: [{ projectKey: { id: 'github.com/a/quiet' }, relationType: 'SOURCE_REPO' }] },
  'https://api.deps.dev/v3/projects/github.com%2Fa%2Fquiet': { scorecard: { checks: [{ name: 'Maintained', score: 8, reason: '20 commit(s) -- score normalized to 8' }] } },
  'https://api.deps.dev/v3/systems/npm/packages/stale-two-years': { versions: [
    { versionKey: { version: '0.9.0' }, publishedAt: '2024-09-01T00:00:00Z', isDefault: true } ] },
  'https://api.deps.dev/v3/systems/npm/packages/stale-two-years/versions/0.9.0': {},
};
// Serves GETs from R and answers the v3alpha batch POSTs from the same data (as deps.dev does).
export function fakeFetch(calls = [], { batchFails = false } = {}) {
  const B = 'https://api.deps.dev/v3';
  return async (url, init) => {
    calls.push(url);
    if (url.includes('boom')) { const e = new Error('deps.dev HTTP 503'); e.status = 503; throw e; }
    if (init && init.method === 'POST') {
      if (batchFails) { const e = new Error('deps.dev HTTP 500'); e.status = 500; throw e; }
      const { requests } = JSON.parse(init.body);
      if (url.endsWith('/versionbatch')) {
        return { responses: requests.map((request) => { const k = request.versionKey; return { request, version: R[`${B}/systems/${k.system.toLowerCase()}/packages/${encodeURIComponent(k.name)}/versions/${encodeURIComponent(k.version)}`] || null }; }), nextPageToken: '' };
      }
      if (url.endsWith('/projectbatch')) {
        return { responses: requests.map((request) => ({ request, project: R[`${B}/projects/${encodeURIComponent(request.projectKey.id)}`] || null })), nextPageToken: '' };
      }
      throw Object.assign(new Error('deps.dev HTTP 404'), { status: 404 });
    }
    return R[url] || null;
  };
}
export function memCache() { const m = new Map(); return { m, get: async (k) => m.get(k) || null, set: async (k, v) => { m.set(k, v); } }; }
