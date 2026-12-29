#!/usr/bin/env python3
"""R179 additive boss art lookup refinement. No positioning, stats, mechanics, or cards."""
from pathlib import Path
import sys
base=Path(sys.argv[1])
def change(path, old, new):
 p=base/path;s=p.read_text();assert s.count(old)==1,(str(path),old,s.count(old));p.write_text(s.replace(old,new,1))
# Prepend only to the native art URL lookup expression, preserving boss2 and every existing mapping.
p='campagna/arene-elementali/profili.js'
change(p,"const bossArt=p.boss==null?null:new URL(","const bossArt=p.boss==null?null:new URL(p.boss===3?'bosses-r153/boss-3-standing-idle-r179.webp':p.boss===7?'bosses-r153/boss-7-standing-idle-r179.webp':")
change(p,"portrait:p.boss==null?null:new URL(","portrait:p.boss==null?null:new URL(p.boss===3?'bosses-r153/boss-3-portrait-hd-r179.webp':p.boss===7?'bosses-r153/boss-7-portrait-hd-r179.webp':p.boss===6?'bosses-r153/boss-6-portrait-hd-r179.webp':")
p='campagna/arene-elementali/acqua-profili.js'
change(p,"bossArt:p.boss==null?null:new URL(","bossArt:p.boss==null?null:new URL(p.boss===3?'bosses-r153/boss-3-standing-idle-r179.webp':p.boss===7?'bosses-r153/boss-7-standing-idle-r179.webp':")
change(p,"portrait:p.boss==null?null:new URL(","portrait:p.boss==null?null:new URL(p.boss===3?'bosses-r153/boss-3-portrait-hd-r179.webp':p.boss===7?'bosses-r153/boss-7-portrait-hd-r179.webp':p.boss===6?'bosses-r153/boss-6-portrait-hd-r179.webp':")
for p in ['campagna/arena-luce/encounter3d.js','campagna/arene-elementali/encounter-cpu-r3.mjs']:
 change(p,'6-standing-idle-r161|','3-standing-idle-r179|7-standing-idle-r179|6-standing-idle-r161|')
