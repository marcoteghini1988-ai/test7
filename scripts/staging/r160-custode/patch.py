from pathlib import Path
import sys
root=Path(sys.argv[1]); p=root/'campagna/custode-ombra/custode.js';s=p.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a));s=s.replace(a,b)
repl("fragmentRewards=null;","fragmentRewards=null,chestAnimating=false,visual=null;")
repl("b.append(art('baule-chiuso','oc-closed'),art('baule-aperto','oc-open'),mk('strong','oc-letter'));","b.append(mk('canvas','oc-rigid-art'),mk('strong','oc-letter'));")
repl("upperScene.append(lock,...chests);lowerScene.append(gem);world.append(lift);view.append(world);","""upperScene.append(lock,...chests);lowerScene.append(gem);world.append(lift);view.append(world);
 const chestArt=import(new URL('../chest-r160.mjs',base).href);
 const visuals=chestArt.then(async m=>{visual=await m.getChest();if(d.isConnected){for(const [i,b] of chests.entries()){b.style.setProperty('--oc-ratio',visual.W+'/'+visual.H);visual.render(b.querySelector('canvas'),s.count>=thresholds[i]?1:0);}d.dataset.r160ChestReady='true';update();}return m;});""")
repl("positions:[[28,86,20],[61,86,20]],active:","positions:[[23,83,24],[53,83,24]],drawers:[()=>chestArt.then(m=>m.getChest()),()=>chestArt.then(m=>m.getChest())],active:")
repl("can=!panelMode&&mode!=='moving';","can=!panelMode&&!chestAnimating&&mode!=='moving';")
repl("footer.hidden=!upstairs||s.count>=5||!!panelMode;","footer.hidden=!upstairs||s.count>=5||!!panelMode||chestAnimating;")
repl("window.EclissiRigidChests.attach(b,'ombra',b.querySelector('.oc-closed').src,b.querySelector('.oc-open').src,yes,b.querySelector('.oc-letter'));b.querySelector('.oc-letter').textContent=yes?s.code[i]:'';","if(!chestAnimating&&visual){visual.render(b.querySelector('canvas'),yes?1:0);b.querySelector('.oc-letter').textContent=yes?s.code[i]:'';}")
repl("btn('Simula un amico · metti una moneta',()=>{","btn('Simula un amico · metti una moneta',async()=>{")
repl("const i=thresholds.indexOf(s.count);\n    panelOpen", """const i=thresholds.indexOf(s.count);
    if(i>=0){chestAnimating=true;panelClose();message('Il baule si apre…');
     try{const m=await visuals;if(!d.isConnected)return;const b=chests[i];b.querySelector('.oc-letter').textContent='';visual.render(b.querySelector('canvas'),0);await m.playChest(b.querySelector('canvas'),reduce.matches);if(!d.isConnected)return;b.querySelector('.oc-letter').textContent=s.code[i];}finally{chestAnimating=false;}update();
    }
    panelOpen""")
repl("if(mode!=='upper'||panelMode||fragmentRewards?.busy())return;","if(mode!=='upper'||panelMode||chestAnimating||fragmentRewards?.busy())return;")
# avoid handling cancellation during a visible lid opening, no duplicate clicks.
repl("if(mode!=='upper'||panelMode||s.count>=5)return;","if(mode!=='upper'||panelMode||chestAnimating||s.count>=5)return;")
repl("if(panelMode||mode!=='upper')return;","if(panelMode||chestAnimating||mode!=='upper')return;")
repl("if(panelMode||mode!=='upper'||s.unlocked)return;","if(panelMode||chestAnimating||mode!=='upper'||s.unlocked)return;")
repl("if(panelMode||!s.unlocked||mode==='moving'||target===mode||fragmentRewards?.busy())return;","if(panelMode||chestAnimating||!s.unlocked||mode==='moving'||target===mode||fragmentRewards?.busy())return;")
p.write_text(s)
q=root/'campagna/custode-ombra/custode.css';q.write_text(q.read_text()+"""
/* R160 Custode: rigid authored 3D poses, anchored feet on the painted floor. */
.ombra-custode .oc-chest{height:auto;min-height:0;width:25%;aspect-ratio:var(--oc-ratio,1/1);top:83%;transform:translate(-50%,-100%);isolation:isolate;overflow:visible}
.ombra-custode .oc-chest[data-chest="0"]{left:18%;top:81%}
.ombra-custode .oc-chest[data-chest="1"]{left:50%;top:84%}
.ombra-custode .oc-chest[data-chest="2"]{left:82%;top:81%}
.ombra-custode .oc-chest::before,dialog.ombra-custode .r156-fragment-chest::before{content:"";position:absolute;z-index:-1;left:2%;right:2%;height:13%;bottom:0%;border-radius:50%;background:radial-gradient(ellipse,#0c080fe0 0%,#130d1c9f 40%,transparent 73%);filter:blur(1.2px);pointer-events:none}
.ombra-custode .oc-rigid-art{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
.ombra-custode .oc-letter{top:64%;font-size:clamp(.85rem,2.4vmin,1.3rem);pointer-events:none}
dialog.ombra-custode .r156-fragment-chest:active:not(:disabled) .r156-chest-art{transform:none;filter:brightness(1.04)}
.ombra-custode .oc-chest:active .oc-rigid-art{filter:brightness(1.04)}
""")
# Deployment loader receives only these three additional registrations; preserve
# concurrent map entries from the other city jobs.
import json
a=root/'asset-map.json'
if a.exists():
 m=json.loads(a.read_text())
 for k,v in [('campagna/custode-ombra/chest-r160.mjs','application/javascript; charset=utf-8'),('campagna/custode-ombra/arte/custode-chest-r160-0.webp','image/webp'),('campagna/custode-ombra/arte/custode-chest-r160-1.webp','image/webp')]:
  if k in m['paths']:assert m['paths'][k]==v,k
  m['paths'][k]=v
 a.write_text(json.dumps(m,separators=(',',':'),ensure_ascii=False))
