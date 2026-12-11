// Forge entry points.
import Resolver from '@forge/resolver';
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
    const r = await svc.checkPackage(payload.ecosystem, payload.packageName);
    return `${r.ecosystem}:${r.name}${r.latest ? '@' + r.latest : ''} is ${r.risk.toUpperCase()}. ${r.reasons.join(' ')}${r.successor ? ' Suggested successor: ' + r.successor + '.' : ''}`;
  } catch (e) { return 'Error: ' + fail(e).error; }
}

export async function scanManifestAction(payload) {
  try {
    const report = await svc.scanText(payload.manifest, payload.filename || '');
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

// ---- Weekly rescan ----
export async function weeklyRescan() {
  const out = await svc.rescanAll(asAppJira());
  console.log('Sunset Radar weekly rescan', JSON.stringify(out));
  return out;
}
