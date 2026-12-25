#!/usr/bin/env python3
"""Stage-only: horizontal finger direction agrees with the existing arena ArrowRight/Left navigation."""
import os,sys
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1', 'stage only'
assert len(sys.argv)==3, 'source|stage root'
mode,root=sys.argv[1],Path(sys.argv[2]).resolve()
if mode=='source':
    paths=[root/'src/overhaul/ArenaOrbit.jsx']
    # Preserve R18/R29/R31 painter, 430 ms swipe, and hit gating. Only the two input deltas change.
    source=paths[0].read_text()
    assert 'swipePosition(d.start,dx,d.span)' in source
    assert 'swipeTarget(d.start,dx,d.span' in source
elif mode=='stage':
    assert root.name in ('dist-stage','dist-staging'), 'stage only'
    paths=[root/p for p in (
        'fulmine/arena/scene.js',
        'campagna/arena-luce/room.js',
        'campagna/arene-elementali/room.js',
        'campagna/arene-elementali/acqua-room.js')]
    assert all('arenaPortalReady' in p.read_text() for p in paths), 'R18 regional integration required'
else:
    raise AssertionError('source|stage')
patch={}
for p in paths:
    text=p.read_text()
    anchors=('dx=d.x-e.clientX,dy=', 'dx=d.x-e.clientX;')
    for old in anchors:
        new=old.replace('d.x-e.clientX','e.clientX-d.x')
        a,b=text.count(old),text.count(new)
        assert (a,b) in ((1,0),(0,1)), (str(p),old,a,b)
        text=text.replace(old,new)
    patch[p]=text
for p,text in patch.items():
    p.write_text(text)
print('R35 arena swipe direction: '+mode+', '+str(len(paths))+' renderer/controller file(s), both drag/release deltas aligned with ArrowRight/Left.')
