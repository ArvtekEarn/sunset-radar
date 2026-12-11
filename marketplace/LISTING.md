# Marketplace listing: Sunset Radar (free, Forge, Jira cloud)

Paste field by field. Character limits are Atlassian's (developer.atlassian.com/platform/marketplace/building-your-presence-on-marketplace,
read 11 Dec 2026); every field below was counted by `marketplace/build/check_listing.py` and fits.
Images are in `marketplace/assets/` (rendered from the app's UI with real scan data; swap in real Jira screenshots later if you take them).

## App name
Sunset Radar for Jira

## Tagline (≤130)
Find deprecated, archived and abandoned npm and PyPI dependencies, then turn them into Jira tasks in one click.

## Summary (≤250)
Sunset Radar scans a package.json, requirements.txt or pyproject.toml and flags the dependencies that their maintainers deprecated, whose repository is archived, or that stopped releasing. One click creates a Jira task per risky package.

## More details (≤1000)
Vulnerability scanners report known CVEs. They do not tell you that a package was deprecated by its own maintainers, that its repository is archived, or that nobody has released it in years. Those packages will never get the next security fix.

Sunset Radar adds a project page to Jira:
- Paste a manifest (npm: package.json; Python: requirements.txt or pyproject.toml, including Poetry, PDM and uv).
- Each dependency gets a risk level with the reason: the maintainer's deprecation message, the last release date, the OpenSSF Scorecard "Maintained" score, and a suggested successor.
- Create one Jira task per critical or high package. Running it again does not duplicate open tasks.
- Save the manifest and it is rescanned every week; new findings can open tasks automatically.
- A Rovo agent and an MCP server (rovo:mcp) expose the same four tools.

No account, no API key, no setup. Data: deps.dev (Open Source Insights) and OpenSSF Scorecard. Open source (MIT).

## Highlights (3)

### 1
- Title (≤50): See which dependencies are abandoned
- Summary (≤220): Paste a package.json, requirements.txt or pyproject.toml. Each dependency gets a risk level and the reason: deprecated by its maintainers, archived repository, years without a release, low Scorecard activity.
- Screenshot: `assets/screenshot-1-scan-npm.png` (1840×900) · cropped: `assets/crop-1-scan-npm-580x330.png`
- Caption (≤220): A 16-dependency package.json: 8 packages are deprecated by their own maintainers. Each row shows the maintainer's message, the last release and a suggested successor.

### 2
- Title (≤50): Turn findings into Jira tasks
- Summary (≤220): One click creates a Jira task per critical or high package, with the reasons, links and the suggested replacement. Open tasks are detected, so clicking again creates no duplicates.
- Screenshot: `assets/screenshot-2-jira-task.png` · cropped: `assets/crop-2-jira-task-580x330.png`
- Caption (≤220): A task created by Sunset Radar: why the package is risky, where to read more, and what to migrate to. Labelled sunset-radar.

### 3
- Title (≤50): Rescan every week, ask Rovo or MCP
- Summary (≤220): Save a manifest and Sunset Radar rescans it weekly, optionally opening tasks for new findings. A Rovo agent and an MCP server expose the same checks to your agents.
- Screenshot: `assets/screenshot-3-python-weekly.png` · cropped: `assets/crop-3-python-weekly-580x330.png`
- Caption (≤220): Python too: an archived repository and packages with no release for over a decade, saved for a weekly rescan with automatic tasks.

## Additional screenshots (gallery)
- `assets/screenshot-5-no-duplicates.png`: "Clicking again: every risky package is already tracked, no duplicate tasks."
- `assets/screenshot-4-tools-mcp.png`: "The same four tools power the project page, the Rovo agent and the MCP server."

## Logo / banner
- Logo 144×144: `assets/logo-144.png` (also `logo-512.png` for the Forge developer console icon)
- Banner 1120×548: `assets/banner-1120x548.png`

## Video (optional)
YouTube link of the Devpost video once it is public. (`video/sunset-radar-preview.mp4` is a 1:29 preview rendered from the
app's UI replica; use it here only if you don't record the real one.)

## Category / compatibility / pricing
- Categories: Software development (primary); Artificial intelligence (secondary, for the Rovo agent / MCP tools), if the form allows two.
- Compatible with: Jira (cloud). Hosting: Cloud. Payment model: **Free**.
- License: open source, MIT. Source: https://github.com/ArvtekEarn/sunset-radar

## Links
- Documentation: https://arvtekearn.github.io/sunset-radar/
- Privacy policy: https://arvtekearn.github.io/sunset-radar/privacy.html
- Work item tracker / support: https://github.com/ArvtekEarn/sunset-radar/issues
- Source code: https://github.com/ArvtekEarn/sunset-radar

## Release
- Release summary (≤80): First release: npm and PyPI scans, Jira tasks, weekly rescan, Rovo and MCP
- Release notes (≤1000): Project page for Jira: scan package.json, requirements.txt and pyproject.toml (Poetry, PDM, uv). Risk levels from deps.dev and OpenSSF Scorecard with reasons and suggested successors. One Jira task per critical/high package, without duplicates. Weekly rescan of saved manifests with optional automatic tasks. Rovo agent and rovo:mcp server with four tools (check-package, scan-manifest, project-report, create-migration-issues).

## Partner profile (if the form asks; created from the developer space)
- Partner name (≤40): Arvtek
- Partner description (≤750): Arvtek builds small, focused developer tools: dependency health, editor extensions and automation for software teams. Our apps are open source and need no setup.
- Partner logo 144×144: `assets/logo-144.png` is fine until Arvtek has its own.
