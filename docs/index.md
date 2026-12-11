---
title: Sunset Radar for Jira — documentation
---
# Sunset Radar for Jira

Sunset Radar finds the npm and PyPI dependencies that are **deprecated by their maintainers, archived, or no longer
released**, and turns them into Jira tasks. It is a free, open-source [Forge](https://developer.atlassian.com/platform/forge/)
app (MIT). Source: [github.com/ArvtekEarn/sunset-radar](https://github.com/ArvtekEarn/sunset-radar).

## Install and open
1. Install the app on your Jira cloud site (site admin).
2. Open any software project → sidebar **Apps** → **Sunset Radar**.

No account, API key or configuration is needed.

## Scan a manifest
1. Paste the text of a `package.json`, `requirements.txt` or `pyproject.toml` (PEP 621, Poetry, PDM, uv and dependency
   groups are read; npm/pnpm/yarn workspace references such as `workspace:` are skipped). Set the file name so the format is detected.
2. Click **Scan**. Try the **npm sample** or **Python sample** buttons first.

Each dependency gets a risk level:

| Risk | Meaning |
|---|---|
| critical | Deprecated by its maintainers, or the source repository is archived |
| high | No release for years, and no sign of an active repository |
| medium | Old releases with little repository activity (low OpenSSF Scorecard "Maintained" score) |
| unknown | Not found, or the data could not be read |
| ok | No sunset signal |

Each row shows the reasons (the maintainer's deprecation message, last release date, Scorecard "Maintained" score) and,
for well-known packages, a suggested successor. An old but stable package with an active repository is not flagged.

Large manifests (up to 250 dependencies) finish over several calls because of Forge's time limits; the page continues
automatically, and checked packages are cached for 24 hours.

## Create Jira tasks
Click **Create Jira tasks for N critical/high**. Sunset Radar creates one Task (or Story/Bug if the project has no Task
type) per package, labelled `sunset-radar` and `dependencies`, with the reasons, links and suggested successor. Packages
that already have an open task with the same summary are skipped, so clicking again creates no duplicates.

## Weekly rescan
Click **Save and rescan weekly** to save the manifest for the project. It is rescanned once a week. Tick
**Weekly rescan creates tasks for new critical/high findings** to have tasks opened automatically.

## Rovo agent and MCP tools
The app adds a Rovo agent, **Sunset Radar**, and exposes the same four tools through Atlassian's MCP server (`rovo:mcp`):

| Tool | Does |
|---|---|
| `check-package` | Is one npm or PyPI package deprecated, archived or unmaintained? |
| `scan-manifest` | Scan pasted manifest text |
| `project-report` | The project's latest saved report |
| `create-migration-issues` | Create the tasks (a CREATE action: the agent asks you to confirm) |

[`skill/SKILL.md`](https://github.com/ArvtekEarn/sunset-radar/blob/main/skill/SKILL.md) tells third-party agents when
and how to use these tools.

## Data and privacy
Package names and versions are looked up on [deps.dev](https://deps.dev) (Open Source Insights), which also provides the
[OpenSSF Scorecard](https://securityscorecards.dev) data. Nothing else leaves Atlassian. See the [privacy policy](privacy.html).

## Permissions
- `read:jira-work`: read issue types and find existing Sunset Radar tasks
- `write:jira-work`: create the tasks
- `storage:app`: save manifests, scan results and settings; 24 h cache

## Support
Open an issue: [github.com/ArvtekEarn/sunset-radar/issues](https://github.com/ArvtekEarn/sunset-radar/issues).
Best-effort support; this is a free app.
