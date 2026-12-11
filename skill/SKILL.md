---
name: sunset-radar
description: Find npm and PyPI dependencies that are deprecated, archived or no longer maintained, and turn them into Jira tasks. Use when a user asks whether a package is still maintained, pastes a package.json / requirements.txt / pyproject.toml, or wants to plan dependency migrations in Jira.
---

# Sunset Radar (Atlassian MCP tools)

The Sunset Radar Forge app exposes four tools through the Atlassian MCP server (`rovo:mcp`). Install the app on
your Jira site, connect your agent to the Atlassian MCP server, then:

| Tool | When | Inputs |
|---|---|---|
| `check-package` | "Is X still maintained?" | `ecosystem` (`npm` or `pypi`), `packageName` |
| `scan-manifest` | The user shares a manifest | `manifest` (full text), optional `filename` |
| `project-report` | Status of a Jira project's saved manifest | `projectKey` |
| `create-migration-issues` | Only when the user asks to create tasks | `projectKey`, optional `includeMedium` |

Rules:
- Risk levels: **critical** = deprecated by its maintainers or archived repository; **high** = no release for 3+
  years and an inactive repository; **medium** = quiet for 2+ years with weak maintenance signals; **unknown** = not
  on the registry or the lookup failed; **ok**.
- Lead with critical and high findings: package, reason, suggested successor (a suggestion to check, not a guarantee).
- If the scan says some dependencies were "not checked yet", call `scan-manifest` again with the same text: checked
  packages are cached and the second call finishes the rest.
- `create-migration-issues` writes to Jira: confirm with the user first. It skips packages that already have an
  open task labelled `sunset-radar`.
- Data: deps.dev (Open Source Insights) and OpenSSF Scorecard. Never invent dates, scores or successors.
