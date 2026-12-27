#!/usr/bin/env python3
"""Verify and install original R134 pack artwork to a stage build only."""
import os,sys,pathlib,hashlib,json,shutil
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1', 'stage-only'
root=pathlib.Path(sys.argv[1]).resolve(); assert root.name in ('dist-stage','dist-staging')
here=pathlib.Path(__file__).resolve().parent
items=json.loads((here/'manifest.json').read_text())['assets']
assert len(items)==30
dest=root/'r134-pack-art';dest.mkdir(parents=True,exist_ok=True)
for item in items:
    name=item['file'];assert name.endswith('.webp') and '/' not in name
    src=here/'assets'/name; data=src.read_bytes()
    assert hashlib.sha256(data).hexdigest()==item['sha256'],name
    (dest/name).write_bytes(data)
print('R134 installed 30 original raster pack assets; no catalog edits.')
