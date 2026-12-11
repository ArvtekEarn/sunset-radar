# Your steps: Sunset Radar for Codegeist (deadline Tue 22 Dec, 21:00 CET)

**About 80 minutes in all** (was 3 h): 8 on the phone, then two laptop sessions. Do steps 1–3 by **Wed 16 Dec** so
earn has time to fix what breaks. 📱 = phone, 💻 = laptop (Windows or Mac).

**1. 📱 Devpost (3 min).** codegeist2026.devpost.com → *Join hackathon* → log in or sign up.
You should see: "You're registered" on the hackathon page.

**2. 📱 Atlassian token (5 min).** id.atlassian.com (log in or create the account) → then
id.atlassian.com/manage-profile/security/api-tokens → *Create API token with scopes* → name `forge`, expiry 1 year
→ app **Forge** → confirm scopes → *Create* → *Copy* → save it in your password manager. Never paste it in chat.
You should see: the token listed with an expiry date.

**3. 💻 Install and deploy (25 min, mostly waiting).**
- Install **Node.js 22 LTS** from nodejs.org (default options). Open a new terminal.
- Paste block A, then answer `forge login` with your email and the token from step 2:
  ```
  npm install -g @forge/cli@latest && forge login
  ```
- Paste block B (your GitHub account needs access to the ArvtekEarn org; earn sends the invite):
  ```
  git clone https://github.com/ArvtekEarn/sunset-radar.git && cd sunset-radar && npm install
  ```
- Paste block C. `forge site provision` gives you a free demo site with Jira **and Rovo** and sample projects
  (it may take a few minutes; leave it running):
  ```
  forge register "Sunset Radar" && forge site provision && forge deploy -e production && forge install --demo-site -e production --product jira
  ```
You should see: a "deployed" line for the production environment, then a success line for the installation, and
the demo site's URL (exact wording may differ). If any line ends in red, copy the whole terminal text to earn and stop here.

**4. 💻 Record (25 min).** Open the demo site URL → any Jira project → sidebar *Apps* → **Sunset Radar**.
Follow DEMO.md: one dry run (5 min), one take (3 min), upload to YouTube as **Public** (5 min + processing).
You should see: a scan table with 8 critical rows, and new Jira tasks labelled `sunset-radar`.
If something doesn't work in the dry run: in the terminal run `forge logs -e production`, send the text to earn, stop.

**5. 💻 Judges' link (3 min).** developer.console.atlassian.com → *Sunset Radar* → *Distribution* → *Edit* →
sharing **on** (fill the short form; for data questions: the app stores no personal data, only the manifests you
save and the scan results) → *Save* → copy the **installation link**.
You should see: a long installation link on the Distribution page.

**6. 💻 Submit on Devpost (15 min).** codegeist2026.devpost.com → *Enter a submission*. Paste: the YouTube link, the
installation link, the testing instructions (copy TESTING.md whole). Write the description fields **in your own words**
from the facts in SUBMISSION-FACTS.md. Category: **Apps for Software Teams**. Bonus: **Best app with Atlassian MCP**.
→ *Submit*. You should see: "Submitted" on your project page. Deadline Tue 22 Dec, 21:00 CET.
