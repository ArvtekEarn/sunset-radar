// Runs the app's real scan engine (src/service.js) on the two demo manifests against live deps.dev
// and writes the reports used to render the listing screenshots and the preview video.
import { readFileSync, writeFileSync } from 'node:fs';
import { makeService } from '../../src/service.js';
import { NPM_SAMPLE, PYPI_SAMPLE } from '../../src/lib/samples.js';
import { issueSummary, issueDescription } from '../../src/lib/jira.js';
const fetchJson = async (url, init = {}) => {
  const r = await fetch(url, { ...init, headers: { Accept: 'application/json', ...(init.headers || {}) } });
  if (r.status === 404) return null;
  if (!r.ok) throw Object.assign(new Error('deps.dev HTTP ' + r.status), { status: r.status });
  return r.json();
};
const mem = new Map();
const svc = makeService({ fetchJson, cache: { get: async (k) => mem.get(k) || null, set: async (k, v) => mem.set(k, v) }, kvs: null });
const npm = await svc.scanText(NPM_SAMPLE, 'package.json');
const pypi = await svc.scanText(PYPI_SAMPLE, 'requirements.txt');
const req = npm.results.find((r) => r.name === 'request') || npm.results[0];
const issue = { summary: issueSummary(req), description: issueDescription(req, 'package.json') };
writeFileSync(new URL('./data.js', import.meta.url), 'window.SR = ' + JSON.stringify({ NPM_SAMPLE, PYPI_SAMPLE, npm, pypi, issue }, null, 1) + ';\n');
console.log('npm', JSON.stringify(npm.counts), 'pending', npm.pending, '| pypi', JSON.stringify(pypi.counts), 'pending', pypi.pending);
for (const r of [...npm.results, ...pypi.results]) console.log(r.risk.padEnd(8), r.name.padEnd(22), (r.lastRelease||'').slice(0,10), '|', r.reasons.join(' ').slice(0,90), '|', r.successor||'');
