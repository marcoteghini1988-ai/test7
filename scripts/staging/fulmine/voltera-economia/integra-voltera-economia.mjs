import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Voltèra: aggancio non univoco '+a.slice(0,100));return s.replace(a,b);};
export function patchHTML(src){
 if(!src.includes('data-stage="eclissi-officine"'))throw Error('Solo collaudo');
 return one(src,'<script defer src="./dialoghi/scene.js"></script>','<script defer src="./voltera-economia.js"></script><script defer src="./dialoghi/scene.js"></script>');
}
export function patchCity(src){
 const index=src.indexOf('  if(!done&&(stato.boss||(sel===\'arena\'&&dialoghi?.after())');
 const end=src.indexOf("  jade.show({city:'fulmine'",index);
 if(index<0||end<0||!src.includes('const dialoghi=window.FulmineDialoghi;'))throw Error('Missing native city hook');
 const action=`  const id=sel, w=vol.snapshot();
  const job=w?.pending[id], spec=vol.builds[id];
  const info=!w?'Salvataggio non disponibile':job?'Restauro in corso · '+timerVoltera(job.due-w.now):done?'Restaurato':
    id==='arena'&&!w.boss?'Prima supera Soreno nella simulazione.':spec.normal+' crediti normali'+(spec.energy?' + '+spec.energy+' Energia Fulmine':'')+' · '+spec.minutes+' min · '+Object.keys(w.pending).length+'/2 cantieri';
  if(job)buttons.push({kind:'upgrade',caption:'Completa prima',fire:()=>rushVoltera(id)});
  else if(w&&!done)buttons.push({kind:central?'rebuild':'restore',caption:central?'Ricostruisci':'Restaura',fire:()=>{
   const result=vol.start(id);if(!result.ok)jade.notice(reasonsVoltera[result.reason]||'Restauro non disponibile.');
   jade.focus();
  }});
`;
 src=src.slice(0,index)+action+src.slice(end);
 src=one(src,"status:locked?words.locked:!done&&!stato.boss&&!officinaStage?.staged?words.boss:!done&&!officinaStage?.staged&&stato.crediti<R.costo?words.low:''","status:info");
 src=one(src,"centralOnline:()=>eco.status().level>0","centralOnline:()=>vol.snapshot()?.restored.includes('centrale')===true");
 src=one(src,"const dialoghi=window.FulmineDialoghi;","const dialoghi=window.FulmineDialoghi,vol=window.VolteraEconomia;");
 src=one(src,'function apriInternoDialoghi(id){','function apriInternoDialoghi(id){\n if(!vol.snapshot()?.restored.includes(id)&&![\'arena\',\'torre\'].includes(id)){jade.notice(\'Puoi vedere l’esterno; restaura l’edificio prima di usarlo.\');return false;}');
 src=one(src,"if(central||sel==='torre'||(sel==='arena'&&(!locked||window.__eclissiStageStorage===true))||(!central&&done&&!locked)||(['hangar','shop','serrature','recupero'].includes(sel)&&officinaStage?.staged)){","if(done||sel==='arena'||sel==='torre'){");
 src=one(src,'function render(){',`const reasonsVoltera={normal:'Crediti normali insufficienti.',energy:'Energia Fulmine insufficiente.',slots:'Sono già attivi due restauri.',boss:'Prima supera Soreno nella simulazione.',already:'Restauro già avviato o completato.',prisms:'Prismi insufficienti.',quote:'Il preventivo è cambiato. Aprilo di nuovo.',storage:'Salvataggio non disponibile.'};
 const timerVoltera=ms=>{const sec=Math.max(0,Math.ceil(ms/1000));const h=Math.floor(sec/3600),m=Math.floor(sec/60)%60,s=sec%60;return (h?h+' h ':'')+m+' min '+String(s).padStart(2,'0')+' s';};
 function rushVoltera(id){
  const q=vol.quote(id);if(!q.ok){jade.notice(reasonsVoltera[q.reason]||'Restauro già concluso.');return;}
  if(!dialoghi?.rush){jade.notice('Preventivo: '+q.cost+' Prismi. Riapri il pannello per confermare.');return;}
  return dialoghi.rush(B[id].nome,q,()=>{const r=vol.finish(id,q.cost);
   if(!r.ok)jade.notice(reasonsVoltera[r.reason]||'Operazione non disponibile.');
   jade.focus();return r;
  });
 }
 let previousVoltera=null;
 function applyVoltera(){
  const s=vol.snapshot();if(!s)return;
  const old=previousVoltera;previousVoltera=s;
  stato.riparati=new Set(s.restored);
  if(s.restored.includes('centrale')&&!eco.status().level)eco.activate(s.restoredAt?.centrale);
  if(s.restored.includes('shop')&&!eco.market.isRestored())eco.market.restore();
  if(s.restored.includes('hangar')&&!eco.workshop.isRestored())eco.workshop.restore();
  stato.boss=s.boss===true;stato.wins=new Set(Object.keys(s.wins).map(k=>R.incontri[Number(k)-1]).filter(Boolean));
  if(!old||old.boss!==s.boss||old.restored.includes('arena')!==s.restored.includes('arena'))app.dispatchEvent(new Event('fulmine:arena-progress'));
 }
 let redrawingVoltera=false;
 function redrawVoltera(){if(redrawingVoltera)return;redrawingVoltera=true;try{render();}finally{redrawingVoltera=false;}}
 function render(){
  applyVoltera();`);
 src=one(src,"setInterval(aggiornaEconomia,1000);","window.addEventListener('voltera:economia',()=>queueMicrotask(redrawVoltera));\nsetInterval(()=>{aggiornaEconomia();const s=vol.snapshot();if(scene==='citta'&&s?.pending[sel])redrawVoltera();},1000);");
 src=one(src,"  stato.wins=new Set(snapshot.won.map(id=>R.incontri[id-1]));\n  stato.boss=snapshot.bossDefeated;\n  caricaArenaRipristinata();\n  app.dispatchEvent(new Event('fulmine:arena-progress'));\n  if(stato.boss&&!sessionBossReward){sessionBossReward=true;eco.credit(R.premio+R.bonusCollaudo);}\n  render();","  redrawVoltera();");
 src=one(src,"bossDefeated:dialoghi.after(),restored:","bossDefeated:dialoghi.after()||vol.snapshot()?.boss===true,restored:");
 return src;
}
export function patchJade(s){
 return one(s,'const right=atMax?words.max:t.upgrade;','const right=atMax?words.max:(upgrade?.caption||t.upgrade);');
}
export function patchRoom(s){
 let a="const fourthGate=()=>!centralOnline?.()?";
 if(!s.includes(a))throw Error('Stanza quarta non integrata');
 const mark=" const hasFragment=";
 s=one(s,mark," const ownFragment=i=>i===2?hasFragment():window.VolteraEconomia.snapshot()?.fragments.includes(i+2);\n"+mark);
 s=one(s,"if(spec.index===2&&!hasFragment())piece.hidden=true;","if(!ownFragment(spec.index))piece.hidden=true;");
 const gate="if(spec.index===2&&!hasFragment()){announcing(fourthGate());";
 s=one(s,gate,"if(!ownFragment(spec.index)){const clue=spec.index===2?fourthGate():'Questo alloggio richiede il frammento che ottieni alla prima vittoria a tre stelle dello sfidante '+(spec.index+2)+'.';announcing(clue);");
 s=one(s,"tip.textContent=fourthGate();","tip.textContent=clue;");
 s=one(s,"   showReceipt(result);","   if(spec.index===-1&&result.received?.credits){const saved=window.VolteraEconomia.creditNormal(result.received.credits,{transactionId:'treasure:left-normal'});if(!saved.ok){showRetry(receive);return;}}\n   showReceipt(result);");

 return s;
}
export function patchFourEnergy(s){
 const a="    return {ok:true,already:false};";
 const start=s.indexOf('creditStageFourth()');
 if(start<0)throw Error('Credito quarta sala assente');
 const pos=s.indexOf(a,start);
 if(pos<0)throw Error('Ricevuta quarta assente');
 // The ledger is written first. On replay the same receipt is reconciled with
 // the Voltera wallet under its permanent transaction key, never credited twice.
 const stop=s.indexOf('   creditStageTreasure(id,amount){',start);
 const t=s.slice(start,stop).replace('    if(s.stageFourthChamberClaimed===true)return {ok:true,already:true};',`    const grantEnergy=()=>root.VolteraEconomia?.creditEnergy(30,{transactionId:'treasure:fourth'});
    if(s.stageFourthChamberClaimed===true)return grantEnergy()?.ok?{ok:true,already:true}:null;`).replace(a,"    return grantEnergy()?.ok?{ok:true,already:false}:null;");
 return s.slice(0,start)+t+s.slice(stop);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(pack)))throw Error('Solo staging');
 const files={'fulmine/index.html':patchHTML,'fulmine/prova.js':patchCity,'campagna/edifici.js':patchJade,'fulmine/frammento/scene.js':patchRoom,'campagna/economia.js':patchFourEnergy};
 const outputs=await Promise.all(Object.entries(files).map(async([file,f])=>[join(pack,file),f(await readFile(join(pack,file),'utf8'))]));
 await copyFile(new URL('./voltera-economia.js',import.meta.url),join(pack,'fulmine/voltera-economia.js'));
 await Promise.all(outputs.map(([file,value])=>writeFile(file,value)));
}
