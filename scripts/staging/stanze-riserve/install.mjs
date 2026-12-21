import {readFile, writeFile} from 'node:fs/promises';
import {resolve, join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Stanze delle riserve: solo nel collaudo.');
const root=resolve(process.argv[2]||'dist-staging');
const once=(s,a,b)=>{
 if(s.split(a).length!==2)throw Error('Stanze riserve: aggancio non univoco '+a.slice(0,125));
 return s.replace(a,()=>b);
};
export function patch(source,light){
 let s=source.replace("'Quarta sala · Pacchetto speciale'","'Sala del pacchetto speciale'");
 s=once(s,'for(const room of chamberSpecs)for(const name', "for(const room of chamberSpecs.filter(s=>s.id!=='destra'))for(const name");
 s=once(s,' if(session?.isConnected)return false;',` if(session?.isConnected)return false;
 // The stable indices/IDs still address their original economy, reward and art.
 // Layout is independent: reserves are the far-right room. Its index is present
 // in navigation, but the transition is blocked until the true restoration.
 const sequence=[-1,0,2,1];
 const reservesOpen=()=>${light?'params.centralOnline':'centralOnline'}?.()===true;
 const visibleSpecs=sequence.map(id=>chamberSpecs.find(s=>s.index===id));
 const layoutIndex=id=>sequence.indexOf(id);
`);
 if(light){
  s=once(s,"const steps=chamberSpecs.map((s,i)=>","const steps=visibleSpecs.map((s,i)=>");
  s=s.replaceAll('Prova la quarta sala','Prova il pacchetto speciale');
 }
 s=once(s,"world.style.setProperty('--position',spec.index)","world.style.setProperty('--position',layoutIndex(spec.index)-1)");
 const start=s.indexOf(' const rooms=chamberSpecs.map(roomView);'),end=s.indexOf(' for(const {n,b} of arrows)b.addEventListener',start);
 if(start<0||end<=start)throw Error('Stanze riserve: sequenza di navigazione mancante');
 s=s.slice(0,start)+` const rooms=visibleSpecs.map(roomView);
 const current=()=>rooms[layoutIndex(active)];
 const move=step=>{const dest=rooms[layoutIndex(active)+step];if(dest)show(dest.spec.index);};
 function show(next){
  const pos=layoutIndex(next);
  if(pos===-1)return;
  el.querySelector('.f1-central-gate')?.remove();
  if(next===1&&!reservesOpen()){
   const gate=create('p','f1-central-gate');
   const message='Ricostruisci la Centrale per accedere.';
   gate.textContent=message;
   gate.setAttribute('aria-hidden','true');el.append(gate);
   const clear=()=>gate.remove();
   later(4200,clear);gate.addEventListener('click',clear,{once:true});
   announcing(message);return;
  }
  const before=current();before?.hideInspect();before?.cancelDrag();
  active=next;for(const r of rooms)r.refreshKey();
  const selected=rooms[pos];
  canvas.style.setProperty('--selected',pos-1);el.dataset.stanza=selected.spec.id;
  for(const r of rooms){
   const on=r===selected;r.world.inert=!on;r.world.setAttribute('aria-hidden',String(!on));
  }
  for(const {n,b} of arrows){const dest=rooms[pos+n];b.hidden=!dest;if(dest)b.setAttribute('aria-label','Vai a '+dest.spec.label.toLowerCase());}
${light?`  selectedName.textContent=selected.spec.label;
  steps.forEach((item,i)=>{item.setAttribute('aria-current',i===pos?'step':'false');});`:''}
  announcing(selected.spec.label+'. '+(selected.state==='inizio'?'Porta il frammento nell’incavo.':''));
 }
`+s.slice(end);
 s=once(s,'show(active+n)','move(n)');
 s=once(s,'show(active+(dx<0?1:-1))','move(dx<0?1:-1)');
 s=once(s,"show(active+(e.key==='ArrowRight'?1:-1))","move(e.key==='ArrowRight'?1:-1)");
 s=once(s,'!rooms[active+1].hideInspect()','!current().hideInspect()');
 // Swipe click suppression must never swallow the official exit button.
 s=once(s,'e.detail!==0&&performance.now()<blocks)',"e.detail!==0&&performance.now()<blocks&&!e.target.closest?.('.f1-return'))");

 if(light){
  s=once(s,'(dx>0&&active===-1)||(dx<0&&active===2)','(dx>0&&layoutIndex(active)===0)||(dx<0&&layoutIndex(active)===rooms.length-1)');
  s=once(s,"const edge=","if(dx<0&&rooms[layoutIndex(active)+1]?.spec.index===1&&!reservesOpen()){canvas.style.setProperty('--lp-offset','0px');return;}\n  const edge=");
 }
 return s;
}
for(const [file,light] of [['fulmine/frammento/scene.js',false],['campagna/prismi/scene.js',true]]){
 const css=join(root,file.replace(/\.js$/,'.css'));
 const style=`\n.f1-central-gate{position:absolute;z-index:90;left:50%;bottom:max(15%,env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:calc(100% - 28px);box-sizing:border-box;margin:0;padding:10px 15px;border:1px solid #c9ab72;border-radius:8px;background:#1a2934f2;color:#fff4dc;text-align:center;box-shadow:0 6px 21px #000b;font:650 clamp(.87rem,2.7vw,1.05rem)/1.2 system-ui}\n`;
 await writeFile(css,(await readFile(css,'utf8'))+style);

 const path=join(root,file);await writeFile(path,patch(await readFile(path,'utf8'),light));
}
