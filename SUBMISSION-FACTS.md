# Facts for the Devpost form (you write the sentences; these are facts only)

Field names follow the usual Devpost form; if a field differs, the facts still apply. Numbers checked live on
deps.dev, 11 Dec 2026.

## Name / tagline
- Name: Sunset Radar
- Tagline facts: deprecated / archived / abandoned dependencies · npm + PyPI · → Jira tasks · Rovo agent · MCP

## Inspiration
- CVE scanners (Dependabot, Snyk) report known vulnerabilities, not end-of-life packages
- abandoned package = no future security fix, breaks with new Node/Python versions
- examples: `request` deprecated (last release Feb 2020); `node-sass` deprecated;
  `tslint` deprecated 2020; `nose` (Python) last release June 2015; `pycrypto` last release June 2014
- you maintain forks of abandoned developer tools (your ArvtekEarn extensions) → same problem, seen first hand

## What it does
- Jira project page: paste package.json, requirements.txt or pyproject.toml → risk table
- risk levels: critical (deprecated by maintainers or archived repo), high, medium, unknown, ok
- each row: maintainer's deprecation message, last release date, OpenSSF Scorecard "Maintained", suggested successor
- one click → one Jira task per critical/high package; no duplicates (open task check by label + summary)
- "Save and rescan weekly" + optional automatic task creation for new findings
- Rovo agent "Sunset Radar": check one package, scan a pasted manifest, project report, create tasks (asks to confirm)
- same 4 tools exposed as an Atlassian MCP server (`rovo:mcp`) → usable from Rovo Studio and MCP clients

## How we built it
- Forge, Node.js 22 runtime, UI Kit (`@forge/react`), Forge KVS storage, scheduled trigger
- Jira REST API v3 as the user (`asUser`), Atlassian Document Format task descriptions
- data: deps.dev API (Google Open Source Insights) + OpenSSF Scorecard via deps.dev; one egress domain; no API key
- batching: deps.dev batch endpoints → 1 request per package + 2 for the whole manifest (instead of 3 per package)
- 24 h cache in Forge storage
- 37 offline tests + live tests against deps.dev; manifest checked with Forge's validator
- built with AI coding agents, you reviewing (say so if asked; Devpost asks honestly)

## Challenges
- Forge limits: 25 s per UI call, 55 s per Rovo action, 100 outbound requests per runtime minute
  → time/request budget per call; big manifests finish over several calls; checked packages cached
- measured: 147-dependency package.json = 2 calls, ~2 s total, 151 requests (live, 11 Dec 2026)
- many manifest dialects: npm/pnpm/yarn workspaces (`workspace:`, `catalog:`, `patch:`), pip-compile hashes,
  PEP 621, Poetry, PDM, uv, dependency groups
- "old" ≠ "abandoned": a stable package with an active repo is not flagged (Scorecard "Maintained" score used)
- deps.dev rate limits unknown → retries with backoff on 429/5xx, 8 s timeout per request

## Accomplishments
- works with zero setup: no key, no config; install → open page → scan
- one data source for two ecosystems
- the same 4 tools serve the UI, the Rovo agent and the MCP server

## What we learned
- (yours to fill: e.g. Forge limits, Rovo actions, how many maintained-looking packages are deprecated)

## What's next
- read manifests straight from Bitbucket repos (no paste)
- Maven, Cargo, Go (deps.dev already covers them)
- Teamwork Graph: dependency risk as graph objects
- Atlassian Marketplace listing

## Built with (tags)
forge, jira, rovo, mcp, ui-kit, javascript, node.js, deps.dev, openssf-scorecard

## Category and bonus
- Category: Apps for Software Teams ("deployment awareness, issue triage")
- Bonus: Best app with Atlassian MCP (the form asks for a write-up: facts = `rovo:mcp` module, 4 tools:
  check-package, scan-manifest, project-report, create-migration-issues; the write tool is a CREATE action so the
  agent asks before it runs; `skill/SKILL.md` in the repo tells third-party agents when and how to use the tools)
- One bonus only per submission (rules)

## Links to paste
- YouTube link (step 4) · installation link (step 5) · testing instructions = TESTING.md
