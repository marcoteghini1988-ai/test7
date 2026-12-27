#!/usr/bin/env python3
"""Replay R132 arena ground anchor and foreground Voltèra lamp, stage only."""
import os, sys
from pathlib import Path
assert os.environ.get("ECLISSI_STAGE_ONLY") == "1", "stage-only"
OLD="render.placement=()=>{const r=canvas.getBoundingClientRect();return{x:r.width*.5,y:r.height*.64,height:Math.min(r.height*.17,r.width*.30,165)}};"
NEW="// R132: measured center of each authored field, including the cover/crop\n // used by paint(). Ground anchors therefore track the same stone in both\n // the narrow phone and folded/tablet view, not a screen-space percentage.\n const fieldCenters=Object.freeze({\n  fulmine:[.501,.450,.083],luce:[.507,.659,.094],acqua:[.502,.560,.083],\n  ombra:[.501,.603,.089],metallo:[.501,.601,.088],ghiaccio:[.502,.565,.088],\n  vento:[.501,.597,.090],fuoco:[.500,.585,.090],terra:[.499,.581,.090],gravita:[.512,.625,.102]\n });\n render.placement=()=>{\n  const r=canvas.getBoundingClientRect(),slug=canvas.dataset.r85ArenaCity,mark=fieldCenters[slug];\n  if(phase!=='prima'||!mark)return{x:r.width*.5,y:r.height*.64,height:Math.min(r.height*.17,r.width*.30,165)};\n  const scale=Math.max(r.width/field.width,r.height/field.height),fw=field.width*scale,fh=field.height*scale;\n  const x=(r.width-fw)*.5+mark[0]*fw,y=(r.height-fh)*.55+mark[1]*fh;\n  const height=Math.min(fh*mark[2],r.width*.23,150);\n  canvas.dataset.r132FieldCenter=JSON.stringify({x,y,height,source:mark.slice(0,2)});\n  return{x,y,height};\n };"
LAMP="\n/* R132 — the foreground lamp already belongs to the original terrain plate.\n   Keep the exact original silhouette above the arena volume; the lamp's\n   stone support and perspective are unchanged in both building states. */\n#app[data-scena=citta] #strutture::after {\n position:absolute;inset:0;content:\"\";z-index:9999;pointer-events:none;\n background:url('./art/base-natura.webp') 0 0/100% 100% no-repeat;\n clip-path:polygon(12.45% 60.20%,13.15% 60.20%,13.40% 60.55%,14.25% 61.03%,14.35% 61.49%,14.02% 61.87%,14.02% 63.53%,14.20% 63.86%,14.30% 64.19%,14.08% 64.45%,14.08% 65.39%,14.65% 65.75%,14.65% 66.32%,11.03% 66.32%,11.03% 65.84%,11.47% 65.46%,11.47% 64.43%,11.15% 64.16%,11.26% 63.81%,11.50% 63.53%,11.50% 61.92%,11.18% 61.75%,11.18% 61.10%,11.78% 60.70%,12.18% 60.55%);\n}\n"
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging')
assert root.name in ('dist-stage','dist-staging','candidate'), root
p=root/"campagna/arene-elementali/arena-annulus-r18.mjs"
s=p.read_text()
if NEW not in s:
    assert s.count(OLD) == 1, 'arena placement anchor drift'
    p.write_text(s.replace(OLD,NEW))
p=root/"fulmine/paesaggio-finale.css"
s=p.read_text()
if 'R132 — the foreground lamp' not in s:
    assert 'the Arena ring just enough' in s, 'Voltèra layout anchor drift'
    p.write_text(s+LAMP)
print('R132 arena placement + foreground lamp ✓')
