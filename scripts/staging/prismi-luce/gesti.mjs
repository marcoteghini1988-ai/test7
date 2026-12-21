export const easyGestures=scene=>{
  function put(from,to){if(scene.split(from).length!==2)throw Error('Gesti Camera Luce: '+from.slice(0,95));scene=scene.replace(from,()=>to);}
  put('const {onClose,eco,onUpdate,preview=false,switchPreview}=params;', 'const {onClose,eco,onUpdate,preview=false,switchPreview,startIndex=0}=params;');
  put("makeButton('lp-preview',preview?'Esci dall’anteprima':'Anteprima ricompense')", "makeButton('lp-preview',preview?'Esci dall’allenamento':'Allenamento')");
  put("change.textContent=preview?'Esci dall’anteprima':'Anteprima ricompense';", "change.textContent=preview?'Esci dall’allenamento':'Allenamento';");
  put("change.onclick=()=>{if(el.dataset.lucePremio)return;el.dataset.lpSwitch='true';el.close();};el.append(change);}",
`change.onclick=()=>switchMode(!preview,active);el.append(change);
  if(!preview){const direct=makeButton('lp-direct','Prova la quarta sala');direct.textContent='Prova la quarta sala';
   direct.onclick=()=>switchMode(true,2);el.append(direct);}
 }
 function switchMode(mode,room){if(typeof switchPreview!=='function'||el.dataset.lucePremio)return;
  el.dataset.lpSwitch=mode?'training':'normal';el.dataset.lpRoom=String(room);el.close();}`);
  put("badge.textContent='Anteprima ricompense · nessun premio accreditato';","badge.textContent='Allenamento · nessun consumo o accredito';");
  put("const matching=p=>Math.hypot((p.x-g.socket[0])/1.16,p.y-g.socket[1])<.077;",
`const matching=p=>Math.hypot((p.x-g.socket[0])/1.18,p.y-g.socket[1])<.091;
  function paintGrab(e){const p=moveAt(e);position(piece,[p.x,p.y,g.piece[2]]);world.dataset.vicino=String(matching(p));}
  `);
  put("held.moved=true;world.dataset.drag='true';const p=moveAt(e);\n   position(piece,[p.x,p.y,g.piece[2]]);world.dataset.vicino=String(matching(p));","held.moved=true;world.dataset.drag='true';paintGrab(e);");
  put("announcing('Pacchetto non riscattabile: la Robot Attack leggendaria esclusiva è da integrare. Puoi provare l’apertura in anteprima.');return;",
`switchMode(true,2);return;`);
  put("if(el.dataset.lpSwitch==='true')switchPreview?.(!preview);else onClose?.();", "if(el.dataset.lpSwitch)switchPreview?.(el.dataset.lpSwitch==='training',Number(el.dataset.lpRoom));else onClose?.();");
  put("show(0);for(const n of fxNames)void download(n);","show(0);if(startIndex!==0)show(startIndex);for(const n of fxNames)void download(n);");
  put("   const labelText=seal?'Tira il sigillo a destra':'Tira il vassoio verso il basso';\n     hint.textContent=labelText;",
`   const labelText=seal?'Tira il sigillo a destra':'Tira il vassoio verso il basso';
     hint.textContent=labelText+'. Puoi anche toccarlo.';`);
  put("travel:seal?button.parentElement.offsetWidth*1.66:pack.getBoundingClientRect().height*.78","travel:seal?Math.min(83,Math.max(52,button.parentElement.offsetWidth*1.40)):Math.min(112,Math.max(64,pack.getBoundingClientRect().height*.48))");
  put("let drag=null,done=false;","let drag=null,done=false,noClickUntil=0;");
  put("      if(!cancel&&p>=(seal?.88:.64))complete();}","      if(!cancel&&p>=.66)complete();else if(cancel||Math.hypot(e.clientX-x,e.clientY-y)>10)noClickUntil=performance.now()+360;}");
  put("const p=drag.p;drag=null;delete pack.dataset.grab;","const {p,x,y}=drag;drag=null;delete pack.dataset.grab;");
  put("button.addEventListener('click',e=>{if(e.detail===0&&!drag)complete();});","button.addEventListener('click',e=>{if(!drag&&(e.detail===0||performance.now()>=noClickUntil))complete();});");
  const a=scene.indexOf(" canvas.addEventListener('pointerdown'");
  const b=scene.indexOf(" exit.addEventListener('click'",a);
  if(a<0||b<=a)throw Error('Camera Luce: sorgente gesti irriconoscibile.');
  scene=scene.slice(0,a)+`
 el.addEventListener('pointerdown',e=>{
  if(e.isPrimary)blocks=0;
  if(!e.isPrimary||e.button!==0||el.querySelector('.f1-unbox,.f1-inspect,.f1-fourth-warning')||
     e.target.closest('.f1-frammento,.lp-preview,.lp-direct,.f1-return'))return;
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false,rejected:false};
 },true);
 el.addEventListener('pointermove',e=>{
  if(!swipe||swipe.id!==e.pointerId||swipe.rejected)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  if(!swipe.horizontal){
   if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)*1.3){swipe.rejected=true;return;}
   if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.04)return;
   swipe.horizontal=true;el.dataset.lpSliding='';
   try{el.setPointerCapture(e.pointerId);}catch{}
  }
  const edge=(dx>0&&active===-1)||(dx<0&&active===2);
  canvas.style.setProperty('--lp-offset',(dx*(edge?.25:.84)).toFixed(1)+'px');
 },true);
 function endPan(e,cancel=false){
  if(!swipe||swipe.id!==e.pointerId)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  const horizontal=swipe.horizontal&&!swipe.rejected;
  swipe=null;delete el.dataset.lpSliding;canvas.style.removeProperty('--lp-offset');
  if(!cancel&&horizontal){
   blocks=performance.now()+420;
   const limit=Math.min(48,Math.max(25,el.clientWidth*.072));
   if(Math.abs(dx)>=limit&&Math.abs(dx)>Math.abs(dy)*.95)show(active+(dx<0?1:-1));
  }
 }
 el.addEventListener('pointerup',e=>endPan(e),true);
 el.addEventListener('pointercancel',e=>endPan(e,true),true);
 el.addEventListener('lostpointercapture',e=>{if(e.target===el)endPan(e,true);},true);
 el.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<blocks){e.preventDefault();e.stopImmediatePropagation();}},true);
`+scene.slice(b);
  return scene;
};
