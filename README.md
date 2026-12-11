# Sunset Radar (Forge app for Jira + Rovo)

Finds the npm and PyPI dependencies that are **deprecated, archived or no longer maintained**, then turns them into Jira tasks.
Codegeist 2026 entry. See SPEC.md (rules, scope, kill rule), HIS-STEPS.md, TESTING.md, DEMO.md and SUBMISSION-FACTS.md.

```
src/lib/parse.js    manifest parsers (package.json, requirements.txt, pyproject.toml)
src/lib/health.js   deps.dev + OpenSSF Scorecard signals → risk; batching, retries, time/request budget
src/lib/samples.js  the two demo manifests behind the sample buttons (= samples/)
src/lib/jira.js     Jira tasks (ADF description, no duplicates)
src/service.js      shared operations (scan, save, weekly rescan)
src/forge.js        Forge adapters (fetch, KVS cache, requestJira)
src/index.js        resolver, Rovo actions / MCP tools, scheduled trigger
src/frontend/       UI Kit project page
prompts/agent.md    Rovo agent prompt
skill/SKILL.md      skill file for third-party agents using the MCP tools
samples/            demo manifests + a 147-dependency one for the live test
video/captions.srt  captions for a silent demo video (DEMO.md option B)
video/sunset-radar-preview.mp4  1:29 silent preview rendered from a UI replica + real scan data (not a Jira recording)
marketplace/        free Marketplace listing kit: LISTING.md, PRIVACY-SECURITY.md, MARKETPLACE-STEPS.md, assets/
marketplace/build/  scripts that render the assets and the preview (scan-samples.mjs → app.html → render.py / video.py)
docs/               documentation + privacy policy (GitHub Pages: arvtekearn.github.io/sunset-radar)
```

`npm install && npm test` (37 offline tests) · `npm run test:live` (real deps.dev, incl. a 147-dependency manifest) · `forge deploy` (needs `forge login`).
