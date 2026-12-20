#!/usr/bin/env python3
"""Stage-only native Home guide patch."""
import os, shutil, sys
from pathlib import Path
assert os.environ.get("STAGE_NATIVE_UNLOCKS")=="1", "stage only"
root=Path(sys.argv[1])/"src"/"overhaul"
target=root/"ApprovedVillageHome.jsx"
text=target.read_text()
imp="import StageHomeGuide from './StageHomeGuide.jsx';\n"
anchor="  {panel&&panel!=='crypt'&&<div"
mount="  {!trial&&!kit&&!collaudo.active&&!citySuspended&&!outsideBattle&&<StageHomeGuide room={panel}/>}\n"
if imp not in text:
    assert text.count(anchor)==1, "native Home panel anchor"
    target.write_text(imp+text.replace(anchor,mount+anchor))
for filename in ("StageHomeGuide.jsx","StageHomeGuide.css"):
    shutil.copyfile(Path(__file__).with_name(filename),root/filename)

art_src=Path(__file__).with_name("residenti")
art_dest=root/"residenti"
art_dest.mkdir(exist_ok=True)
for room in ("album","arena","crypt","events","hangar","shop"):
    assert (art_src/(room+"-a.webp")).is_file(), "manca l'abitante di "+room
for asset in art_src.glob("*.webp"):
    shutil.copyfile(asset,art_dest/asset.name)
