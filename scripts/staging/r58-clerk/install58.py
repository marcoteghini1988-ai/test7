#!/usr/bin/env python3
"""R58, stage-only: one finite arrival then an immobile clerk in every shop."""
from pathlib import Path
import os,sys,shutil
assert os.getenv('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
root=Path(sys.argv[1])/'src'/'overhaul'; here=Path(__file__).parent
jsx=root/'HomeBarClerk.jsx'; clock=root/'home-bar-r34'/'motion.mjs'
source=jsx.read_text();logic=clock.read_text()
assert 'paintRegionalUniform' in source and 'regional?.panorama||foreground' in source,'R55 required'
assert 'entrySide={decks:1,packs:-1,singles:1,swap:-1}' in logic,'R51 sides required'
assert 'const atlasPaths=' in source and 'Come posso aiutarti?' in source
shutil.copy2(here/'HomeBarClerk.jsx',jsx);shutil.copy2(here/'motion.mjs',clock)
print('R58: elapsed wall-clock, finite arrival, coast to idle then suspend RAF; regional/Home, catalog and swipe unchanged.')
