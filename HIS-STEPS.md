# Your steps: Sunset Radar for Codegeist (deadline Tue 22 Dec, 21:00 CET)

On your PC (Windows or Mac). About 3 hours in all; steps 1 to 4 by **Wed 16 Dec** leave time to fix bugs.

1. **Devpost.** Open codegeist2026.devpost.com → *Join hackathon* (your Devpost account).
2. **Atlassian account.** At id.atlassian.com, use your account or create one. Then id.atlassian.com/manage-profile/security/api-tokens →
   *Create API token* (keep it in your password manager; never paste it in chat).
3. **Tools.** Install Node.js 22 LTS (nodejs.org). Then in a terminal:
   `npm install -g @forge/cli` and `forge login` (your email + the token).
4. **Get the code.** `git clone https://github.com/ArvtekEarn/sunset-radar.git` (private; your GitHub account
   needs access to ArvtekEarn), then `cd sunset-radar` and `npm install`.
5. **Register and deploy.**
   - `forge register` (name: Sunset Radar; this writes the app id into manifest.yml)
   - `forge site provision` (a free *demo site* with Jira and **Rovo**; free developer sites often have no Rovo)
   - `forge deploy`
   - `forge install --demo-site` (or `forge install --site <your-site>.atlassian.net --product jira`)
6. **Try it** (30 min). Make a Jira project. Open *Apps → Sunset Radar* in the project sidebar → *Use a sample* →
   *Scan* → *Create Jira tasks*. Then open Rovo chat → Agents → *Sunset Radar* → "Is the npm package request still
   maintained?". Send earn what failed (a screenshot or the `forge logs` output).
7. **For the judges.** `forge deploy -e production`, then developer.console.atlassian.com → your app →
   *Distribution* → *Sharing* on → copy the installation link.
8. **Video** (under 5 min, YouTube, public): follow DEMO.md. Screen recording + your voice or captions.
9. **Submit** on Devpost before Tue 22 Dec 21:00 CET: the video link, the installation link, testing instructions
   (copy TESTING.md), a description in your own words (facts in SUBMISSION-FACTS.md), category = the best fit
   and bonus = **Best app with Atlassian MCP**.
