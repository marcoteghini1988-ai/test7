#!/usr/bin/env python3
from pathlib import Path
import os,sys
if os.environ.get('ECLISSI_STAGE_ONLY')!='1':raise SystemExit('stage-only')
root=Path(sys.argv[1])
def patch(path,old,new):
 s=path.read_text()
 if s.count(old)!=1:raise RuntimeError(f'{path}: {s.count(old)} anchors')
 path.write_text(s.replace(old,new,1))
js=root/'r128-monitor/monitor-ada.js';css=root/'r128-monitor/monitor-ada.css'
patch(js,"let seen=false;try{seen=localStorage.getItem(key)==='1'}catch{}","let seen=false;try{seen=localStorage.getItem(key)==='1'}catch{}let arrivalPlayed=seen;")
patch(js,"function pose(){actor.dataset.pose=modal?'talk':seen?'watch':'talk'}","function pose(){actor.dataset.pose=modal?'talk':seen?'watch':'talk';actor.dataset.unread=String(!seen&&!modal)}")
patch(js,"const imageH=Math.max(30,Math.min(55,bh*.58)),h=Math.max(44,imageH),w=Math.max(36,imageH*.58);","const imageH=Math.max(58,Math.min(82,bh*.96)),h=imageH,w=Math.max(42,imageH*.62);")
patch(js,"actor.hidden=false;\n}","actor.hidden=false;\nif(!arrivalPlayed&&!seen){arrivalPlayed=true;actor.dataset.arriving='true';setTimeout(()=>{delete actor.dataset.arriving},1850)}\n}")
with css.open('a') as f:f.write('''
/* R129: first-unlock Ada must be clear on a phone without a marker or a plot outline.
   The silhouette is brighter until the conversation; her foot anchor, pose and persistence stay intact. */
.r128-monitor-ada[data-unread=true] img{
 filter:drop-shadow(0 1px 1px #20180be0) drop-shadow(0 0 1.4px #ffe9b2be) brightness(1.13);
}
.r128-monitor-ada[data-arriving=true][data-unread=true] img{
 animation:r129AdaReveal 1.8s ease-out both;
}
@keyframes r129AdaReveal{
 0%{opacity:.52;filter:drop-shadow(0 1px 1px #20180be0) drop-shadow(0 0 5px #ffe9b2ed) brightness(1.35)}
 28%{opacity:1;filter:drop-shadow(0 1px 1px #20180be0) drop-shadow(0 0 4px #ffe9b2de) brightness(1.3)}
 100%{opacity:1;filter:drop-shadow(0 1px 1px #20180be0) drop-shadow(0 0 1.4px #ffe9b2be) brightness(1.13)}
}
@media(prefers-reduced-motion:reduce){.r128-monitor-ada[data-arriving=true] img{animation:none!important}}
''')
print('R129: larger Ada silhouette, fixed feet, one-time warm reveal, no marker')
