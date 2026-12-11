# Sunset Radar (Forge app for Jira + Rovo)

Finds the npm and PyPI dependencies that are **deprecated, archived or no longer maintained**, then turns them into Jira tasks.
Codegeist 2026 entry. See SPEC.md (rules, scope, kill rule), HIS-STEPS.md, TESTING.md, DEMO.md and SUBMISSION-FACTS.md.

```
src/lib/parse.js    manifest parsers (package.json, requirements.txt, pyproject.toml)
src/lib/health.js   deps.dev + OpenSSF Scorecard signals → risk (critical/high/medium/unknown/ok)
src/lib/jira.js     Jira tasks (ADF description, no duplicates)
src/service.js      shared operations (scan, save, weekly rescan)
src/forge.js        Forge adapters (fetch, KVS cache, requestJira)
src/index.js        resolver, Rovo actions / MCP tools, scheduled trigger
src/frontend/       UI Kit project page
prompts/agent.md    Rovo agent prompt
```

`npm install && npm test` (21 offline tests) · `npm run test:live` (real deps.dev) · `forge deploy` (needs `forge login`).
