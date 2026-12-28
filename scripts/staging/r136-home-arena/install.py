#!/usr/bin/env python3
"""R136: Home Arena forecourt, authored stone and blended curved edge.
Only the late staging asset is overwritten. Original R120 source remains.
Usage: ECLISSI_STAGE_ONLY=1 python3 scripts/staging/r136-home-arena/install.py .
"""
from pathlib import Path
import hashlib, os, sys, shutil
assert os.environ.get("ECLISSI_STAGE_ONLY") == "1", "Sandbox only"
root=Path(sys.argv[1] if len(sys.argv)>1 else ".")
src=Path(__file__).parent/"assets/helios-arena-r136.webp"
dest=root/"dist-staging/world2475/scripts/overhaul/helios-arena-r120.webp"
def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
expected_src="124fb2aa375dcab567103176deb634fa6f7a7a818233227161aa85238c1f310d"
expected_old="2ca894a5354e21736dfc7f9fd367b1bb56e5e46a623315075d3a9e0cdd98086b"
assert sha(src)==expected_src, "R136 raster differs"
assert dest.is_file(), f"Missing late-stage R120 target: {dest}"
old=sha(dest)
assert old in (expected_old,expected_src), f"Unexpected R120 target: {old}"
if old!=expected_src: shutil.copyfile(src,dest)
assert sha(dest)==expected_src
print("R136 Home: limestone forecourt, continuous gold edging, fixed terrain UV. No source/interior edit.")
