// Dependency "sunset" assessment from public data (deps.dev, Google's Open Source Insights API).
// No API key; one egress domain. I/O is injected (fetchJson, cache) so the logic is testable offline.

export const DEPS_DEV = 'https://api.deps.dev/v3';
const SYSTEMS = { npm: 'npm', pypi: 'pypi' };
const DAY = 86400000;

export const RISK_ORDER = ['critical', 'high', 'medium', 'unknown', 'ok'];

// Well-known successors. Informational only; the deprecation message from the registry is shown first.
export const SUCCESSORS = {
  'npm:request': 'Node 18+ built-in fetch, or undici / got / axios',
  'npm:request-promise': 'Node 18+ built-in fetch, or got / axios',
  'npm:moment': 'date-fns, Luxon or Day.js (moment is in maintenance mode)',
  'npm:node-sass': 'sass (Dart Sass)',
  'npm:tslint': 'ESLint with typescript-eslint',
  'npm:left-pad': 'String.prototype.padStart',
  'npm:querystring': 'URLSearchParams',
  'npm:babel-eslint': '@babel/eslint-parser',
  'npm:eslint-loader': 'eslint-webpack-plugin',
  'npm:node-uuid': 'uuid',
  'npm:istanbul': 'nyc or c8',
  'npm:mkdirp': 'fs.mkdir(path, { recursive: true })',
  'npm:rimraf': 'fs.rm(path, { recursive: true, force: true })',
  'pypi:nose': 'pytest',
  'pypi:mock': 'unittest.mock (standard library)',
  'pypi:pycrypto': 'pycryptodome or cryptography',
  'pypi:python-jose': 'PyJWT or joserfc',
  'pypi:pytz': 'zoneinfo (standard library, Python 3.9+)',
  'pypi:flask-script': 'Flask built-in CLI (click)',
};

export const DEFAULT_THRESHOLDS = { staleDays: 730, abandonedDays: 1095, maintainedLow: 2, activeRepo: 5 };

const enc = (s) => encodeURIComponent(s);

function daysBetween(a, b) { return Math.floor((b - a) / DAY); }

// Classify from raw signals. Pure.
export function classify(signals, now = Date.now(), t = DEFAULT_THRESHOLDS) {
  const reasons = [];
  if (!signals.found) return { risk: 'unknown', reasons: ['Not found on the public registry (private package, typo, or unsupported ecosystem).'] };
  const age = signals.lastRelease ? daysBetween(Date.parse(signals.lastRelease), now) : null;
  if (signals.deprecated) reasons.push('Marked deprecated by its maintainers' + (signals.deprecatedReason ? ': "' + signals.deprecatedReason.slice(0, 300) + '"' : '.'));
  if (signals.archived) reasons.push('Source repository is archived (read-only).');
  if (age !== null && age >= t.staleDays) reasons.push(`No release for ${(age / 365).toFixed(1)} years (last: ${signals.lastRelease.slice(0, 10)}).`);
  if (signals.maintainedScore !== null && signals.maintainedScore !== undefined && signals.maintainedScore <= t.maintainedLow) {
    reasons.push(`OpenSSF Scorecard "Maintained" ${signals.maintainedScore}/10${signals.maintainedReason ? ' (' + signals.maintainedReason.split(' -- ')[0] + ')' : ''}.`);
  }
  const ms = signals.maintainedScore === undefined ? null : signals.maintainedScore;
  let risk = 'ok';
  if (signals.deprecated || signals.archived) risk = 'critical';
  else if (age !== null && age >= t.abandonedDays) risk = ms === null || ms <= t.maintainedLow ? 'high' : 'medium';
  else if (age !== null && age >= t.staleDays) risk = ms === null || ms < t.activeRepo ? 'medium' : 'ok';
  else if (ms === 0 && age !== null && age >= 365) risk = 'medium';
  if (risk === 'ok' && age !== null && age >= t.staleDays) reasons.push(`Repository still active (Maintained ${ms}/10), so not flagged.`);
  if (risk === 'ok' && reasons.length === 0) reasons.push('Released ' + (age === null ? 'recently' : age + ' day(s) ago') + '; no sunset signal.');
  return { risk, reasons };
}

export function successorFor(ecosystem, name) {
  return SUCCESSORS[ecosystem + ':' + name] || null;
}

function repoFromVersion(v) {
  const rel = (v.relatedProjects || []).find((p) => p.relationType === 'SOURCE_REPO');
  if (rel && rel.projectKey && rel.projectKey.id) return rel.projectKey.id;
  const link = (v.links || []).find((l) => l.label === 'SOURCE_REPO');
  if (link) {
    const m = link.url.match(/(github\.com|gitlab\.com|bitbucket\.org)[/:]([^/]+)\/([^/#?]+?)(\.git)?([/#?].*)?$/i);
    if (m) return `${m[1].toLowerCase()}/${m[2]}/${m[3]}`;
  }
  return null;
}

// Gather signals for one dependency. fetchJson(url) -> object, or null on 404; throws on other errors.
export async function gatherSignals(dep, fetchJson, now = Date.now()) {
  const system = SYSTEMS[dep.ecosystem];
  if (!system) return { found: false };
  const pkg = await fetchJson(`${DEPS_DEV}/systems/${system}/packages/${enc(dep.name)}`);
  if (!pkg || !Array.isArray(pkg.versions) || pkg.versions.length === 0) return { found: false };
  const def = pkg.versions.find((v) => v.isDefault) || pkg.versions[pkg.versions.length - 1];
  const lastRelease = pkg.versions.map((v) => v.publishedAt).filter(Boolean).sort().pop() || null;
  const signals = {
    found: true,
    latest: def.versionKey && def.versionKey.version,
    lastRelease,
    deprecated: !!def.isDeprecated,
    deprecatedReason: def.deprecatedReason || '',
    archived: false,
    repo: null,
    maintainedScore: null,
    maintainedReason: '',
    stars: null,
  };
  // Only look at the repository when the release history alone is not conclusive (saves calls on healthy packages).
  const age = lastRelease ? daysBetween(Date.parse(lastRelease), now) : Infinity;
  if (signals.deprecated || age < 365 || !signals.latest) return signals;
  const ver = await fetchJson(`${DEPS_DEV}/systems/${system}/packages/${enc(dep.name)}/versions/${enc(signals.latest)}`);
  const repo = ver ? repoFromVersion(ver) : null;
  signals.repo = repo;
  if (!repo) return signals;
  const proj = await fetchJson(`${DEPS_DEV}/projects/${enc(repo)}`);
  if (!proj) return signals;
  signals.stars = typeof proj.starsCount === 'number' ? proj.starsCount : null;
  const checks = (proj.scorecard && proj.scorecard.checks) || [];
  const maint = checks.find((c) => c.name === 'Maintained');
  if (maint) {
    signals.maintainedScore = typeof maint.score === 'number' && maint.score >= 0 ? maint.score : null;
    signals.maintainedReason = maint.reason || '';
    if (/archived/i.test(maint.reason || '')) signals.archived = true;
  }
  return signals;
}

export async function assessDependency(dep, { fetchJson, cache, now = Date.now(), thresholds } = {}) {
  const key = `pkg:${dep.ecosystem}:${dep.name}`;
  let signals = cache ? await cache.get(key) : null;
  if (!signals) {
    try {
      signals = await gatherSignals(dep, fetchJson, now);
      if (cache) await cache.set(key, signals);
    } catch (e) {
      return { ...dep, risk: 'unknown', reasons: ['Lookup failed: ' + String(e.message || e).slice(0, 200)], signals: null, successor: successorFor(dep.ecosystem, dep.name) };
    }
  }
  const { risk, reasons } = classify(signals, now, thresholds);
  return {
    ...dep,
    risk,
    reasons,
    successor: risk === 'ok' ? null : successorFor(dep.ecosystem, dep.name),
    latest: signals.latest || null,
    lastRelease: signals.lastRelease || null,
    repo: signals.repo || null,
    link: dep.ecosystem === 'npm' ? `https://www.npmjs.com/package/${dep.name}` : dep.ecosystem === 'pypi' ? `https://pypi.org/project/${dep.name}/` : null,
  };
}

// Run with bounded concurrency; keeps input order.
export async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  });
  await Promise.all(workers);
  return out;
}

export const MAX_DEPS = 120;

export async function assessAll(deps, opts = {}) {
  const list = deps.slice(0, MAX_DEPS);
  const results = await mapLimit(list, opts.concurrency || 8, (d) => assessDependency(d, opts));
  results.sort((a, b) => RISK_ORDER.indexOf(a.risk) - RISK_ORDER.indexOf(b.risk) || a.name.localeCompare(b.name));
  const counts = Object.fromEntries(RISK_ORDER.map((r) => [r, results.filter((x) => x.risk === r).length]));
  return { results, counts, truncated: deps.length > MAX_DEPS ? deps.length - MAX_DEPS : 0 };
}

// Plain-text summary used by the Rovo actions / MCP tools (agents read text best).
export function summarize(report, { only = ['critical', 'high', 'medium', 'unknown'] } = {}) {
  const c = report.counts;
  const head = `Scanned ${report.results.length} dependencies: ${c.critical} critical, ${c.high} high, ${c.medium} medium, ${c.unknown} unknown, ${c.ok} ok.` + (report.truncated ? ` (${report.truncated} more not scanned: limit ${MAX_DEPS}.)` : '');
  const lines = report.results.filter((r) => only.includes(r.risk)).map((r) =>
    `- [${r.risk.toUpperCase()}] ${r.ecosystem}:${r.name}${r.latest ? '@' + r.latest : ''}: ${r.reasons.join(' ')}${r.successor ? ' Suggested successor: ' + r.successor + '.' : ''}`);
  return [head, ...lines].join('\n');
}
