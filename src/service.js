// Shared operations used by the UI resolver, the Rovo actions/MCP tools and the scheduled rescan.
import { parseManifest } from './lib/parse.js';
import { assessAll, assessDependency, summarize, Budget } from './lib/health.js';
import { createIssues } from './lib/jira.js';

// Per-invocation budgets inside Forge's limits (25 s UI resolver, 55 s action, 900 s scheduled trigger;
// 100 egress requests per runtime minute). See src/lib/health.js.
export const BUDGETS = {
  ui: { ms: 19000, maxCalls: 90 },
  action: { ms: 45000, maxCalls: 90 },
  scheduled: { ms: 840000, maxCalls: 1400 },
};
export const RESCAN_EVERY_MS = 7 * 86400000;

export function makeService({ fetchJson, cache, kvs, now = () => Date.now(), clock = Date.now }) {
  const opts = (budget) => ({ fetchJson, cache, now: now(), budget });
  const budgetFor = (kind) => new Budget({ ...BUDGETS[kind], clock });

  async function scanText(text, filename = '', { budget = budgetFor('ui') } = {}) {
    const { format, deps, notes } = parseManifest(text, filename);
    const report = await assessAll(deps, opts(budget));
    return { format, filename, scannedAt: new Date(now()).toISOString(), notes, ...report };
  }

  async function checkPackage(ecosystem, name, { budget = budgetFor('action') } = {}) {
    const eco = String(ecosystem || 'npm').toLowerCase().trim().replace(/^python$/, 'pypi').replace(/^pip$/, 'pypi');
    const n = String(name || '').trim();
    if (!n) throw new Error('Give a package name.');
    return assessDependency({ ecosystem: eco, name: eco === 'pypi' ? n.toLowerCase().replace(/[-_.]+/g, '-') : n }, opts(budget));
  }

  async function saveManifest(projectKey, text, filename, { budget } = {}) {
    const report = await scanText(text, filename, { budget });
    await kvs.set(`manifest:${projectKey}`, { text, filename, savedAt: new Date(now()).toISOString() });
    await kvs.set(`scan:${projectKey}`, report);
    return report;
  }

  const lastScan = (projectKey) => kvs.get(`scan:${projectKey}`);
  const savedManifest = (projectKey) => kvs.get(`manifest:${projectKey}`);

  // Called by a daily scheduled trigger: rescans each saved manifest whose last scan is a week old (or unfinished),
  // within one budget for the whole run; projects not reached are picked up the next day.
  async function rescanAll(requestJira, { autoCreate = true, budget = budgetFor('scheduled') } = {}) {
    const out = [];
    let cursor;
    do {
      let q = kvs.query().where('key', { condition: 'BEGINS_WITH', values: ['manifest:'] }).limit(20);
      if (cursor) q = q.cursor(cursor);
      const page = await q.getMany();
      for (const { key, value } of page.results) {
        const projectKey = key.slice('manifest:'.length);
        try {
          const prev = await kvs.get(`scan:${projectKey}`);
          const age = prev && prev.scannedAt ? now() - Date.parse(prev.scannedAt) : Infinity;
          if (age < RESCAN_EVERY_MS - 3600000 && !(prev && prev.pending)) { out.push({ projectKey, skipped: 'fresh' }); continue; }
          if (!budget.canCall(4)) { out.push({ projectKey, skipped: 'budget' }); continue; }
          const report = await scanText(value.text, value.filename, { budget });
          await kvs.set(`scan:${projectKey}`, report);
          const settings = (await kvs.get(`settings:${projectKey}`)) || {};
          let issues = null;
          if (autoCreate && settings.autoCreate) issues = await createIssues(requestJira, projectKey, report.results, { source: value.filename || 'saved manifest' });
          out.push({ projectKey, counts: report.counts, pending: report.pending, issues });
        } catch (e) { out.push({ projectKey, error: String(e.message || e) }); }
      }
      cursor = page.nextCursor;
    } while (cursor);
    return out;
  }

  return { scanText, checkPackage, saveManifest, lastScan, savedManifest, rescanAll, summarize, createIssues, budgetFor };
}
