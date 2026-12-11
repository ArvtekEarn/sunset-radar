# Privacy & Security tab and review-form answers (Sunset Radar, free Forge app)

Facts checked against the code (`manifest.yml`, `src/`) on 11 Dec 2026. Questions are those listed on
developer.atlassian.com/platform/marketplace/security-privacy-tab (read 11 Dec 2026); the form may word them slightly
differently. **Lines marked ✋ need your own answer** (they are about you, not the app).

## What the app touches (the facts behind every answer)
- **Stores** (Forge hosted storage = Atlassian's, in the customer's site partition): the manifest text a user saves for a
  project (`manifest:<project>`), the last scan result (`scan:<project>`), a per-project setting (`settings:<project>`,
  auto-create on/off), and a 24 h cache of public package signals keyed by package name. **No user names, emails or
  account IDs are stored.**
- **Sends outside Atlassian**: package names and versions from the manifest to **api.deps.dev** (Google's Open Source
  Insights; OpenSSF Scorecard data comes through the same API). That is the only egress domain in `manifest.yml`.
  No Jira content, no user identifiers, no tokens are sent. No API key is used.
- **Jira access**: as the user (`asUser`) from the page and Rovo actions, as the app (`asApp`) in the weekly rescan.
- **Logs**: Forge platform logs (Atlassian) only; the app logs no manifest content or user data itself.
- **No remote backend** of ours, no database of ours, no shared secrets, no PATs, no passwords.

## Scope justification (asked at submission)
| Scope | Why |
|---|---|
| `read:jira-work` | Read the project's issue types (to create a Task) and search open tasks labelled `sunset-radar` (to avoid duplicates). |
| `write:jira-work` | Create one Jira task per critical/high dependency when the user clicks the button, confirms in Rovo, or enabled auto-create. |
| `storage:app` | Save the project's manifest, last scan and settings, and cache package signals for 24 h. |

## Remote hosts (asked at submission)
- `api.deps.dev` — sent: ecosystem + package name (+ version) for each dependency; why: read the package's
  deprecation flag, release history, source repository and OpenSSF Scorecard "Maintained" score. Read-only GET/POST lookups.

## Privacy & Security tab — suggested answers
| Question | Answer |
|---|---|
| Does your app store End-User Data outside of Atlassian products and services? | **No.** All storage is Forge hosted storage. |
| Does your app process End-User Data outside Atlassian / the browser? | **Yes (limited):** package names and versions from a manifest are sent to api.deps.dev to look up public package metadata. No personal data. (If the form treats package names as non-End-User Data, answer No; they are public identifiers. Yes is the cautious answer.) |
| Does your app log End-User Data? | **No** (only Forge's own platform logs). |
| Logs outside Atlassian? | **No.** |
| Remote REST APIs for integration with other tools? | **No** own REST API. (The app exposes tools through Atlassian's MCP server, `rovo:mcp`, hosted by Atlassian.) |
| Shares End-User Data with third parties (sub-processors)? | **Yes (limited):** Google LLC — deps.dev API (https://deps.dev) — purpose: public package metadata lookup (package names/versions only) — countries: ✋ Google does not publish a deps.dev data location; write "United States (Google LLC), not specified by the provider". |
| Shares logs with third parties? | **No.** |
| Data residency? | **"Yes. App stores End-User Data exclusively within Atlassian products and services which support data residency"** (Forge hosted storage supports data residency per Atlassian's storage docs). |
| Data after uninstall? | Kept by Forge hosted storage for 28 days after uninstall, then deleted by Atlassian (Forge storage docs, read 11 Dec 2026). The app keeps nothing elsewhere. |
| Custom retention period? | **No.** |
| Privacy enhancing technologies? | **No.** |
| GDPR data controller / processor? | ✋ You are an individual in the EU, so GDPR applies to you; the app stores no personal data. Suggested: controller **No**, processor **No**, with the note "the app processes no personal data". Your call. |
| CCPA business / service provider? | **No** (no personal information, no revenue). |
| DPA for customers? | **No.** |
| Transfers EEA residents' End-User Data outside the EEA? | Package names only, to Google's deps.dev (location not stated by Google). Suggested: **No personal data is transferred**. |
| Security contact email | ✋ Your vendor contact email (not posted here). |
| CAIQ Lite completed? | **No.** |
| Full disk encryption at rest outside Atlassian? | **Not applicable** (nothing stored outside Atlassian). |
| Accesses PATs, passwords or shared secrets? | **No.** |
| Compliance certifications? | **None.** |

## Note
The app is not eligible for the "Runs on Atlassian" badge because it calls an external API (api.deps.dev).
