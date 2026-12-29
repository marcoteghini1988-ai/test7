from pathlib import Path
import json,re,shutil
root=Path(__file__).parent
d=root/'dist-stage/fulmine/torre'
p=d/'scene.js'; s=p.read_text()
# Config written by integration after independent artist deliverables are reviewed.
cfg=json.loads((root/'roles.json').read_text())
for name in ['R80','R128']:
    m=re.search(r' const '+name+r'=(\{[^\n]+\});',s)
    j=json.loads(m.group(1))
    for role,c in cfg.items():j[role]=c['m' if name=='R80' else 'q']
    s=s[:m.start(1)]+json.dumps(j,separators=(',',':'))+s[m.end(1):]
s=s.replace("const roles=['reader','tech','window','roof'];","const roles=['reader','tech','window','roof'];\n const R193_POS="+json.dumps({role:c['placement'] for role,c in cfg.items()},separators=(',',':'))+";")
s=s.replace("r188-tech-portrait","r193-tech-portrait").replace("r188-window-portrait","r193-window-portrait").replace("r188-roof-portrait","r193-roof-portrait")
s=s.replace("role==='reader'?'r191-':'r189-'","role==='reader'?'r191-':'r193-'")
s=s.replace("i===0?'r191-':'r189-'","i===0?'r191-':'r193-'")
s=s.replace("i===0?(mode==='route'?'r192-':'r191-'):'r189-'","i===0?(mode==='route'?'r192-':'r191-'):'r193-'")
s=s.replace("if(fallback.src.includes('/r191-'))return;else if(fallback.src.includes('/r189-'))fallback.src=fallback.src.replace('/r189-','/r188-')","if(fallback.src.includes('/r191-')||fallback.src.includes('/r193-'))return")
s=s.replace("im.__r191=i===0;im.__r189=i!==0;", "im.__r191=true;im.__r193=i!==0;")
s=s.replace("actor.dataset.r191Quality='original-illustrated-full-cels';const c=", "actor.dataset.r191Quality='original-illustrated-full-cels';if(im.__r193)actor.dataset.r193Quality='original-illustrated-full-cels';const c=")
s=s.replace("const lerp=(i)=>a[i]+(b[i]-a[i])*(i===0?qx:q);", """// R193: all three residents are 2D cels. Their scale and depth are fixed;
   // any relocation uses the declared signed source-pixel support offsets.
   const pose=R193_POS[roles[i]];
   if(pose){
     const root=(pose.stepPixels||0)*Math.max(0,Math.min(1,qx));
     const shift=root/480*pose.height;
     node.style.setProperty('--feet-x','calc('+pose.x+'% '+(shift<0?'-':'+')+' '+Math.abs(shift).toFixed(5)+'cqh)');
     node.style.setProperty('--feet-y',pose.y+'%');
     node.style.setProperty('--person-h',pose.height+'cqh');
     const panel=floors[i];
     const pct=panel.clientWidth?pose.x+shift*panel.clientHeight/panel.clientWidth:pose.x;
     node.dataset.r80FootX=pct.toFixed(3);
     node.dataset.r80FootY=pose.y.toFixed(3);node.dataset.r80Scale=pose.height.toFixed(3);
     node.dataset.r193RootPixels=root.toFixed(3);
     return;
   }
   const lerp=(i)=>a[i]+(b[i]-a[i])*(i===0?qx:q);""")
# New guard illustrations are intentionally stable before movement; they may
# have a tiny head turn, but moving starts from a known complete cel.
s=s.replace("if(i===0)return;\n   // The guard loop", "if(i===0||R193_POS[roles[i]])return;\n   // The guard loop")
s=s.replace("if(i===0){positionActor(i,a,x);floors[i].querySelector('.tf-presenza').dataset.r192Route='locked-left-step';}\n     else positionActor(i,a+(b-a)*p,x+(z-x)*p);", """if(i===0){positionActor(i,a,x);floors[i].querySelector('.tf-presenza').dataset.r192Route='locked-left-step';}
     else if(R193_POS[roles[i]]){positionActor(i,a,x);floors[i].querySelector('.tf-presenza').dataset.r193Route='cel-locked-step';}
     else positionActor(i,a+(b-a)*p,x+(z-x)*p);""")
# Retry a single failed decode to avoid a remote-loading transient leaving the
# actor motionless. A failed asset never falls back to rejected 3D.
s=s.replace("try{const im=await load((i===0?(mode==='route'?'r192-':'r191-'):'r193-')+key,check);", "try{const name=(i===0?(mode==='route'?'r192-':'r191-'):'r193-')+key;const im=await load(name,check,12000).catch(()=>load(name,check,12000));")
s=s.replace('Misura il condotto elettrico con tester e sonda','Controlla il condotto elettrico con il tester e regola il selettore').replace('Osserva il segnale poggiandosi al corrimano','Osserva il panorama e il segnale dalla finestra')
p.write_text(s)
css=d/'scene.css';t=css.read_text()
t+='\n/* R193: shadows projected under the selected complete 2D cel, never deformed. */\n.tf-room .tf-floor:not([data-piano="0"]) .tf-presenza{--r189-gutter:7.2917%;}\n.tf-room .tf-floor:not([data-piano="0"]) button.tf-presenza::before{left:var(--r190-shadow-x,50%);bottom:var(--r190-shadow-bottom,-1.6%);width:var(--r190-shadow-width,36%);height:5.5%;background:radial-gradient(ellipse,#15110ddd 0%,#15110d88 28%,#15110d44 52%,transparent 73%);}\n'
css.write_text(t)
mp=root/'dist-stage/asset-map.json';j=json.loads(mp.read_text())
for f in d.glob('r193-*.webp'):j['paths']['fulmine/torre/'+f.name]='image/webp'
j['paths']=dict(sorted(j['paths'].items()));mp.write_text(json.dumps(j,ensure_ascii=False,separators=(',',':')))
