#!/usr/bin/env python3
"""Stage-only R130. Keep the active Hangar technician working through a machine swap."""
from pathlib import Path
import os,sys
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
p=Path(sys.argv[1])/'assets/index-4C3M3Nce.js'
s=p.read_text()
a=s.index('function pYe({index:e,selected:t,phase:a,guideAllowed:guideAllowed})')
b=s.index('const uZ=',a)
old=s[a:b]
seg=old
if 'r130HangarPhase' in seg:
    sys.exit(0)
def patch(a,b):
    global seg
    assert seg.count(a)==1,(a,seg.count(a))
    seg=seg.replace(a,b,1)
patch('s=G.useRef(2),l=dYe[e];if(G.useEffect(', 's=G.useRef(2),l=dYe[e],r130HangarPhase=G.useRef(a);r130HangarPhase.current=a;if(G.useEffect(')
patch('if(A||document.hidden||!t||a!=="ready"||f.matches)', 'if(A||document.hidden||!t||f.matches)')
patch('y!==null&&(o.current+=Math.min(I-y,100)),y=I,T(),g=requestAnimationFrame(C)', 'if(y!==null){const delta=Math.min(I-y,100),prev=o.current,next=prev+delta,work=vf(f6,"work"),half=dZ(f6,s.current)/2,step=1e3/f6.fps,pos=(Math.floor(prev/step)+(e===1?half:0))%half;o.current=r130HangarPhase.current!=="ready"&&pos<work&&pos+Math.floor(next/step)-Math.floor(prev/step)>=work?next-work*step:next}y=I,T(),g=requestAnimationFrame(C)')
patch('v&&!document.hidden&&t&&a==="ready"&&!f.matches', 'v&&!document.hidden&&t&&!f.matches')
patch('},[e,t,a,l]),globalThis', '},[e,t,l]),globalThis')
assert 'guideAllowed&&a==="ready"' in seg
p.write_text(s[:a]+seg+s[b:])
print('R130 Hangar: live active technician clock; keep working at bench through transit, finish any already-started walk before waiting for a raised platform.')
