#!/usr/bin/env python3
"""R156 fragment-zone chests; Metallo, Ghiaccio, Vento, stage only.
Preserves the original sharing, coded padlock, transport and special-fragment flow.
Requires shared R156 fragment rewards module and parent wallet bridge."""
from pathlib import Path
import os,sys,json,hashlib
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
rules=[
 ('metallo','campagna/cantiere-metallo/cantiere.js','../../',[[33,75,18],[67,75,18]],'ffb6ae9646dbcedede533fef5e66ab2985f51dfcc76452c741e1ee6174110203'),
 ('ghiaccio','campagna/ghiaccio-interni/salvage/scene.js','../../../',[[26,77,19],[74,77,19]],'8b4abeb44ee7bd351280e1ac707200f10c167439f2f0b9ffd6bf33a52f865086'),
 ('vento','campagna/vento-interni/salvage.js','../../',[[29,73,18],[71,73,18]],'e8ca30b6abe5b893f45945df1fa0259c8ab76c80369a7f814450f9859d3bb241')
]
prepared=[]
for city,rel,depth,pos,expected in rules:
 p=root/rel;s=p.read_text()
 if 'mountFragmentRewards({city:'+repr(city) in s:
  assert hashlib.sha256(s.encode()).hexdigest()==expected,(city,'incorrect existing R156')
  continue
 def one(a,b):
  global s
  assert s.count(a)==1,(city,a,s.count(a))
  s=s.replace(a,b)
 one("opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null;","opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null,fragmentRewards=null;")
 init="""document.body.append(d);
 // R156 — cache rewards only at destination, independent of the three letters.
 void import(new URL('%sr156-fragment-rewards.mjs',base).href).then(m=>{
   if(!d.isConnected)return;
   fragmentRewards=m.mountFragmentRewards({city:'%s',dialog:d,host:lowerScene,positions:%s,active:()=>mode==='lower'&&s.unlocked&&!panelMode&&!d.dataset.boarding});
   fragmentRewards.refresh();
 }).catch(e=>console.warn('R156 %s reward scene not ready',e));"""%(depth,city,json.dumps(pos,separators=(',',':')),city)
 one("document.body.append(d);",init)
 a="if(panelMode)message('');else if(mode==='upper')"
 one(a,"fragmentRewards?.refresh();\n  "+a)
 one("function takeGem(){if(mode!=='lower'||panelMode||isClaimed())return;","function takeGem(){if(mode!=='lower'||panelMode||fragmentRewards?.busy()||isClaimed())return;")
 aa={"metallo":"if(panelMode||!s.unlocked||mode==='moving'||target===mode)return;","ghiaccio":"if(panelMode||!s.unlocked||mode==='moving'||target===mode||d.dataset.boarding)return;","vento":"if(mode==='moving'||panelMode||d.dataset.boarding||!s.unlocked||mode===target)return;"}[city]
 one(aa,aa.replace("if(","if(fragmentRewards?.busy()||",1))
 one("hudResize?.disconnect();","hudResize?.disconnect();fragmentRewards?.dispose();")
 one("':'Raccogli il frammento nascosto.');","':'Raccogli il frammento e apri i due forzieri.');")
 if city in ('ghiaccio','vento'):
  one("d.dataset.boarding='true';","d.dataset.boarding='true';fragmentRewards?.refresh();")
 digest=hashlib.sha256(s.encode()).hexdigest()
 assert digest==expected,(city,'candidate differs',digest,expected)
 prepared.append((p,s,digest))
for p,s,digest in prepared:
 p.write_text(s)
 print(p,digest)
