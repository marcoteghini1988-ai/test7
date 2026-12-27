#!/usr/bin/env python3
"""Stage-only R128 Ennio visual overlay. No scene.js, HTML, paths, or game state changes."""
import argparse,hashlib,json,re,shutil
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('stage',type=Path);p.add_argument('assets',type=Path)
a=p.parse_args()
manifest=json.loads((a.assets/'report.json').read_text())
assert len(manifest)==71
seen=set()
base=a.stage/'fulmine'/'residenti'/'arte'
for row in manifest:
 rel=row['path']; assert re.fullmatch(r'cf(?:74|79|80)/ennio-[a-z0-9-]+\.webp',rel) and rel not in seen, rel
 seen.add(rel); src=a.assets/rel;dst=base/rel;data=src.read_bytes()
 assert hashlib.sha256(data).hexdigest()==row['sha256'],rel
 assert data[:4]==b'RIFF' and data[8:12]==b'WEBP',rel
 assert dst.exists(),f'Original atlas missing {dst}'
 assert row['frames']==row['painted']==row['head'],rel
 if dst.read_bytes()!=data:shutil.copyfile(src,dst)
assert sum(row['frames'] for row in manifest)==2363
print(f'R128 stage-only exact {len(seen)} Ennio atlases, 2363 original poses repainted')
