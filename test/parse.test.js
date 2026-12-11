import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseManifest } from '../src/lib/parse.js';

test('package.json: deps, dev deps, aliases, skips non-registry specs', () => {
  const { format, deps } = parseManifest(JSON.stringify({
    dependencies: { request: '^2.88.0', '@scope/pkg': '1.0.0', local: 'file:../x', gh: 'user/repo', git: 'git+https://x/y.git', alias: 'npm:left-pad@^1.3.0', ws: 'workspace:*' },
    devDependencies: { tslint: '^6.1.3', request: '^2.0.0' },
  }));
  assert.equal(format, 'package.json');
  const names = deps.map((d) => d.name).sort();
  assert.deepEqual(names, ['@scope/pkg', 'left-pad', 'request', 'tslint']);
  assert.equal(deps.find((d) => d.name === 'request').dev, false, 'runtime wins over dev');
  assert.equal(deps.find((d) => d.name === 'tslint').dev, true);
  assert.equal(deps.find((d) => d.name === 'left-pad').spec, '^1.3.0');
});

test('requirements.txt: versions, extras, markers, comments, options and URLs', () => {
  const { format, deps } = parseManifest([
    '# comment', '-r base.txt', '--index-url https://x', 'Django>=4.2  # web', 'requests[security]==2.31.0',
    'nose', 'zope.interface ; python_version < "3.12"', 'git+https://github.com/a/b.git', 'pkg @ https://x/y.whl', 'Flask_Script==2.0.6', '',
  ].join('\n'), 'requirements.txt');
  assert.equal(format, 'requirements.txt');
  assert.deepEqual(deps.map((d) => d.name), ['django', 'requests', 'nose', 'zope-interface', 'flask-script']);
  assert.equal(deps[0].spec, '>=4.2');
});

test('pyproject.toml: project deps (multi-line), optional deps and dependency groups', () => {
  const text = `[build-system]\nrequires = ["setuptools"]\n\n[project]\nname = "demo"\ndependencies = [\n  "httpx>=0.27",\n  "pytz",  # tz\n]\n\n[project.optional-dependencies]\ntest = ["nose", "mock>=4"]\n\n[dependency-groups]\ndev = ["ruff"]\n\n[tool.ruff]\nline-length = 100\n`;
  const { format, deps } = parseManifest(text, 'pyproject.toml');
  assert.equal(format, 'pyproject.toml');
  assert.deepEqual(deps.map((d) => [d.name, d.dev]), [['httpx', false], ['pytz', false], ['nose', true], ['mock', true], ['ruff', true]]);
});

test('format detection without a file name', () => {
  assert.equal(parseManifest('{"dependencies":{"a":"1"}}').format, 'package.json');
  assert.equal(parseManifest('[project]\ndependencies = ["a"]').format, 'pyproject.toml');
  assert.equal(parseManifest('a==1\nb').format, 'requirements.txt');
});

test('errors: empty, invalid JSON, too large', () => {
  assert.throws(() => parseManifest('  '), /empty/);
  assert.throws(() => parseManifest('{ nope', 'package.json'), /not valid JSON/);
  assert.throws(() => parseManifest('a\n'.repeat(120000)), /too large/);
});
