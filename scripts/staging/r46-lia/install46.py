#!/usr/bin/env python3
"""Stage-only Lia: coherent Helios outfit, measured idle and native arrival clips."""
from pathlib import Path
import shutil, os, sys
assert os.getenv('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
base=Path(__file__).parent;assets=Path(sys.argv[1])/'src'/'overhaul'/'home-bar-r34'
for p in assets.glob('atlas-*.webp'):p.unlink()
for p in base.glob('atlas-*.webp'):shutil.copy2(p,assets/p.name)
assert len(list(assets.glob('atlas-*.webp')))==3
for name in ('motion.mjs','native-motion.json','portrait.webp','clerk-still.webp'):shutil.copy2(base/name,assets/name)
print('R46 Lia: Helios character, wearable inventory reader, original human motion and varied idle; native shop ledger unchanged')
