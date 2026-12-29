from pathlib import Path
import re
r=Path('dist-stage/campagna')
paths=[r/'terra-interiors/locks.js',r/'suggelli-ombra/scene.js',r/'vento-interni/locks.js',r/'cassaforte-gravita/scene.js',r/'dischi-rame/scene.js',r/'ghiaccio-interni/locks/scene.js',r/'caveau-metallo/scene.js']
for p in paths:
 s=p.read_text()
 # A durable receipt indicates a prior one-time grant. Historical previews are never receipts.
 needle=" const remember=(i,r)=>{receipts[i]=r;localStorage.setItem(RK,JSON.stringify(receipts));};"
 assert needle in s,p
 s=s.replace(needle,""" const settled=i=>receipts[i]?.ok===true&&!receipts[i].preview&&!/anteprima|preview|nessun accredito/i.test(String(receipts[i].note||''))&&!receipts[i].cards?.some(c=>!c.id||c.reserved);
 const remember=(i,r)=>{receipts[i]=r;localStorage.setItem(RK,JSON.stringify(receipts));};
 for(let i=0;i<4;i++){if(settled(i))st[i]=3;}
""")
 s=s.replace('s.cart.disabled=busy||st[i]<2','s.cart.disabled=busy||st[i]<2||settled(i)')
 s=s.replace('s.foil.hidden=i!==1||st[i]<3','s.foil.hidden=i!==1||st[i]<3||settled(i)').replace('s.foil.disabled=busy;','s.foil.disabled=busy||settled(i);')
 s=s.replace("s.cart.setAttribute('aria-label',st[i]>=3?'Rivedi ricompensa':'Apri il baule');","s.cart.setAttribute('aria-label',settled(i)?'Baule vuoto':st[i]>=3?'Completa la consegna':'Apri il baule');s.el.dataset.r196Settled=String(settled(i));")
 s=s.replace("say(busy?", "say(settled(index)?'Baule vuoto. Premio ricevuto.':busy?",1) if "say(busy?" in s else s
 # Terra and Vento refresh have special expression start
 if "say(settled(index)" not in s:
  s=s.replace("say(st[index]===0?","say(settled(index)?'Baule vuoto. Premio ricevuto.':st[index]===0?",1).replace("say(busy&&st[index]===2?","say(settled(index)?'Baule vuoto. Premio ricevuto.':busy&&st[index]===2?",1)
 s=s.replace('Tocca il baule per rivedere il premio.','Tocca il baule per completare la consegna.')
 # Explicit manual finish uses shared FX and guarantees no duplicated capture-handler flight.
 needle=" function nativeDone(cls,txt,fn){const ctl=b('jade-key '+cls,txt,txt);ctl.onclick=fn;return ctl;}"
 assert needle in s,p
 s=s.replace(needle,needle+"""
 function finishButton(display){
   const done=nativeDone('f1-done','Fatto',()=>{window.EclissiRewardFx?.finishReceipt?.(display,hide)??hide();});
   done.dataset.r80Manual='true';return done;
 }
""")
 s,n=re.subn(r"footer\.append\(nativeDone\('f1-replay','Rivedi premi',.*?nativeDone\('f1-done','Fatto',hide\)\);","footer.append(finishButton(display));",s,count=2);assert n==2,(p,n)
 s=s.replace("if(mode||busy||st[1]<2)return;","if(mode||busy||st[1]<2||settled(1))return;")
 s=s.replace("let r;try{r=receipts[1]?{...receipts[1],already:true}:await reward(1);}","let r;try{r=await reward(1);}")
 s=s.replace("remember(1,r);st[1]=3;save();refresh();nativeCards(r);","remember(1,r);st[1]=3;save();refresh();if(r.already){hide();return;}nativeCards(r);")
 s=s.replace("if(busy||mode||i!==index||st[i]<2)return;","if(busy||mode||i!==index||st[i]<2||settled(i))return;")
 s=s.replace("if(receipts[i]){receipt({...receipts[i],already:true},i);return}","")
 s=s.replace("refresh();remember(i,r);onUpdate?.();receipt(r,i);","remember(i,r);refresh();onUpdate?.();if(!r.already)receipt(r,i);")
 assert 'Rivedi premi' not in s and 'Rivedi ricompensa' not in s,p
 p.write_text(s)
# Acqua uses slightly different phases; retain actual one-time persisted wallet claim.
p=r/'conchiglia/conchiglia.js';s=p.read_text()
needle=" function remember(i,result){receipts[i]=result;try{localStorage.setItem(RECEIPT_KEY,JSON.stringify(receipts));}catch{}}"
s=s.replace(needle,""" const settled=i=>receipts[i]?.ok===true&&!receipts[i].preview&&!/anteprima|preview|nessun accredito/i.test(String(receipts[i].note||''))&&!receipts[i].cards?.some(c=>!c.id||c.reserved);
"""+needle)
s=s.replace("st[1]=boat?boatProgress():0;if(boat&&st[1]>0)write(st,true);","st[1]=boat?boatProgress():0;for(let i=0;i<4;i++)if(settled(i)&&(i!==1||boat))st[i]=3;if(boat&&st[1]>0)write(st,true);")
s=s.replace("s.shore.disabled=busy||phase===0||(i===1&&phase>=2);","s.shore.disabled=busy||phase===0||settled(i)||(i===1&&phase>=2);")
s=s.replace("s.shore.setAttribute('aria-label',phase>=2?'Rivedi ricompensa':'Apri il baule');","s.shore.setAttribute('aria-label',settled(i)?'Baule vuoto':phase>=2?'Completa la consegna':'Apri il baule');s.el.dataset.r196Settled=String(settled(i));")
s=s.replace("s.foil.hidden=i!==1||phase<2||","s.foil.hidden=i!==1||phase<2||settled(i)||").replace("s.foil.disabled=i!==1||phase<2||busy;","s.foil.disabled=i!==1||phase<2||busy||settled(i);")
s=s.replace("say(s===0?","say(settled(index)?'Baule vuoto. Premio ricevuto.':s===0?",1).replace("s===3?'Tocca il premio per rivederlo.'","s===3?'Tocca il baule per completare la consegna.'")
needle=" function nativeDone(cls,txt,fn){const ctl=b('jade-key '+cls,txt,txt);ctl.onclick=fn;return ctl;}"
s=s.replace(needle,needle+"""
 function finishButton(display){
   const done=nativeDone('f1-done','Fatto',()=>{window.EclissiRewardFx?.finishReceipt?.(display,hide)??hide();});
   done.dataset.r80Manual='true';return done;
 }
""")
s,n=re.subn(r"footer\.append\(nativeDone\('f1-replay','Rivedi premi',.*?nativeDone\('f1-done','Fatto',hide\)\);","footer.append(finishButton(display));",s,count=2);assert n==2
s=s.replace("if(mode||busy||st[1]<2)return;","if(mode||busy||st[1]<2||settled(1))return;")
s=s.replace("let r;try{r=receipts[1]?{...receipts[1],already:true}:await reward(1);}","let r;try{r=await reward(1);}")
s=s.replace("remember(1,r);st[1]=3;write(st,boat);refresh();nativeCards(r);","remember(1,r);st[1]=3;write(st,boat);refresh();if(r.already){hide();return;}nativeCards(r);")
s=s.replace("if(st[i]>=2){if(i===1)openPack();else if(receipts[i])receipt({...receipts[i],already:true},i);else if(st[i]===3)void revisit(i);else void claim(i);return;}","if(settled(i))return;if(st[i]>=2){if(i===1)openPack();else void claim(i);return;}")
a=s.index(' async function revisit(i){');b=s.index(' async function claim(i){',a);s=s[:a]+s[b:]
s=s.replace("if(busy||st[i]!==2)return;","if(busy||st[i]<2||settled(i)||i===1)return;")
s=s.replace("onUpdate?.();refresh();receipt(r,i);","onUpdate?.();refresh();if(!r.already)receipt(r,i);")
assert 'Rivedi premi' not in s and 'Rivedi ricompensa' not in s
p.write_text(s)
# Luce: actual ledger is the authoritative closed prize, no receipt replay retained.
p=r/'prismi/scene.js';s=p.read_text()
a=s.index('  function playReceiptAgain(r){');b=s.index('  function receiptResources(r){',a)
s=s[:a]+"""  function footer(r){
   const f=create('div','f1-prize-footer'),done=makeButton('jade-key f1-done','Fatto');done.textContent='Fatto';done.dataset.r80Manual='true';
   const close=()=>{hideInspect();display?.remove();display=null;world.dataset.r196Settled='true';announcing('Premio ricevuto.');};
   done.addEventListener('click',()=>{if(display)window.EclissiRewardFx?.finishReceipt?.(display,close)??close();});
   f.append(done);return f;
  }
"""+s[b:]
s=s.replace("   showReceipt(result);\n   if(active===spec.index){","   if(result.already){world.dataset.r196Settled='true';settleAfterFlight();announcing('Premio già ricevuto.');return;}\n   showReceipt(result);\n   if(active===spec.index){")
s=s.replace("if(rewardClaimed(spec)&&wallet.lockOpen(spec.id)){set('aperto');revealStarted=true;piece.hidden=true;seat.disabled=true;}","if(rewardClaimed(spec)&&wallet.lockOpen(spec.id)){set('aperto');revealStarted=true;piece.hidden=true;seat.disabled=true;world.dataset.r196Settled='true';}")
assert 'Rivedi premi' not in s and 'Rivedi ricompensa' not in s
p.write_text(s)
