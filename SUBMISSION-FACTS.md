# Facts for the Devpost form (he writes the text himself)

- Problem: vulnerability scanners flag CVEs; nothing in Jira flags packages that are deprecated, archived or
  abandoned, so teams find out when a build breaks or a CVE never gets a fix. Examples found by the live scan
  (11 Dec 2026): request (deprecated, last release Feb 2020), node-sass (deprecated May 2023), tslint (deprecated
  2020), nose (no release since June 2015).
- What it does: Jira project page (scan a manifest, risk table, one-click Jira tasks without duplicates,
  weekly rescan with optional auto-tasks); Rovo agent; 4 actions exposed as a rovo:mcp server.
- How it is built: Forge (nodejs22.x), UI Kit (@forge/react), Forge KVS storage, scheduled trigger, Jira REST v3
  as the user, deps.dev + OpenSSF Scorecard data, no API keys. 21 offline tests + live test.
- Main technology requirement: a Forge app integrating Jira (project page, issue creation) and Rovo (agent + MCP).
- Bonus prize: Best app with Atlassian MCP (rovo:mcp module with 4 tools).
- Built during the submission period (from 11 Dec 2026), with AI coding agents (say so if asked).
- What's next: read manifests straight from Bitbucket; Maven, Cargo, Go; Marketplace listing.
