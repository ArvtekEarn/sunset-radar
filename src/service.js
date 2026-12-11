// Shared operations used by the UI resolver, the Rovo actions/MCP tools and the weekly trigger.
import { parseManifest } from './lib/parse.js';
import { assessAll, assessDependency, summarize } from './lib/health.js';
import { createIssues } from './lib/jira.js';

export function makeService({ fetchJson, cache, kvs, now = () => Date.now() }) {
  const opts = () => ({ fetchJson, cache, now: now() });

  async function scanText(text, filename = '') {
    const { format, deps } = parseManifest(text, filename);
    const report = await assessAll(deps, opts());
    return { format, filename, scannedAt: new Date(now()).toISOString(), ...report };
  }

  async function checkPackage(ecosystem, name) {
    const eco = String(ecosystem || 'npm').toLowerCase().replace('python', 'pypi');
    return assessDependency({ ecosystem: eco, name: String(name).trim() }, opts());
  }

  async function saveManifest(projectKey, text, filename) {
    const report = await scanText(text, filename);
    await kvs.set(`manifest:${projectKey}`, { text, filename, savedAt: new Date(now()).toISOString() });
    await kvs.set(`scan:${projectKey}`, report);
    return report;
  }

  const lastScan = (projectKey) => kvs.get(`scan:${projectKey}`);
  const savedManifest = (projectKey) => kvs.get(`manifest:${projectKey}`);

  async function rescanAll(requestJira, { autoCreate = true } = {}) {
    const out = [];
    let cursor;
    do {
      let q = kvs.query().where('key', { condition: 'BEGINS_WITH', values: ['manifest:'] }).limit(20);
      if (cursor) q = q.cursor(cursor);
      const page = await q.getMany();
      for (const { key, value } of page.results) {
        const projectKey = key.slice('manifest:'.length);
        try {
          const report = await scanText(value.text, value.filename);
          await kvs.set(`scan:${projectKey}`, report);
          const settings = (await kvs.get(`settings:${projectKey}`)) || {};
          let issues = null;
          if (autoCreate && settings.autoCreate) issues = await createIssues(requestJira, projectKey, report.results, { source: value.filename || 'saved manifest' });
          out.push({ projectKey, counts: report.counts, issues });
        } catch (e) { out.push({ projectKey, error: String(e.message || e) }); }
      }
      cursor = page.nextCursor;
    } while (cursor);
    return out;
  }

  return { scanText, checkPackage, saveManifest, lastScan, savedManifest, rescanAll, summarize, createIssues };
}
