# Sunset Radar: Codegeist 2026 entry (v0)

**What.** A Forge app for Jira and Rovo. It finds the open-source dependencies a project relies on that are
**deprecated, archived or no longer maintained** (npm and PyPI) and turns them into Jira tasks before they break.
Vulnerability scanners (Dependabot, Snyk) flag CVEs. Sunset Radar flags the slower risk they miss: packages that
nobody will patch (`request`, `node-sass`, `tslint`, `nose`, `mock`).

**For whom.** Engineering leads and platform teams on Jira Cloud. **Why us:** we maintain forks of abandoned
tools (Doxygen, autoDocstring, Import Cost, Bash Debug, CodeMetrics, Firebase extension kits). Finding abandoned
dependencies is what we already do.

## Codegeist 2026 rules (read 11 Dec 2026, codegeist2026.devpost.com/rules)
- Deadline **Tue 22 Dec 2026, 12:00 PT = 21:00 CET**. Judging 5 Jan to 3 Feb 2027; winners around 15 Feb 2027.
- Open to individuals of age of majority; excluded countries: Brazil, Quebec, Russia, Belarus, Crimea, Cuba,
  Iran, North Korea, Syria, Sudan, Myanmar and other OFAC countries. **Belgium is eligible.** Atlassian/Devpost
  employees and their families are excluded (not his case).
- Must be a Forge app that integrates with at least one Atlassian product. New apps qualify: the work is new
  (started 11 Dec), inside the submission period (from 27 Oct).
- Submit: an **installation link** that judges can use, a **public YouTube video under 5 minutes**, a text description,
  testing instructions, a category and bonus prizes. No public code repo is required.
- Judging: technological implementation, design, potential impact, innovation and presentation, 20 % each.
- Prizes: 1st $15,000 ×3, 2nd $8,000 ×3, 3rd $5,000 ×3; bonus prizes $1,500 ×6 each for Rovo agents,
  **Atlassian MCP (rovo:mcp)**, Teamwork Graph and Marketplace-published apps. At most one Grand Prize and one bonus per
  submission. Swag pack for the first 300 eligible submissions.
- The submission is the original work, owned by the entrant: code written by his agents, in his org.

## v0 scope (built)
- Jira **project page** "Sunset Radar": paste `package.json` / `requirements.txt` / `pyproject.toml` → table
  (risk, package, last release, why, suggested successor) → **Create Jira tasks** for critical and high findings
  (one Task per package, labelled `sunset-radar`, no duplicates of open ones). Save the manifest so it is
  rescanned weekly, with optional auto-create of tasks.
- **Rovo agent** "Sunset Radar" plus **4 actions**, also exposed as the **rovo:mcp** server: `check-package`,
  `scan-manifest`, `project-report` and `create-migration-issues` (CREATE, so Rovo asks before running it).
- Data: deps.dev (Google Open Source Insights) for versions and deprecation, and OpenSSF Scorecard "Maintained"
  for archived and inactive repos. One egress domain, no API key, cached 24 h in Forge storage.
- Risk rules: **critical** = deprecated or archived; **high** = no release ≥ 3 years and Maintained ≤ 2 or unknown;
  **medium** = no release ≥ 3 years with an active repo, or ≥ 2 years with Maintained < 5 or unknown, or Maintained 0
  after a year; **unknown** = not on the registry or the lookup failed.

## Out of v0 (next, if time before 22 Dec)
- Read manifests straight from Bitbucket repos (Bitbucket module), so nobody has to paste anything.
- Teamwork Graph (another bonus), Maven, Cargo, Go (deps.dev has them).
- `app.rovo` metadata: required for rovo:mcp from 5 Jan 2027, but CLI 16.1.0 rejects it today. Add it when the CLI
  accepts it (the deployment judges use is made before then).

## Robustness (11 Dec 2026, second pass)
- Forge limits (developer.atlassian.com/platform/forge/limits-invocation): UI resolver 25 s, action 55 s, scheduled
  trigger up to 900 s (`timeoutSeconds`), 100 egress requests per runtime minute. Each call has a budget
  (UI 19 s / 90 requests, action 45 s / 90, scheduled 840 s / 1400); what does not fit is `pending` and the page
  calls again automatically (up to 6 rounds); checked packages are cached 24 h.
- deps.dev: 1 GET per package, then one `v3alpha/versionbatch` and one `projectbatch` for all packages needing
  repository data (falls back to single calls if the alpha batch fails). Retries on 429/5xx/timeouts with backoff,
  8 s timeout per request. Up to 250 dependencies.
- Live (11 Dec): 147-dependency package.json = 2 rounds, 1.8 s, 151 requests, 0 unknown.
- Parsers: npm/pnpm/yarn workspaces (`workspace:`, `catalog:`, `patch:`, `portal:`), lockfile pasted by mistake,
  pip-compile `--hash` continuations, `pkg (>=1)`, PEP 621, PEP 735 groups, Poetry (main/dev/groups), PDM, uv,
  dynamic deps, markdown fences; clear errors for empty, invalid JSON, prose, no dependencies, too large (150 kB).
- Rescan: daily trigger, rescans manifests older than 7 days (or unfinished) within one 900 s run.
- `@forge/resolver` import works under both ESM interop styles (found while bundling with esbuild).

## Tests
`npm test`: 37 offline tests (parsers incl. workspaces/Poetry/PDM/uv/pip-compile, bad input, risk rules, deps.dev
client with recorded responses, batching, budget and continuation on 150 deps, retries and timeouts, Jira issue
creation and dedupe, rescan across 25 projects). `npm run test:live`: real deps.dev (8 packages, both demo samples,
147-dependency manifest). The manifest passes Forge's full validator (`@forge/manifest` 13.10.0); the backend
bundle builds and loads with all 6 handlers. **Not yet run on a real Jira site**: needs his Atlassian login.

## Kill rule
- If he can't give the ~80 min below before **Sun 20 Dec**, drop the entry: no partial submission.
- After judging (around 15 Feb 2027): if it won nothing and the install link got no outside interest, archive it. If it
  won, or judges or users ask for it, list it on the Atlassian Marketplace (free first; paid tier = Bitbucket
  auto-scan + multi-project reports). This is the step towards money beyond the prize.

## His steps (about 80 min in all since 11 Dec; see HIS-STEPS.md, which is the current list)
1. Register for Codegeist on Devpost (5 min).
2. Atlassian account + API token; install Node 22 and the Forge CLI; `forge login` (20 min).
3. `forge register`, `forge site provision` (demo site with Rovo), `forge deploy`, `forge install` (20 min).
4. Click through the test script, tell earn what breaks; we fix it (30 min).
5. Production deploy + sharing link for judges (10 min).
6. Record the video from DEMO.md (under 5 min) and upload it to YouTube, public (60 min).
7. Fill in the Devpost form from SUBMISSION-FACTS.md in his own words, pick categories, submit (30 min).
