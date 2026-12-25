#!/usr/bin/env python3
"""Stage-only new character, new poses, no idle arm gestures."""
from pathlib import Path
import shutil, os, sys
assert os.getenv('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
base=Path(__file__).parent;root=Path(sys.argv[1])/'src'/'overhaul';assets=root/'home-bar-r34'
for p in assets.glob('atlas-*.webp'):p.unlink()
for p in base.glob('atlas-*.webp'):shutil.copy2(p,assets/p.name)
assert len(list(assets.glob('atlas-*.webp')))==4
for n in ('motion.mjs','native-motion.json','portrait.webp','clerk-still.webp'):shutil.copy2(base/n,assets/n)
for n in ('HomeBarClerk.jsx','HomeBarClerk.css'):shutil.copy2(base/n,root/n)
print('R48 civilian shop clerk: original approved art, newly drawn walk and turn poses, greeting then absolute stillness; all purchases unchanged')
