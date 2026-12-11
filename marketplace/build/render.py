"""Render Marketplace assets (logo, banner, 3 highlight screenshots + crops, gallery shots) from app.html.
Usage: python3 render.py OUTDIR"""
import sys, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
here = pathlib.Path(__file__).resolve().parent
out = pathlib.Path(sys.argv[1]).resolve(); out.mkdir(parents=True, exist_ok=True)
url = (here / 'app.html').as_uri()
with sync_playwright() as p:
    b = p.chromium.launch()
    # logo 144 and a 512 version (Forge app icon / GitHub)
    for size in (144, 512):
        pg = b.new_page(viewport={'width': 144, 'height': 144}, device_scale_factor=size / 144)
        pg.goto((here / 'logo.svg').as_uri()); pg.screenshot(path=str(out / f'logo-{size}.png'), omit_background=True); pg.close()
    # banner 1120x548
    pg = b.new_page(viewport={'width': 560, 'height': 274}, device_scale_factor=2)
    import base64; logo = 'data:image/svg+xml;base64,' + base64.b64encode((here / 'logo.svg').read_bytes()).decode()
    pg.set_content(f'''<body style="margin:0;width:560px;height:274px;background:linear-gradient(135deg,#1B2A4A,#2B3F6B);font-family:'Liberation Sans',Arial;color:#fff;display:flex;align-items:center;gap:26px;padding:0 34px;box-sizing:border-box">
      <img src="{logo}" width="120" height="120"><div><div style="font-size:34px;font-weight:700">Sunset Radar</div>
      <div style="font-size:16px;margin-top:8px;color:#D6E4FF;line-height:22px">Deprecated, archived and abandoned<br>npm &amp; PyPI dependencies → Jira tasks</div>
      <div style="font-size:12px;margin-top:14px;color:#9FB5DD">by Arvtek · for Jira and Rovo</div></div></body>''')
    pg.wait_for_timeout(200); pg.screenshot(path=str(out / 'banner-1120x548.png')); pg.close()
    # screenshots at 1840x900 (css 1227x600 @1.5)
    pg = b.new_page(viewport={'width': 1227, 'height': 600}, device_scale_factor=1.5)
    pg.goto(url); pg.wait_for_timeout(300)
    shots = [
        ('1-scan-npm', "S.npmText(); S.npmScan()"),
        ('2-jira-task', "S.issue()"),
        ('3-python-weekly', "S.pyText(); S.pyScan(); S.pyAuto();"),
        ('4-tools-mcp', "S.tools()"),
        ('5-no-duplicates', "S.npmText(); S.npmScan(); S.again(); toResults(); document.getElementById('main').scrollTop -= 80"),
    ]
    for name, js in shots:
        pg.evaluate(js); pg.wait_for_timeout(150)
        # keep the table in view: shrink the manifest box on result pages
        if name[0] in "13": pg.evaluate("toResults()")
        pg.screenshot(path=str(out / f'screenshot-{name}.png'))
    b.close()
# crops 580x330 for the 3 highlights (region around the main content)
for name in ('1-scan-npm', '2-jira-task', '3-python-weekly'):
    im = Image.open(out / f'screenshot-{name}.png')
    x0, y0 = 348 + 30, 72 + 40   # skip sidebar/top bar (css 232/48 * 1.5)
    w = 1180; h = int(w * 330 / 580)
    im.crop((x0, y0, x0 + w, y0 + h)).resize((580, 330), Image.LANCZOS).save(out / f'crop-{name}-580x330.png')
print('ok', sorted(x.name for x in out.iterdir()))
