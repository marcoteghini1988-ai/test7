from pathlib import Path
import json,re
root=Path(__file__).parent
d=root/'dist-stage/fulmine/torre'
p=d/'scene.js'
s=p.read_text()
q=json.loads((root/'atlas.json').read_text())
for name,new in [('R80',None),('R128',None)]:
    pattern=r' const '+name+r'=(\{[^\n]+\});'
    m=re.search(pattern,s)
    j=json.loads(m.group(1))
    if name=='R128':
        j['reader']=q
    else:
        def meta(mode,duration,**kw):
            return {k:q[mode][k] for k in ('count','w','h','cols','rows')} | {'duration':duration} | kw
        j['reader']={
          'guard':meta('guard',6.0,holds=[6000,0,0]),
          'route':meta('route',2.4,fps=6.25,turnN=3,walkN=9,endN=3,setupN=1,path=[0,0,0,0,.11,.24,.37,.50,.63,.74,.85,.96,1,1,1,1],pathX=[0,0,0,0,.11,.24,.37,.50,.63,.74,.85,.96,1,1,1,1]),
          'activity':meta('activity',4.2,holds=[1500,125,125,125,125,125,125,125,1825])
        }
    s=s[:m.start(1)]+json.dumps(j,separators=(',',':'))+s[m.end(1):]
s=s.replace("r190-reader-portrait","r191-reader-portrait").replace("'r190-'","'r191-'").replace("'/r190-'","'/r191-'")
# No flash to the old rejected 3D reader.
s=s.replace("if(fallback.src.includes('/r191-'))fallback.src=fallback.src.replace('/r191-','/r189-');else if", "if(fallback.src.includes('/r191-'))return;else if")
s=s.replace("im.__r190=i===0;im.__r189=true;", "im.__r191=i===0;im.__r189=i!==0;")
s=s.replace("actor.dataset.r128Quality='rigged-full-body-2x';","actor.dataset.r128Quality=im.__r191?'painted-full-body-2x':'rigged-full-body-2x';")
s=s.replace("actor.dataset.r189Quality='fixed-length-3d-skeleton-render';if(im.__r190){actor.dataset.r190Quality='professional-rig-mocap';", "actor.dataset.r189Quality=im.__r191?'painted-2d-cels':'fixed-length-3d-skeleton-render';if(im.__r191){actor.dataset.r191Quality='original-illustrated-full-cels';")
s=s.replace("im.__r131Book?'rigged-contact':'original'","im.__r131Book?(im.__r191?'painted-page-turn':'rigged-contact'):'original'")
s=s.replace("const k=reduced.matches?0:Math.min(m.count-1,Math.floor(elapsed/1000*24)%(m.count-1));", """let k=0;
       if(!reduced.matches){
         if(m.holds){let tick=elapsed%m.holds.reduce((a,b)=>a+b,0);for(let n=0;n<m.holds.length;n++){if(tick<m.holds[n]){k=n;break;}tick-=m.holds[n];}}
         else k=Math.min(m.count-1,Math.floor(elapsed/1000*24)%(m.count-1));
       }""")
s=s.replace("elapsed/1000*24),k=Math.floor(f),p=f-k;", "elapsed/1000*(m.fps||24)),k=Math.floor(f),p=f-k;")
# A single consistent guard pose; no manufactured breath or frame flipping.
s=s.replace("function settleGuard(i){","function settleGuard(i){\n   if(i===0)return;")
p.write_text(s)
mp=root/'dist-stage/asset-map.json'
j=json.loads(mp.read_text())
for f in d.glob('r191-reader-*.webp'):
    j['paths']['fulmine/torre/'+f.name]='image/webp'
j['paths']=dict(sorted(j['paths'].items()))
mp.write_text(json.dumps(j,ensure_ascii=False,separators=(',',':')))
print('map',len(j['paths']),len(j['shared']))
