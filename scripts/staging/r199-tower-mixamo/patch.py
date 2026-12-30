import json,re,sys
from pathlib import Path
P=Path(__file__).parent
s=(P.parent/'r198-tower/dist-stage/fulmine/torre/scene.js').read_text();d=json.loads((P/'atlas.json').read_text())

def replace_obj(s,n,fn):
 pattern=r'(const '+n+r'=)(\{.*?\})(;)'
 m=re.search(pattern,s); assert m,n
 data=json.loads(m.group(2));fn(data)
 return s[:m.start(2)]+json.dumps(data,separators=(',',':'),ensure_ascii=False)+s[m.end(2):]

def r80(x):x['reader']['route']={k:d[k] for k in ['count','w','h','cols','rows','duration','fps','turnN','walkN','endN','setupN','path','pathX','rootPixels']}
def r128(x):x['reader']['route']={**{k:d[k] for k in ['count','cols','rows','w','h','contact']},'x':0,'y':0,'canvasW':384,'canvasH':480}
s=replace_obj(s,'R80',r80);s=replace_obj(s,'R128',r128)
s=s.replace('{from:[56,83,32.8],to:[42,83,32.8]}','{from:[69.5,85,32.8],to:[48.18,85,32.8]}',1)
old="""const rootPixels=Math.max(0,Math.min(110,110*qx));
     const shift=rootPixels/480*32.8;
     node.style.setProperty('--feet-x','calc(56% - '+shift.toFixed(5)+'cqh)');
     node.style.setProperty('--feet-y','83%');
     node.style.setProperty('--person-h','32.8cqh');
     const panel=floors[i];
     const pct=panel.clientWidth?56-shift*panel.clientHeight/panel.clientWidth:56;
     node.dataset.r80FootX=pct.toFixed(3);
     node.dataset.r80FootY='83.000';node.dataset.r80Scale='32.800';
     node.dataset.r192RootPixels=rootPixels.toFixed(3);"""
new="""// R199: blocking position is registered to the stair base on the 2:3 room plate.
     // Root displacement is the scaled 0.857 m Mixamo start/stop capture;
     // sprites are indivisible illustrated full-body cels sampled from its projected poses.
     const rootPixels=Math.max(0,Math.min(208,208*qx));
     const shift=rootPixels/480*32.8,startX=69.5,groundY=85;
     node.style.setProperty('--feet-x','calc('+startX+'% - '+shift.toFixed(5)+'cqh)');
     node.style.setProperty('--feet-y',groundY+'%');
     node.style.setProperty('--person-h','32.8cqh');
     const panel=floors[i];
     const pct=panel.clientWidth?startX-shift*panel.clientHeight/panel.clientWidth:startX;
     node.dataset.r80FootX=pct.toFixed(3);
     node.dataset.r80FootY=groundY.toFixed(3);node.dataset.r80Scale='32.800';
     node.dataset.r199RootPixels=rootPixels.toFixed(3);"""
assert old in s;s=s.replace(old,new,1)
assert "mode==='route'?'r192-'" in s;s=s.replace("mode==='route'?'r192-'", "mode==='route'?'r199-'",1)
s=s.replace("dataset.r192Route='locked-left-step'","dataset.r199Route='mixamo-capture-pose-cels'",1)
# Capture confirmation for native diagnostics. Guard/activity art and all other floors stay unchanged.
needle="actor.dataset.r80Mode=mode;actor.dataset.r80Canvas='true';"
assert needle in s;s=s.replace(needle,"if(i===0&&mode==='route')actor.dataset.r199Mocap='mixamo-turn-start-stop';else delete actor.dataset.r199Mocap;\n   "+needle,1)
(P/'scene.js').write_text(s)
m=json.loads((P/'asset-map.orig.json').read_text());m['paths']['fulmine/torre/r199-reader-route.webp']='image/webp';(P/'asset-map.json').write_text(json.dumps(m,separators=(',',':'),ensure_ascii=False))
