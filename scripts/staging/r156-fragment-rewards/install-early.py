#!/usr/bin/env python3
"""R156 Fulmine, Luce, Ombra: only the final fragment rooms receive two treasure chests."""
from pathlib import Path
import os,sys,hashlib
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for city,path,part,positions,relative in [
 ('fulmine','fulmine/decisioni/scene.js','gem',[[29,77,20],[81,77,18]],'../../campagna/r156-fragment-rewards.mjs'),
 ('luce','campagna/scelte-luce/scene.js','fragment',[[28,78,18],[72,78,18]],'../r156-fragment-rewards.mjs')]:
 p=root/path;s=p.read_text();tag='// R156 final fragment-room treasure; no change to the letter chests.'
 if tag not in s:
  a=f"return el._cellar={{layer,picture,travelPicture,stairs,{part},resizeBelow}};"
  b=f"""const result=el._cellar={{layer,picture,travelPicture,stairs,{part},resizeBelow,rewards:null}};
   {tag}
   void import(new URL('{relative}',base).href).then(m=>{{if(!closing&&el.isConnected){{result.rewards=m.mountFragmentRewards({{city:'{city}',dialog:el,host:view,positions:{positions},active:()=>mode==='underground'&&s.unlocked&&!layer.hidden&&!layer.inert}});result.rewards?.refresh();}}}}).catch(console.warn);
   return result;"""
  anchors=[
   (a,b),
   ("if(mode!=='underground'||fragmentCollected())return;","if(mode!=='underground'||fragmentCollected()||el._cellar?.rewards?.busy())return;"),
   ("title.querySelector('h2').textContent='Sotterraneo';mode='underground';c.stairs.focus({preventScroll:true});","title.querySelector('h2').textContent='Sotterraneo';mode='underground';c.rewards?.refresh();c.stairs.focus({preventScroll:true});"),
   ("if(mode!=='underground'||closing)return;\n   const c=cellar();mode='ascend';c.layer.inert=true;","if(mode!=='underground'||closing||el._cellar?.rewards?.busy())return;\n   const c=cellar();mode='ascend';c.layer.inert=true;c.rewards?.refresh();"),
   (("s={count:0,unlocked:false};chests.forEach" if city=='fulmine' else "s={count:0,unlocked:false};save();clearPanel()"),("s={count:0,unlocked:false};el._cellar?.rewards?.reset();chests.forEach" if city=='fulmine' else "s={count:0,unlocked:false};el._cellar?.rewards?.reset();save();clearPanel()"))
  ]
  for a,b in anchors:
   assert s.count(a)==1,('R156 anchor drift',path,a[:110],s.count(a));s=s.replace(a,b)
 p.write_text(s);print(path,sha(p))
p=root/'campagna/custode-ombra/custode.js';s=p.read_text();tag='// R156 final fragment-room treasure; local lift and three letter chests remain native.'
if tag not in s:
 anchors=[
 ("opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null;","opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null,fragmentRewards=null;"),
 ("d.append(view,header,footer,cue,panel);document.body.append(d);","d.append(view,header,footer,cue,panel);document.body.append(d);\n "+tag+"\n void import(new URL('../../r156-fragment-rewards.mjs',base).href).then(m=>{if(d.isConnected){fragmentRewards=m.mountFragmentRewards({city:'ombra',dialog:d,host:lowerScene,positions:[[28,86,20],[61,86,20]],active:()=>mode==='lower'&&s.unlocked&&!panelMode});fragmentRewards?.refresh();}}).catch(console.warn);"),
 ("if(panelMode)message('');else if(mode==='upper')","fragmentRewards?.refresh();\n  if(panelMode)message('');else if(mode==='upper')"),
 ("if(panelMode||!s.unlocked||mode==='moving'||target===mode)return;","if(panelMode||!s.unlocked||mode==='moving'||target===mode||fragmentRewards?.busy())return;"),
 ("if(mode!=='lower'||panelMode||isClaimed())return;","if(mode!=='lower'||panelMode||isClaimed()||fragmentRewards?.busy())return;"),
 ("if(mode!=='upper'||panelMode)return;clearTimeout(timer);","if(mode!=='upper'||panelMode||fragmentRewards?.busy())return;fragmentRewards?.dispose();clearTimeout(timer);")
 ]
 for a,b in anchors:
  assert s.count(a)==1,('R156 anchor drift',p,a[:110],s.count(a));s=s.replace(a,b)
p.write_text(s);print(p,sha(p))
