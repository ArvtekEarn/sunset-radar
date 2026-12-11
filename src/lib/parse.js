// Parse dependency manifests into [{ ecosystem, name, spec }].
// Supported: package.json (npm), requirements*.txt (PyPI), pyproject.toml [project] dependencies (PyPI).
// Pure functions: no I/O, so they run the same in Forge and in tests.

const PEP503 = (n) => n.toLowerCase().replace(/[-_.]+/g, '-');

function parsePackageJson(text) {
  let pkg;
  try { pkg = JSON.parse(text); } catch (e) { throw new Error('package.json is not valid JSON: ' + e.message); }
  const out = [];
  for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    const deps = pkg[field];
    if (!deps || typeof deps !== 'object') continue;
    for (const [name, spec] of Object.entries(deps)) {
      const s = String(spec);
      // Skip things the npm registry cannot answer for.
      if (/^(file:|link:|workspace:|git\+|git:|github:|https?:)/.test(s) || /^[\w-]+\/[\w.-]+(#.*)?$/.test(s)) continue;
      let realName = name; let realSpec = s;
      const alias = s.match(/^npm:(@?[^@]+)(?:@(.*))?$/);
      if (alias) { realName = alias[1]; realSpec = alias[2] || '*'; }
      out.push({ ecosystem: 'npm', name: realName, spec: realSpec, dev: field !== 'dependencies' });
    }
  }
  return out;
}

function parseRequirementLine(line) {
  let l = line.replace(/\s#.*$/, '').replace(/^#.*$/, '').trim();
  if (!l || l.startsWith('-') || /^(git\+|https?:|file:|\.|\/)/.test(l)) return null;
  l = l.split(';')[0].trim(); // environment markers
  const m = l.match(/^([A-Za-z0-9][A-Za-z0-9._-]*)\s*(\[[^\]]*\])?\s*(.*)$/);
  if (!m) return null;
  if (m[3].startsWith('@')) return null; // direct URL reference
  return { ecosystem: 'pypi', name: PEP503(m[1]), spec: m[3].trim() || '*', dev: false };
}

function parseRequirements(text) {
  return text.split(/\r?\n/).map(parseRequirementLine).filter(Boolean);
}

function parsePyproject(text) {
  // Minimal: [project] dependencies = [ "a>=1", "b" ] and [project.optional-dependencies] tables.
  const out = [];
  const lines = text.split(/\r?\n/);
  let section = '';
  let collecting = false; let buf = ''; let dev = false;
  for (const raw of lines) {
    const line = raw.trim();
    const sec = line.match(/^\[([^\]]+)\]$/);
    if (sec && !collecting) { section = sec[1].trim(); continue; }
    if (!collecting) {
      const isMain = section === 'project' && /^dependencies\s*=/.test(line);
      const isOpt = section === 'project.optional-dependencies' && /^[\w-]+\s*=\s*\[/.test(line);
      const isGroup = section === 'dependency-groups' && /^[\w-]+\s*=\s*\[/.test(line);
      if (isMain || isOpt || isGroup) { collecting = true; dev = !isMain; buf = line.slice(line.indexOf('[') + 1); }
    } else {
      buf += ' ' + line;
    }
    if (collecting && /\]\s*(#.*)?$/.test(buf.replace(/"[^"]*"|'[^']*'/g, '""'))) {
      for (const s of buf.matchAll(/"([^"]+)"|'([^']+)'/g)) {
        const dep = parseRequirementLine(s[1] || s[2]);
        if (dep) out.push({ ...dep, dev });
      }
      collecting = false; buf = '';
    }
  }
  return out;
}

function detectFormat(text, filename = '') {
  const f = filename.toLowerCase();
  if (f.endsWith('package.json')) return 'package.json';
  if (f.endsWith('pyproject.toml')) return 'pyproject.toml';
  if (f.endsWith('.txt')) return 'requirements.txt';
  const t = text.trim();
  if (t.startsWith('{')) return 'package.json';
  if (/^\s*\[(project|build-system|tool\.)/m.test(t)) return 'pyproject.toml';
  return 'requirements.txt';
}

function parseManifest(text, filename = '') {
  if (typeof text !== 'string' || !text.trim()) throw new Error('The manifest is empty.');
  if (text.length > 200000) throw new Error('The manifest is too large (over 200 kB).');
  const format = detectFormat(text, filename);
  const deps = format === 'package.json' ? parsePackageJson(text)
    : format === 'pyproject.toml' ? parsePyproject(text) : parseRequirements(text);
  // De-duplicate by ecosystem+name; a runtime dependency wins over a dev one.
  const seen = new Map();
  for (const d of deps) {
    const k = d.ecosystem + ':' + d.name;
    if (!seen.has(k) || (seen.get(k).dev && !d.dev)) seen.set(k, d);
  }
  return { format, deps: [...seen.values()] };
}

export { parseManifest, detectFormat, parsePackageJson, parseRequirements, parsePyproject, PEP503 };
