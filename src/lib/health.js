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

// ---- Robust calls: per-request timeout, retries with backoff, and a per-run budget ----
// Forge limits (developer.atlassian.com/platform/forge/limits-invocation, read 11 Dec 2026): a UI resolver runs at
// most 25 s, an action 55 s, a scheduled trigger up to 900 s; each invocation may make 100 egress requests per
// runtime minute. The budget keeps every run inside those limits; what is left is "pending" and the next run
// continues (checked packages are cached).

export class BudgetError extends Error {}

export class Budget {
  constructor({ ms = Infinity, maxCalls = Infinity, clock = Date.now } = {}) {
    this.clock = clock; this.deadline = clock() + ms; this.maxCalls = maxCalls; this.calls = 0;
  }
  msLeft() { return this.deadline - this.clock(); }
  canCall(reserve = 0) { return this.calls + 1 + reserve <= this.maxCalls && this.msLeft() > 1500; }
  take() { if (!this.canCall()) throw new BudgetError('run budget used'); this.calls++; }
}

const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
const retryable = (e) => !(e instanceof BudgetError) && (e.status === undefined || e.status === 429 || e.status >= 500);

// Wraps fetchJson(url, init) with the budget, a timeout and up to `retries` retries on 429, 5xx, timeouts and network errors.
export function robustFetch(fetchJson, budget = new Budget(), { retries = 2, timeoutMs = 8000, backoffMs = 400, sleep = sleepMs } = {}) {
  return async (url, init) => {
    for (let attempt = 0; ; attempt++) {
      budget.take();
      const ms = Math.max(500, Math.min(timeoutMs, budget.msLeft() - 1000));
      let timer;
      try {
        return await Promise.race([
          fetchJson(url, init),
          new Promise((_, rej) => { timer = setTimeout(() => rej(new Error(`deps.dev timed out after ${ms} ms`)), ms); }),
        ]);
      } catch (e) {
        if (attempt >= retries || !retryable(e)) throw e;
        const wait = backoffMs * 2 ** attempt * (e.status === 429 ? 3 : 1);
        if (budget.msLeft() - wait < 2500) throw e;
        await sleep(wait);
      } finally { clearTimeout(timer); }
    }
  };
}

// ---- Signals ----

function baseSignals(pkg) {
  if (!pkg || !Array.isArray(pkg.versions) || pkg.versions.length === 0) return { found: false };
  const def = pkg.versions.find((v) => v.isDefault) || pkg.versions[pkg.versions.length - 1];
  const lastRelease = pkg.versions.map((v) => v.publishedAt).filter(Boolean).sort().pop() || null;
  return {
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
}

// The repository is only looked at when the release history alone is not conclusive (saves calls on healthy packages).
function needsRepo(s, now) {
  if (!s.found || s.deprecated || !s.latest) return false;
  const age = s.lastRelease ? daysBetween(Date.parse(s.lastRelease), now) : Infinity;
  return age >= 365;
}

function applyProject(s, proj) {
  if (!proj) return s;
  s.stars = typeof proj.starsCount === 'number' ? proj.starsCount : null;
  const checks = (proj.scorecard && proj.scorecard.checks) || [];
  const maint = checks.find((c) => c.name === 'Maintained');
  if (maint) {
    s.maintainedScore = typeof maint.score === 'number' && maint.score >= 0 ? maint.score : null;
    s.maintainedReason = maint.reason || '';
    if (/archived/i.test(maint.reason || '')) s.archived = true;
  }
  return s;
}

const pkgUrl = (system, name) => `${DEPS_DEV}/systems/${system}/packages/${enc(name)}`;

// Gather signals for one dependency (single lookups: check-package). fetchJson(url) -> object, null on 404; throws otherwise.
export async function gatherSignals(dep, fetchJson, now = Date.now()) {
  const system = SYSTEMS[dep.ecosystem];
  if (!system) return { found: false };
  const signals = baseSignals(await fetchJson(pkgUrl(system, dep.name)));
  if (!needsRepo(signals, now)) return signals;
  const ver = await fetchJson(`${pkgUrl(system, dep.name)}/versions/${enc(signals.latest)}`);
  signals.repo = ver ? repoFromVersion(ver) : null;
  if (!signals.repo) return signals;
  return applyProject(signals, await fetchJson(`${DEPS_DEV}/projects/${enc(signals.repo)}`));
}

function toResult(dep, signals, now, thresholds) {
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

const failed = (dep, e) => ({ ...dep, risk: 'unknown', reasons: ['Lookup failed: ' + String((e && e.message) || e).slice(0, 200)], signals: null, successor: successorFor(dep.ecosystem, dep.name) });
export const PENDING_REASON = 'Not checked yet: one run has a time and request limit. Scan again to continue (checked packages are cached for 24 h).';
const pending = (dep) => ({ ...dep, risk: 'unknown', pending: true, reasons: [PENDING_REASON], successor: null });
const cacheKey = (dep) => `pkg:${dep.ecosystem}:${dep.name}`;

export async function assessDependency(dep, { fetchJson, cache, now = Date.now(), thresholds, budget } = {}) {
  let signals = cache ? await cache.get(cacheKey(dep)) : null;
  if (!signals) {
    try {
      signals = await gatherSignals(dep, robustFetch(fetchJson, budget || new Budget({ ms: 20000, maxCalls: 30 })), now);
      if (cache) await cache.set(cacheKey(dep), signals);
    } catch (e) { return failed(dep, e); }
  }
  return toResult(dep, signals, now, thresholds);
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

// POST a deps.dev v3alpha batch, following pages. Returns the merged responses[].
async function batch(call, path, requests) {
  const out = [];
  let pageToken = '';
  for (let page = 0; page < 10; page++) {
    const body = JSON.stringify(pageToken ? { requests, pageToken } : { requests });
    const res = await call(`${DEPS_DEV_ALPHA}/${path}`, { method: 'POST', body, headers: { 'Content-Type': 'application/json' } });
    out.push(...((res && res.responses) || []));
    pageToken = res && res.nextPageToken;
    if (!pageToken) break;
  }
  return out;
}

export const DEPS_DEV_ALPHA = 'https://api.deps.dev/v3alpha';
export const MAX_DEPS = 250;
const BATCH_RESERVE = 4; // calls kept back for the two batch requests (and a retry)

// Assess a whole manifest. Per uncached package: one GET; then ONE versionbatch and ONE projectbatch call for all
// the packages that need repository data (instead of two calls each). Falls back to single calls if a batch fails.
export async function assessAll(deps, opts = {}) {
  const { fetchJson, cache, now = Date.now(), thresholds, concurrency = 8 } = opts;
  const budget = opts.budget || new Budget({ ms: 20000, maxCalls: 90 });
  const call = robustFetch(fetchJson, budget, opts.retry);
  const list = deps.slice(0, MAX_DEPS);
  const results = new Array(list.length);
  const signals = new Array(list.length);

  const cached = cache ? await mapLimit(list, 16, (d) => cache.get(cacheKey(d)).catch(() => null)) : [];
  const todo = [];
  list.forEach((d, i) => {
    if (cached[i]) results[i] = toResult(d, cached[i], now, thresholds);
    else if (!SYSTEMS[d.ecosystem]) results[i] = toResult(d, { found: false }, now, thresholds);
    else todo.push(i);
  });

  // Phase 1: package metadata, one GET each.
  await mapLimit(todo, concurrency, async (i) => {
    const d = list[i];
    if (!budget.canCall(BATCH_RESERVE)) { results[i] = pending(d); return; }
    try { signals[i] = baseSignals(await call(pkgUrl(SYSTEMS[d.ecosystem], d.name))); } catch (e) {
      results[i] = e instanceof BudgetError ? pending(d) : failed(d, e);
    }
  });

  // Phase 2: repository + OpenSSF Scorecard for the inconclusive ones, batched.
  const need = todo.filter((i) => signals[i] && needsRepo(signals[i], now));
  const incomplete = new Set();
  if (need.length) {
    try {
      const vr = await batch(call, 'versionbatch', need.map((i) => ({ versionKey: { system: SYSTEMS[list[i].ecosystem].toUpperCase(), name: list[i].name, version: signals[i].latest } })));
      const repoOf = new Map(vr.map((r) => [`${r.request.versionKey.system}:${r.request.versionKey.name}`.toLowerCase(), r.version ? repoFromVersion(r.version) : null]));
      for (const i of need) signals[i].repo = repoOf.get(`${SYSTEMS[list[i].ecosystem]}:${list[i].name}`.toLowerCase()) || null;
      const repos = [...new Set(need.map((i) => signals[i].repo).filter(Boolean))];
      if (repos.length) {
        const pr = await batch(call, 'projectbatch', repos.map((id) => ({ projectKey: { id } })));
        const projOf = new Map(pr.map((r) => [String(r.request.projectKey.id).toLowerCase(), r.project || null]));
        for (const i of need) if (signals[i].repo) applyProject(signals[i], projOf.get(signals[i].repo.toLowerCase()));
      }
    } catch (e) {
      // Batch endpoint down (it is v3alpha): fall back to single calls while the budget lasts.
      await mapLimit(need, concurrency, async (i) => {
        const d = list[i]; const s = signals[i];
        try {
          if (!s.repo) {
            const ver = await call(`${pkgUrl(SYSTEMS[d.ecosystem], d.name)}/versions/${enc(s.latest)}`);
            s.repo = ver ? repoFromVersion(ver) : null;
          }
          if (s.repo) applyProject(s, await call(`${DEPS_DEV}/projects/${enc(s.repo)}`));
        } catch { incomplete.add(i); }
      });
    }
  }

  for (const i of todo) {
    if (results[i]) continue;
    results[i] = toResult(list[i], signals[i], now, thresholds);
    if (incomplete.has(i)) results[i].reasons.push('Repository data could not be fetched this time.');
    else if (cache) await cache.set(cacheKey(list[i]), signals[i]).catch(() => {});
  }

  results.sort((a, b) => RISK_ORDER.indexOf(a.risk) - RISK_ORDER.indexOf(b.risk) || (a.pending ? 1 : 0) - (b.pending ? 1 : 0) || a.name.localeCompare(b.name));
  const counts = Object.fromEntries(RISK_ORDER.map((r) => [r, results.filter((x) => x.risk === r).length]));
  return {
    results, counts,
    pending: results.filter((r) => r.pending).length,
    truncated: deps.length > MAX_DEPS ? deps.length - MAX_DEPS : 0,
    calls: budget.calls,
  };
}

// Plain-text summary used by the Rovo actions / MCP tools (agents read text best).
export function summarize(report, { only = ['critical', 'high', 'medium', 'unknown'] } = {}) {
  const c = report.counts;
  const head = `Scanned ${report.results.length} dependencies: ${c.critical} critical, ${c.high} high, ${c.medium} medium, ${c.unknown} unknown, ${c.ok} ok.`
    + (report.pending ? ` ${report.pending} not checked yet in this run (time and request limit): ask again to continue; checked packages are cached.` : '')
    + (report.truncated ? ` (${report.truncated} more not scanned: limit ${MAX_DEPS}.)` : '');
  const notes = (report.notes || []).map((n) => 'Note: ' + n);
  const lines = report.results.filter((r) => only.includes(r.risk) && !r.pending).map((r) =>
    `- [${r.risk.toUpperCase()}] ${r.ecosystem}:${r.name}${r.latest ? '@' + r.latest : ''}: ${r.reasons.join(' ')}${r.successor ? ' Suggested successor: ' + r.successor + '.' : ''}`);
  return [head, ...notes, ...lines].join('\n');
}
