// Parse dependency manifests into [{ ecosystem, name, spec, dev }].
// Supported: package.json (npm, incl. npm/pnpm/yarn workspace roots), requirements*.txt (PyPI, incl. pip-compile
// output), pyproject.toml (PEP 621 [project], PEP 735 [dependency-groups], Poetry, PDM and uv dev tables).
// Pure functions: no I/O, so they run the same in Forge and in tests.

const PEP503 = (n) => n.toLowerCase().replace(/[-_.]+/g, '-');
export const MAX_MANIFEST_CHARS = 150000; // the saved manifest must fit a Forge KVS value (240 KiB)

class ManifestError extends Error {}

// npm specs the registry cannot answer for (local, git, URL, workspace-local packages).
const NPM_SKIP = /^(file:|link:|workspace:|portal:|exec:|git\+|git:|github:|gitlab:|bitbucket:|https?:)/;

function parsePackageJson(text, notes = []) {
  let pkg;
  try { pkg = JSON.parse(text); } catch (e) { throw new ManifestError('package.json is not valid JSON: ' + e.message); }
  if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) throw new ManifestError('package.json must be a JSON object with "dependencies".');
  if (pkg.lockfileVersion !== undefined || (pkg.packages && pkg.packages[''] !== undefined)) {
    throw new ManifestError('This looks like package-lock.json. Paste package.json instead (the direct dependencies).');
  }
  const out = [];
  let skipped = 0;
  for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    const deps = pkg[field];
    if (!deps || typeof deps !== 'object' || Array.isArray(deps)) continue;
    for (const [name, spec] of Object.entries(deps)) {
      let realName = name; let realSpec = String(spec ?? '*').trim() || '*';
      const alias = realSpec.match(/^npm:(@?[^@]+)(?:@(.*))?$/);
      if (alias) { realName = alias[1]; realSpec = alias[2] || '*'; }
      // Yarn berry patches: "patch:lodash@npm%3A4.17.21#./patches/x" -> the patched registry package.
      const patch = realSpec.match(/^patch:(@?[^@]+)@npm%3A([^#]*)/);
      if (patch) { realName = patch[1]; realSpec = decodeURIComponent(patch[2]) || '*'; }
      if (NPM_SKIP.test(realSpec) || /^[\w-]+\/[\w.-]+(#.*)?$/.test(realSpec)) { skipped++; continue; }
      if (/^catalog:/.test(realSpec)) realSpec = '*'; // pnpm catalogs: the version lives in pnpm-workspace.yaml
      if (!/^(@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/i.test(realName)) { skipped++; continue; }
      out.push({ ecosystem: 'npm', name: realName, spec: realSpec, dev: field !== 'dependencies' });
    }
  }
  if (skipped) notes.push(`${skipped} local, git or workspace dependencies skipped (not on the npm registry).`);
  if (pkg.workspaces || (pkg.pnpm && typeof pkg.pnpm === 'object')) {
    notes.push('This is a workspace root: it lists only shared dependencies. Scan each package\'s package.json too.');
  }
  return out;
}

// One PEP 508 requirement ("requests[socks]>=2.31 ; python_version>'3.8'"), or null for options, URLs and junk.
function parseRequirementLine(line) {
  let l = line.replace(/\s#.*$/, '').replace(/^#.*$/, '').trim();
  if (!l || l.startsWith('-') || /^(git\+|hg\+|svn\+|bzr\+|https?:|file:|\.|\/|~)/.test(l)) return null;
  l = l.split(';')[0].split(/\s+--?[a-zA-Z]/)[0].trim(); // environment markers, per-requirement options (--hash)
  const m = l.match(/^([A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?)\s*(\[[^\]]*\])?\s*(.*)$/);
  if (!m) return null;
  const rest = m[3].trim();
  if (rest.startsWith('@')) return null; // direct URL reference
  // Anything after the name must be a version specifier; otherwise it is not a requirement (pasted prose, YAML...).
  if (rest && !/^(\(?\s*(===|==|!=|~=|>=|<=|>|<))/.test(rest)) return null;
  return { ecosystem: 'pypi', name: PEP503(m[1]), spec: rest.replace(/^\(\s*|\s*\)$/g, '') || '*', dev: false };
}

function parseRequirements(text) {
  // Join "\"-continued lines (pip-compile --generate-hashes output).
  const joined = text.replace(/\\\r?\n/g, ' ');
  return joined.split(/\r?\n/).map(parseRequirementLine).filter(Boolean);
}

// Poetry: name = "^1.2" | name = { version = "^1.2", optional = true } | name = [ {...}, {...} ]
function poetryDep(line) {
  const m = line.match(/^["']?([A-Za-z0-9][A-Za-z0-9._-]*)["']?\s*=\s*(.+)$/);
  if (!m) return null;
  const name = m[1];
  if (name.toLowerCase() === 'python') return null;
  const value = m[2].trim();
  if (/\b(path|git|url)\s*=/.test(value)) return null; // not from PyPI
  const v = value.match(/^["']([^"']*)["']/) || value.match(/version\s*=\s*["']([^"']*)["']/);
  return { ecosystem: 'pypi', name: PEP503(name), spec: (v && v[1]) || '*', dev: false };
}

const POETRY_MAIN = /^tool\.poetry\.dependencies$/;
const POETRY_DEV = /^tool\.poetry\.(dev-dependencies|group\.[\w-]+\.dependencies)$/;
const ARRAY_TABLES = { 'project.optional-dependencies': true, 'dependency-groups': true, 'tool.pdm.dev-dependencies': true };

function parsePyproject(text, notes = []) {
  const out = [];
  const lines = text.split(/\r?\n/);
  let section = '';
  let collecting = false; let buf = ''; let dev = false;
  let sawDynamic = false;
  for (const raw of lines) {
    const line = raw.replace(/^\s+/, '').replace(/\s+$/, '');
    if (!collecting) {
      const sec = line.match(/^\[\s*([^\][]+?)\s*\](\s*#.*)?$/);
      if (sec) { section = sec[1].replace(/["']/g, ''); continue; }
      if (line.startsWith('#') || !line) continue;
      if (section === 'project' && /^dynamic\s*=.*["']dependencies["']/.test(line)) sawDynamic = true;
      if (POETRY_MAIN.test(section) || POETRY_DEV.test(section)) {
        const d = poetryDep(line.replace(/\s#.*$/, ''));
        if (d) out.push({ ...d, dev: !POETRY_MAIN.test(section) });
        continue;
      }
      const isMain = section === 'project' && /^dependencies\s*=\s*\[/.test(line);
      const isArrayTable = ARRAY_TABLES[section] && /^["']?[\w.-]+["']?\s*=\s*\[/.test(line);
      const isUvDev = section === 'tool.uv' && /^dev-dependencies\s*=\s*\[/.test(line);
      if (isMain || isArrayTable || isUvDev) { collecting = true; dev = !isMain; buf = line.slice(line.indexOf('[') + 1).replace(/\s#[^"']*$/, ''); }
    } else {
      buf += ' ' + line.replace(/\s#.*$/, '');
    }
    if (collecting) {
      const bare = buf.replace(/"[^"]*"|'[^']*'/g, '""').replace(/#.*$/, '');
      if (/\]/.test(bare)) {
        for (const s of buf.matchAll(/"([^"]+)"|'([^']+)'/g)) {
          const dep = parseRequirementLine(s[1] || s[2]);
          if (dep) out.push({ ...dep, dev });
        }
        collecting = false; buf = '';
      }
    }
  }
  if (collecting) throw new ManifestError('pyproject.toml: a dependency list is not closed with "]".');
  if (sawDynamic && !out.some((d) => !d.dev)) notes.push('[project] declares dependencies as dynamic: paste the requirements file it reads them from.');
  return out;
}

function stripFences(text) {
  // Rovo and chat users often paste ```json ... ``` blocks.
  const m = text.match(/^\s*```[\w.-]*\s*\r?\n([\s\S]*?)\r?\n?```\s*$/);
  return m ? m[1] : text;
}

function detectFormat(text, filename = '') {
  const f = String(filename || '').toLowerCase().trim();
  if (f.endsWith('package.json')) return 'package.json';
  if (f.endsWith('package-lock.json')) return 'package.json';
  if (f.endsWith('pyproject.toml')) return 'pyproject.toml';
  if (f.endsWith('.txt') || f.endsWith('.in')) return 'requirements.txt';
  const t = text.trim();
  if (t.startsWith('{')) return 'package.json';
  if (/^\s*\[\s*(project|build-system|tool\.|dependency-groups)/m.test(t)) return 'pyproject.toml';
  return 'requirements.txt';
}

const EXPECT = {
  'package.json': 'a "dependencies" or "devDependencies" object',
  'requirements.txt': 'one requirement per line, like "requests>=2.31"',
  'pyproject.toml': 'a [project] dependencies list or a [tool.poetry.dependencies] table',
};

function parseManifest(input, filename = '') {
  if (typeof input !== 'string' || !input.trim()) throw new ManifestError('The manifest is empty. Paste a package.json, requirements.txt or pyproject.toml.');
  if (input.length > MAX_MANIFEST_CHARS) throw new ManifestError(`The manifest is too large (over ${MAX_MANIFEST_CHARS / 1000} kB). Paste package.json, not a lockfile.`);
  const text = stripFences(input.replace(/^﻿/, ''));
  const format = detectFormat(text, filename);
  const notes = [];
  const deps = format === 'package.json' ? parsePackageJson(text, notes)
    : format === 'pyproject.toml' ? parsePyproject(text, notes) : parseRequirements(text);
  // De-duplicate by ecosystem+name; a runtime dependency wins over a dev one.
  const seen = new Map();
  for (const d of deps) {
    const k = d.ecosystem + ':' + d.name;
    if (!seen.has(k) || (seen.get(k).dev && !d.dev)) seen.set(k, d);
  }
  if (seen.size === 0 && notes.length === 0) {
    throw new ManifestError(`No dependencies found in this ${format}. Expected ${EXPECT[format]}.`);
  }
  return { format, deps: [...seen.values()], notes };
}

export { parseManifest, detectFormat, parsePackageJson, parseRequirements, parsePyproject, parseRequirementLine, PEP503, ManifestError };
