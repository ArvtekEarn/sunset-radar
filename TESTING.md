# Testing instructions (for the judges)

1. Install with the installation link into a Jira Cloud site. No configuration and no API key: the app only
   calls the public deps.dev API.
2. Open any Jira project → sidebar → **Apps → Sunset Radar**.
3. Click **npm sample**, then **Scan**. Expected: 8 critical (`request`, `node-sass`, `tslint`, `babel-eslint`… deprecated
   by their maintainers), with the maintainers' own messages and a suggested successor; `express` ok.
   **Python sample** does the same for a requirements.txt (`flask-script` archived, `nose` and `pycrypto` abandoned).
4. Click **Create Jira tasks for N critical/high**. Expected: one Task per package, labelled `sunset-radar`.
   Click it again: nothing is duplicated (it says "Already tracked").
5. Paste your own `package.json`, `requirements.txt` or `pyproject.toml` (up to 250 dependencies; npm/pnpm/yarn
   workspaces, pip-compile output, Poetry, PDM and uv are understood) and **Scan**. A very large manifest is checked
   in a few rounds automatically (Forge time limits); if a warning says some are not checked yet, click **Scan** again.
   **Save and rescan weekly** keeps it on a weekly schedule (a daily trigger rescans manifests older than 7 days); the checkbox lets the weekly run open tasks for new findings.
6. Rovo (if your site has Rovo): Chat → Agents → **Sunset Radar**. Try "Is the PyPI package nose still maintained?",
   or paste a requirements.txt, or "Show the dependency report for project KEY", or "Create tasks for the critical ones".
7. MCP: the same four tools are exposed through the app's `rovo:mcp` server (Rovo Studio custom agents and
   MCP-compatible clients).
