#!/usr/bin/env python3
"""Content-hash the JS assets so GitHub Pages' CDN can never serve a stale copy.

Writes app.<hash>.js / site-data.<hash>.js, repoints index.html, removes the
previous hashed copies. Run before every commit.
"""
import hashlib, pathlib, re, sys

BASE = pathlib.Path("/opt/data/profiles/fred/cache/scratch/site-v2")
PAIRS = [("app.js", "app"), ("site-data.js", "site-data")]

idx_path = BASE / "index.html"
idx = idx_path.read_text(encoding="utf-8")

for src_name, stem in PAIRS:
    src = BASE / src_name
    if not src.exists():
        print("missing", src_name)
        continue
    data = src.read_bytes()
    h = hashlib.sha256(data).hexdigest()[:10]
    hashed = BASE / f"{stem}.{h}.js"
    hashed.write_bytes(data)
    # repoint any existing reference (plain or already-hashed)
    pat = re.compile(r'src="' + re.escape(stem) + r'(?:\.[0-9a-f]{10})?\.js"')
    if not pat.search(idx):
        print("!! no script tag for", stem)
        continue
    idx = pat.sub(f'src="{stem}.{h}.js"', idx)
    print(f"{src_name} -> {hashed.name}")
    # clean old hashed copies
    for old in BASE.glob(f"{stem}.*.js"):
        if old.name != hashed.name:
            old.unlink()
            print("  removed", old.name)

idx_path.write_text(idx, encoding="utf-8")
print("index.html repointed")
print(re.findall(r'src="[^"]+\.js"', idx))
