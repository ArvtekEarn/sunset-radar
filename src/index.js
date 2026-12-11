// Forge entry points.
import ResolverModule from '@forge/resolver';
// "type": "module" + a CommonJS package: the default import is module.exports under strict ESM interop and
// exports.default under the __esModule convention. Accept both so the bundler's choice cannot break the app.
const Resolver = ResolverModule.default || ResolverModule;
import { fetchJson, cache, kvs, asUserJira, asAppJira } from './forge.js';
import { makeService } from './service.js';
import { summarize } from './lib/health.js';

const svc = makeService({ fetchJson, cache, kvs });
const fail = (e) => ({ error: String((e && e.message) || e) });

// ---- UI resolver (Jira project page) ----
const resolver = new Resolver();
resolver.define('getState', async ({ context }) => {
  const projectKey = context.extension.project.key;
  const [scan, manifest, settings] = await Promise.all([svc.lastScan(projectKey), svc.savedManifest(projectKey), kvs.get(`settings:${projectKey}`)]);
  return { projectKey, scan: scan || null, manifest: manifest || null, settings: settings || { autoCreate: false } };
});
resolver.define('scan', async ({ payload, context }) => {
  try {
    const projectKey = context.extension.project.key;
    // A big manifest may need several calls: the page calls again while report.pending > 0 (cached ones are free).
    return payload.save ? await svc.saveManifest(projectKey, payload.text, payload.filename) : await svc.scanText(payload.text, payload.filename);
  } catch (e) { return fail(e); }
});
resolver.define('createIssues', async ({ payload, context }) => {
  try {
    const projectKey = context.extension.project.key;
    return await svc.createIssues(asUserJira(), projectKey, payload.results, { source: payload.filename || 'Sunset Radar scan', risks: payload.risks || ['critical', 'high'] });
  } catch (e) { return fail(e); }
});
resolver.define('setSettings', async ({ payload, context }) => {
  const projectKey = context.extension.project.key;
  await kvs.set(`settings:${projectKey}`, { autoCreate: !!payload.autoCreate });
  return { ok: true };
});
export const handler = resolver.getDefinitions();

// ---- Rovo actions, also exposed as MCP tools ----
export async function checkPackageAction(payload) {
  try {
    const r = await svc.checkPackage(payload.ecosystem, payload.packageName || payload.name);
    return `${r.ecosystem}:${r.name}${r.latest ? '@' + r.latest : ''} is ${r.risk.toUpperCase()}. ${r.reasons.join(' ')}${r.successor ? ' Suggested successor: ' + r.successor + '.' : ''}`;
  } catch (e) { return 'Error: ' + fail(e).error; }
}

export async function scanManifestAction(payload) {
  try {
    const report = await svc.scanText(payload.manifest, payload.filename || '', { budget: svc.budgetFor('action') });
    return summarize(report);
  } catch (e) { return 'Error: ' + fail(e).error; }
}

export async function projectReportAction(payload) {
  const projectKey = String(payload.projectKey || (payload.context && payload.context.jira && payload.context.jira.projectKey) || '').toUpperCase();
  if (!projectKey) return 'Error: give a Jira project key.';
  const scan = await svc.lastScan(projectKey);
  if (!scan) return `No saved scan for project ${projectKey}. Open the project's "Sunset Radar" page and save a manifest first.`;
  return `Last scan of ${scan.filename || 'the saved manifest'} for ${projectKey} at ${scan.scannedAt}.\n` + summarize(scan);
}

export async function createIssuesAction(payload) {
  try {
    const projectKey = String(payload.projectKey || '').toUpperCase();
    const scan = await svc.lastScan(projectKey);
    if (!scan) return `No saved scan for project ${projectKey}; nothing to create.`;
    const risks = String(payload.includeMedium) === 'true' ? ['critical', 'high', 'medium'] : ['critical', 'high'];
    const { created, skipped } = await svc.createIssues(asUserJira(), projectKey, scan.results, { source: scan.filename, risks });
    return `Created ${created.length} issue(s): ${created.map((c) => c.key + ' (' + c.name + ')').join(', ') || 'none'}. Skipped ${skipped.length}${skipped.length ? ': ' + skipped.map((s) => s.name + (s.key ? ' already in ' + s.key : ' ' + s.error)).join(', ') : ''}.`;
  } catch (e) { return 'Error: ' + fail(e).error; }
}

// ---- Scheduled rescan (daily trigger; each saved manifest is rescanned once a week) ----
export async function weeklyRescan() {
  const out = await svc.rescanAll(asAppJira());
  console.log('Sunset Radar rescan', JSON.stringify(out).slice(0, 4000));
  return out;
}
