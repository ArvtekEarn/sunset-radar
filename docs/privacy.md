---
title: Sunset Radar — privacy policy
---
# Privacy policy — Sunset Radar for Jira

Last updated: 11 December 2026. Applies to the Sunset Radar Forge app published by Arvtek.

**Summary: Sunset Radar does not collect personal data. Everything it stores stays in Atlassian's Forge hosted storage
on your site. The only thing that leaves Atlassian is the list of package names and versions it looks up on deps.dev.**

## What the app stores
In Forge hosted storage (operated by Atlassian, inside your site's data partition):
- the manifest text you choose to save for a project, and its latest scan result;
- one per-project setting (whether the weekly rescan creates tasks automatically);
- a cache of public package information (deprecation flag, release dates, repository, Scorecard score), kept 24 hours.

It stores no names, email addresses, account IDs or other personal data. Jira tasks it creates are ordinary Jira
issues in your project, created as the user who clicked (or as the app for the weekly rescan).

## What leaves Atlassian
To check a dependency, the app sends its ecosystem (npm or PyPI), name and version to the public
[deps.dev API](https://deps.dev) run by Google (Open Source Insights). No Jira content, user identifiers or credentials
are sent. Google's handling of these requests is governed by [Google's privacy policy](https://policies.google.com/privacy).

## What we receive
Nothing. Arvtek runs no server for this app and has no access to your data, other than the usage metrics and logs
Atlassian's Forge platform shows to app developers.

## Retention and deletion
Data is kept while the app is installed. When you uninstall the app, Forge hosted storage retains it for 28 days and then
deletes it (Atlassian's Forge storage policy). To delete saved data earlier, uninstall the app.

## Changes and contact
Changes to this policy are published on this page and in the
[source repository](https://github.com/ArvtekEarn/sunset-radar). Questions:
[open an issue](https://github.com/ArvtekEarn/sunset-radar/issues).
