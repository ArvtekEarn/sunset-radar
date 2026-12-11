"""Render the silent captioned preview video from app.html (real scan data, replica UI). Usage: python3 video.py OUT.mp4"""
import sys, pathlib, subprocess, tempfile, shutil, base64
import imageio_ffmpeg
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).resolve().parent
out = pathlib.Path(sys.argv[1]).resolve()
logo = 'data:image/svg+xml;base64,' + base64.b64encode((here / 'logo.svg').read_bytes()).decode()
T = lambda h1, p: f'<img src="{logo}" width="120"><h1>{h1}</h1>' + ''.join(f'<p>{x}</p>' for x in p)
# (js, caption, seconds)
STEPS = [
 (f"title({T('Sunset Radar', ['Deprecated, archived and abandoned dependencies → Jira tasks', 'Forge app for Jira · Rovo agent · MCP tools'])!r})", '', 4),
 ("title(''); S.empty()", 'Vulnerability scanners flag CVEs. Nobody flags dependencies that are deprecated or abandoned.', 6),
 ("press('bNpm')", 'Sunset Radar is a project page in Jira. Paste a package.json, requirements.txt or pyproject.toml.', 4),
 ("nocursor(); S.npmText()", 'Here: a package.json with 16 dependencies.', 4),
 ("press('bScan')", 'Scan.', 1.5),
 ("nocursor(); S.busy()", 'It checks every package on deps.dev and OpenSSF Scorecard. No API key, no setup.', 2.5),
 ("S.npmScan(); toResults()", '8 critical: deprecated by their own maintainers.', 5),
 ("S.hl(0)", "Each row: the maintainer's message, the last release and a suggested successor.", 5),
 ("S.hl(-1); press('bCreate')", 'One click: one Jira task per critical or high package.', 3),
 ("nocursor(); S.created(); document.getElementById('main').scrollTop = 220", 'Tasks created, labelled sunset-radar.', 4),
 ("press('bCreate')", 'Click again…', 2),
 ("nocursor(); S.again(); document.getElementById('main').scrollTop = 220", '…already tracked: no duplicate tasks.', 5),
 ("S.issue()", 'Each task explains why, links the registry and suggests the replacement.', 6),
 ("S.empty(); press('bPy')", 'Python too.', 2),
 ("nocursor(); S.pyText(); press('bSave')", 'Save the manifest: Sunset Radar rescans it every week.', 3),
 ("nocursor(); S.pyScan(); toResults()", 'An archived repo (Flask-Script), packages with no release for 11–12 years (nose, pycrypto).', 6),
 ("press('cAuto')", 'Optional: the weekly rescan opens tasks for new findings by itself.', 3),
 ("nocursor(); S.pyAuto()", 'Optional: the weekly rescan opens tasks for new findings by itself.', 2),
 ("S.tools()", 'The same 4 tools power a Rovo agent and an Atlassian MCP server (rovo:mcp).', 6),
 ("S.tools()", 'Writing tasks is a CREATE action: the agent asks before it writes anything.', 5),
 (f"title({T('Sunset Radar', ['Data: deps.dev (Open Source Insights) + OpenSSF Scorecard', 'Open source: github.com/ArvtekEarn/sunset-radar', 'UI preview rendered from the app’s real scan engine and live data, outside Jira'])!r}); cap('')", '', 5),
]
tmp = pathlib.Path(tempfile.mkdtemp())
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1280, 'height': 720}, record_video_dir=str(tmp), record_video_size={'width': 1280, 'height': 720})
    pg = ctx.new_page(); pg.goto((here / 'app.html').as_uri()); pg.wait_for_timeout(300)
    total = 0
    for js, caption, sec in STEPS:
        pg.evaluate(js); pg.evaluate(f"cap({caption!r})"); pg.wait_for_timeout(int(sec * 1000)); total += sec
    ctx.close(); b.close()
webm = next(tmp.glob('*.webm'))
ff = imageio_ffmpeg.get_ffmpeg_exe()
# drop the first ~0.4 s (blank page load) and encode H.264 for YouTube/Marketplace
subprocess.run([ff, '-y', '-loglevel', 'error', '-ss', '0.4', '-i', str(webm), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', '-an', str(out)], check=True)
shutil.rmtree(tmp)
print('video', out, 'planned seconds', total)
