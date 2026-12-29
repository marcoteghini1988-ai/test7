from pathlib import Path
import json,re
root=Path(__file__).parent
d=root/'dist-stage/fulmine/torre'
p=d/'scene.js';s=p.read_text()
q=json.loads((root/'atlas.json').read_text())
# Pixel-space support boot contacts measured from the unwarped cels. At the
# landing (cel 3), transfer the planted anchor from rear to leading boot.
step_offsets=[0,1,14,42,62,88,99,102,110]
offsets=[0,0,0]+step_offsets+[110,110,110,110]
assert len(offsets)==q['count']==16
path=[v/110 for v in offsets]
for name in ['R80','R128']:
    m=re.search(r' const '+name+r'=(\{[^\n]+\});',s)
    j=json.loads(m.group(1))
    if name=='R128':
        j['reader']['route']=q
    else:
        j['reader']['route']={k:q[k] for k in ('count','w','h','cols','rows')} | dict(duration=1.5,fps=10,turnN=3,walkN=9,endN=2,setupN=2,path=path,pathX=path,rootPixels=offsets)
    s=s[:m.start(1)]+json.dumps(j,separators=(',',':'))+s[m.end(1):]
s=s.replace('{from:[56,83,32.8],to:[42,70.8,28.2]}','{from:[56,83,32.8],to:[42,83,32.8]}')
s=s.replace("const lerp=(i)=>a[i]+(b[i]-a[i])*(i===0?qx:q);", """// The hand-painted step faces screen-left and stays on one floor row.
   // Source-space movement is derived from the planted boot, not a second
   // independent path. cqh keeps the foot lock on both phone aspect ratios.
   if(i===0){
     const rootPixels=Math.max(0,Math.min(110,110*qx));
     const shift=rootPixels/480*32.8;
     node.style.setProperty('--feet-x','calc(56% - '+shift.toFixed(5)+'cqh)');
     node.style.setProperty('--feet-y','83%');
     node.style.setProperty('--person-h','32.8cqh');
     const panel=floors[i];
     const pct=panel.clientWidth?56-shift*panel.clientHeight/panel.clientWidth:56;
     node.dataset.r80FootX=pct.toFixed(3);
     node.dataset.r80FootY='83.000';node.dataset.r80Scale='32.800';
     node.dataset.r192RootPixels=rootPixels.toFixed(3);
     return;
   }
   const lerp=(i)=>a[i]+(b[i]-a[i])*(i===0?qx:q);""")
s=s.replace("const im=await load((i===0?'r191-':'r189-')+key,check);", "const im=await load((i===0?(mode==='route'?'r192-':'r191-'):'r189-')+key,check);")
s=s.replace("const last=Math.min(m.count-1,k+1),a=m.path[k],b=m.path[last],x=m.pathX?.[k]??a,z=m.pathX?.[last]??b;positionActor(i,a+(b-a)*p,x+(z-x)*p);paintAt(i,'route',im,k);","""const last=Math.min(m.count-1,k+1),a=m.path[k],b=m.path[last],x=m.pathX?.[k]??a,z=m.pathX?.[last]??b;
     // Keep the pivot on the ground until a new full cel is drawn. Moving an
     // old pose between cels would make the planted leg visibly slide.
     if(i===0){positionActor(i,a,x);floors[i].querySelector('.tf-presenza').dataset.r192Route='locked-left-step';}
     else positionActor(i,a+(b-a)*p,x+(z-x)*p);
     paintAt(i,'route',im,k);""")
p.write_text(s)
mp=root/'dist-stage/asset-map.json';j=json.loads(mp.read_text());j['paths']['fulmine/torre/r192-reader-route.webp']='image/webp';j['paths']=dict(sorted(j['paths'].items()));mp.write_text(json.dumps(j,ensure_ascii=False,separators=(',',':')))
(root/'contact-plan.json').write_text(json.dumps({"stepOffsetsPx":step_offsets,"routeOffsetsPx":offsets,"rearBootContactX":[203,204,217,245],"leadBootContactX":[110,130,156,167,170,178],"fixedYPercent":83,"fixedHeightCqh":32.8},indent=2))
