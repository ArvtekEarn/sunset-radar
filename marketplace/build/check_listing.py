"""Check LISTING.md fields against Atlassian's character limits. Usage: python3 check_listing.py LISTING.md"""
import re, sys
t = open(sys.argv[1]).read()
def sec(h):
    m = re.search(r'^## ' + re.escape(h) + r'.*?\n(.*?)(?=^## |\Z)', t, re.S | re.M); return m.group(1).strip()
checks = [('App name', sec('App name'), 60), ('Tagline', sec('Tagline'), 130), ('Summary', sec('Summary'), 250), ('More details', sec('More details'), 1000)]
for k, lim in (('Title', 50), ('Summary', 220), ('Caption', 220)):
    for i, v in enumerate(re.findall(r'^- ' + k + r' \(≤\d+\): (.*)$', t, re.M), 1): checks.append((f'Highlight {i} {k}', v, lim))
checks.append(('Release summary', re.search(r'Release summary \(≤80\): (.*)', t).group(1), 80))
checks.append(('Release notes', re.search(r'Release notes \(≤1000\): (.*)', t).group(1), 1000))
checks.append(('Partner description', re.search(r'Partner description \(≤750\): (.*)', t).group(1), 750))
bad = 0
for name, v, lim in checks:
    ok = len(v) <= lim; bad += not ok; print(f"{'OK ' if ok else 'TOO LONG'} {len(v):4}/{lim:<4} {name}")
for w in ('Atlassian', 'plugin', 'beta', 'add-on', ' app'):
    if w.lower() in sec('App name').lower(): print('NAME CONTAINS FORBIDDEN WORD', w); bad += 1
sys.exit(1 if bad else 0)
