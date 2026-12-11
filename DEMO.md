# Demo video: one take, about 2:45 (limit: under 5 min)

**Rules check (codegeist2026.devpost.com/rules, read 11 Dec 2026).** The video must be under 5 minutes, public on
YouTube, show the project working, and must not use third-party trademarks or copyrighted music. **Nothing requires
a voice.** A silent screen recording with captions is allowed. Materials must be in English.

**Two ways to do it (pick one):**
- **A. Your own voice (recommended, ~20 min).** Record once and speak *in your own words* from the "say" cues
  below. Judges score "Presentation" at 20 %, and a voice carries the problem best. No editing.
- **B. Silent + captions (~25 min).** Record silently, holding each shot for its listed length (count it in your
  head). Then in YouTube Studio → *Subtitles* → *Add* → *Upload file* → "With timing" → `video/captions.srt`, and
  put "Turn on captions (CC)" at the top of the description. The captions are short labels (facts, not your
  prose). If your take runs longer or shorter, send earn the shot times and it will re-time the file.

**Ready-made preview (no recording needed for it):** `video/sunset-radar-preview.mp4`, 1:29, silent with burned-in
captions, rendered here from a replica of the app's UI fed with the app's real scan output. It is **not** a Jira
recording, and the Devpost tip says "Show your real app working in the Atlassian product you integrated with", so
record the real take below for Devpost. Use the preview for the Marketplace listing, or upload it only if the Jira
recording fails on the last day (it states on its end card that it is a preview).

**Setup before you press record (3 min).**
- Laptop, one browser window, full screen (F11), zoom 100 %, no other tabs, notifications off.
- Open your demo site's Jira, any project (the demo site has sample projects), sidebar → *Apps* → **Sunset Radar**.
- Record with the built-in recorder: Windows `Win + Alt + R` (Game Bar) or Mac `Cmd + Shift + 5` → *Record entire screen*.
- Do one dry run without recording first: the first scan fills the cache, so the take is fast.

## Shot list

| # | Time | Do exactly this | Say (your words) / caption |
|---|---|---|---|
| 1 | 0:00–0:20 | Sunset Radar page, empty. Don't click. | Scanners flag CVEs. Nobody flags packages that are deprecated or abandoned: no fix will ever come. |
| 2 | 0:20–0:35 | Click **npm sample**. Scroll the text box once. | A real-looking package.json, 16 dependencies. |
| 3 | 0:35–1:05 | Click **Scan**. Wait (2–5 s). Hover the first 3 rows. | 8 critical: deprecated by their own maintainers (request, node-sass, tslint…). The maintainer's message and a successor. |
| 4 | 1:05–1:30 | Click **Create Jira tasks for 8 critical/high**. Read the green message. Click it **again**. | One Jira task per package. Click again: "Already tracked", no duplicates. |
| 5 | 1:30–1:50 | Open one new task (click its key in the board/issue search, or the project's issue list). Scroll the description. | Each task: why, links, suggested successor, label `sunset-radar`. Go back to *Apps → Sunset Radar*. |
| 6 | 1:50–2:10 | Click **Python sample** → **Save and rescan weekly** → tick the checkbox. | Python too: nose, pycrypto, an archived Flask-Script. Saved: it rescans every week and can open tasks itself. |
| 7 | 2:10–2:40 | Top bar → **Rovo** chat → *Agents* → **Sunset Radar** → click the starter "Is the npm package request still maintained?" | The same checks as a Rovo agent. |
| 8 | 2:40–2:55 | Type: `Create Jira tasks for the critical dependencies in project KEY` (KEY = the project's key, e.g. the letters before the task numbers) → Rovo asks to confirm → **Confirm**. | It asks before it writes anything. The 4 tools are also an Atlassian MCP server (rovo:mcp). |
| 9 | 2:55–3:00 | Stop recording. | (Data: deps.dev and OpenSSF Scorecard, no API key.) |

If Rovo is slow or missing, skip shots 7–8 (the video is still complete at ~2:10). If a shot fails, stop and record
again from the start: the whole take is 3 minutes.

**Upload (5 min).** youtube.com → *Create* → *Upload video* → title `Sunset Radar: abandoned dependencies → Jira tasks
(Codegeist 2026)` → *Not made for kids* → visibility **Public** → copy the link for Devpost.
No music, no logos other than Atlassian's own product screens.
