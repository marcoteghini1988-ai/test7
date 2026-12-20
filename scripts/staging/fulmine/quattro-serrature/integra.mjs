import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Quattro serrature: '+a.slice(0,125));return s.replace(a,b);};
const fragmentKey='eclissi.collaudo.fulmine.frammento-quarto.v1';
export function patchWallet(s){
 s=one(s,'return {normal:0,normalCapacity:20000','return {locks:{},normal:0,normalCapacity:20000');
 s=one(s,'if(s&&!s.restoredAt)s.restoredAt={};','if(s&&!s.restoredAt)s.restoredAt={};\n   if(s&&!obj(s.locks))s.locks={};');
 s=one(s,' return Object.freeze({key,builds,snapshot,',` const lockIds=['sinistra','centro','destra','quarta'];
 const availableFragments=s=>{
  const earned=new Set(s.fragments.filter(id=>[1,2,3].includes(id))).size;
  const used=lockIds.slice(0,3).filter(id=>s.locks[id]==='comune').length;
  return Math.max(0,earned-used);
 };
 function commonFragments(){const s=read();return s?availableFragments(s):0;}
 function lockOpen(id){const s=read();return lockIds.includes(id)&&!!s?.locks[id];}
 function openLock(id,kind){
  if(!lockIds.includes(id)||kind!==(id==='quarta'?'speciale':'comune'))return fail('chiave-diversa');
  return transact(s=>{
   if(s.locks[id]===kind)return ok({already:true});
   if(id==='quarta'){
    if(!s.restored.includes('centrale'))return fail('centrale');
    if(storage.getItem('${fragmentKey}')!=='trovato')return fail('speciale');
   }
   if(id==='destra'&&!s.restored.includes('centrale'))return fail('centrale');
   if(kind==='comune'&&availableFragments(s)<1)return fail('frammento');
   s.locks[id]=kind;return ok({remaining:availableFragments(s)});
  },false);
 }
 return Object.freeze({key,builds,snapshot,commonFragments,lockOpen,openLock,`);
 return s;
}
export function patchCentral(s){
 for(const storage of ['store','storage']){
  const check=`try{if(${storage}.getItem('${fragmentKey}')!=='trovato')return null;}catch{return null;}`;
  s=one(s,check,"if(!root.VolteraEconomia?.lockOpen('destra'))return null;");
 }
 s=one(s,"  creditStageFourth(){\n   const s=tick();","  stageResourceClaimed:()=>read().claims.fourth===true,\n  creditStageFourth(){\n   const s=tick();");
 s=one(s,"   creditStageFourth(){\n    if(label!=='Fulmine')","   stageResourceClaimed:()=>read().stageFourthChamberClaimed===true,\n   creditStageFourth(){\n    if(label!=='Fulmine')");
 return s;
}
export function patchLockRoom(s){
 s=one(s,"{id:'destra',label:'Sala del pacchetto',index:1,prefix:'des-'}","{id:'destra',label:'Sala delle riserve della Centrale',index:1,prefix:'des-'}");
 s=one(s,"{id:'quarta',label:'Quarta sala della Centrale',index:2,prefix:'quarta-'}","{id:'quarta',label:'Quarta sala · Pacchetto speciale',index:2,prefix:'quarta-',geometry:{seated:[.50+.12*(216/433-.5),.427+.12*(1024/1536)*440/433*(212/440-.5),.12*176/433]}}");
 s=one(s,"const mapRoom=(s,n)=>n==='sala'&&s.index!==0?'sala-'+s.id+'.webp':n+'.webp';",
 "const mapRoom=(s,n)=>s.index===2&&['alloggio','frammento'].includes(n)?'quarta-'+n+'.webp':n==='sala'&&s.index!==0?'sala-'+s.id+'.webp':n+'.webp';");
 s=one(s,"function open({onClose,centralOnline,claimFourth}={}){","function open({onClose,centralOnline,claimFourth,reservesClaimed}={}){\n const wallet=window.VolteraEconomia;\n const ledger=()=>window.frameElement?.fulmineRoomPrizes;");
 s=one(s,"const ownFragment=i=>i===2?hasFragment():window.VolteraEconomia.snapshot()?.fragments.includes(i+2);","const ownFragment=i=>i===2?hasFragment():wallet.commonFragments()>0;");
 s=one(s," const fourthGate=()=>!centralOnline?.()?",` const rewardClaimed=spec=>spec.index===1?reservesClaimed?.()===true:
  ledger()?.claimed?.(spec.id)===true;
 const needs=spec=>spec.index===2?fourthGate():spec.index===1&&!centralOnline?.()?'Restaura la Centrale per avere i depositi delle risorse.':
  !ownFragment(spec.index)?'Serve un frammento di Fulmine comune. Si ottiene a tre stelle dai tre sfidanti che lo custodiscono.':null;
 const fourthGate=()=>!centralOnline?.()?`);
 s=one(s,"'Sale delle tre serrature'","'Sale delle quattro serrature'");
 s=one(s,"const seat=makeButton('f1-object f1-alloggio','Alloggio del frammento');",
 "const seat=makeButton('f1-object f1-alloggio',spec.index===2?'Alloggio del frammento speciale a due punte':'Alloggio del frammento comune');");
 s=one(s,"const piece=makeButton('f1-object f1-frammento','Frammento di Fulmine. Trascina fino all’alloggio o seleziona per collocarlo.');",
 "const piece=makeButton('f1-object f1-frammento',(spec.index===2?'Frammento speciale a due punte':'Frammento Fulmine comune')+'. Trascina fino all’alloggio o seleziona per collocarlo.');");
 s=one(s,"   if(spec.index===2&&fourthGate()){announcing(fourthGate());return;}","   const reason=needs(spec);if(reason){announcing(reason);return;}\n   if(!wallet.openLock(spec.id,spec.index===2?'speciale':'comune').ok){announcing('Questo frammento non è disponibile.');return;}");
 const gate=s.match(/if\(!ownFragment\(spec\.index\)\)\{const clue=spec\.index===2\?fourthGate\(\):'Questo alloggio[^\n]+?;announcing\(clue\);/);
 if(!gate)throw Error('Quattro serrature: messaggio del blocco');
 s=one(s,gate[0],"const clue=needs(spec);if(clue){announcing(clue);");
 s=one(s,"   if(receiving||ended||state!=='aperto'||(active!==spec.index&&spec.index!==1))return null;",
 "   if(receiving||ended||state!=='aperto'||(active!==spec.index&&spec.index!==2)||!wallet.lockOpen(spec.id))return null;");
 const oldGrant=s.match(/   try\{if\(spec\.index===2\)\{if\(fourthGate\(\)\)[^\n]+/);
 if(!oldGrant)throw Error('Quattro serrature: concessione premio');
 s=one(s,oldGrant[0],
 "   try{if(spec.index===1){const r=claimFourth?.();return r?.ok?{...r,received:{central:30,resource:30}}:{ok:false};}return await ledger()?.claim(spec.id)||{ok:false};}");
 s=one(s,"if(spec.index<0||spec.index===2)receiptResources(r);else receiptCards(r);","if(spec.index<0||spec.index===1)receiptResources(r);else receiptCards(r);");
 s=one(s,"spec.index===1?'Sette carte ricevute.","spec.index===2?'Sette carte ricevute.");
 s=one(s,"if(spec.index===1)revealFoil(render);else render();","if(spec.index===2)revealFoil(render);else render();");
 s=one(s,"if(spec.index===1)revealFoil();else void receive();","if(spec.index===2)revealFoil();else void receive();");
 s=one(s,"panel.append(full,done);plate.append(panel);inspect=","panel.append(full,done);el.append(panel);inspect=");
 s=one(s,"  set('inizio');choose(false);\n  return {spec,world,piece,hideInspect",`  set('inizio');choose(false);
  if(rewardClaimed(spec)&&wallet.lockOpen(spec.id)){set('aperto');piece.hidden=true;seat.disabled=chest.disabled=true;chest.setAttribute('aria-label','Baule già aperto');}
  else if(wallet.lockOpen(spec.id)){set('pronto');seat.disabled=true;chest.disabled=false;piece.hidden=false;piece.disabled=true;position(piece,g.seated);}
  function refreshKey(){if(state==='inizio')piece.hidden=!ownFragment(spec.index);}
  return {spec,world,piece,refreshKey,hideInspect`);
 s=one(s,"Resta nella sala del pacchetto","Resta nella sala delle riserve");
 s=one(s,"active=next;canvas.style.setProperty('--selected',active);","active=next;for(const r of rooms)r.refreshKey();canvas.style.setProperty('--selected',active);");
 return s;
}
export function patchCity(s){
 s=one(s,"nome:'Edificio delle tre serrature'","nome:'Edificio delle quattro serrature'");
 s=one(s,"Tre stanze con i frammenti di Fulmine. Restaura la Centrale per accedere alla quarta.","Tre serrature usano frammenti comuni. L’ultima richiede il frammento speciale a due punte.");
 s=one(s,"claimFourth:()=>eco.market.creditStageFourth(),","claimFourth:()=>eco.market.creditStageFourth(),reservesClaimed:()=>eco.market.stageResourceClaimed?.(),");
 return s;
}
export function patchDecision(s){
 s=one(s,"Qui trovi il quarto frammento Fulmine. Lo spazio per la futura carta esclusiva rimane nella botola.","Qui trovi il frammento speciale a due punte, l’unico che apre la quarta serratura.");
 s=one(s,"   let found=false;try{found=localStorage.getItem",`   const keyArt=node('img','fd-special-key');keyArt.src=new URL('../frammento/quarta-frammento.webp',base).href;
   keyArt.alt='Frammento speciale di Fulmine a due punte';panel.append(keyArt);
   let found=false;try{found=localStorage.getItem`);
 s=one(s,"La carta finale e i premi dei bauli sono ancora da definire.","La serratura speciale custodisce un pacchetto da sette carte.");
 return s;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
 const out=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(out)))throw Error('Cartella ufficiale non ammessa');
 const changes={ 'fulmine/voltera-economia.js':patchWallet,'campagna/economia.js':patchCentral,'fulmine/frammento/scene.js':patchLockRoom,'fulmine/prova.js':patchCity,'fulmine/decisioni/scene.js':patchDecision};
 const patched=await Promise.all(Object.entries(changes).map(async([file,patch])=>[join(out,file),patch(await readFile(join(out,file),'utf8'))]));
 await Promise.all(patched.map(([file,code])=>writeFile(file,code)));
 for(const name of ['quarta-frammento.webp','quarta-alloggio.webp','quervaldissio.webp'])await copyFile(new URL('./arte/'+name,import.meta.url),join(out,'fulmine','frammento',name));
 const doors=join(out,'campagna','edifici.js');
 let labels=await readFile(doors,'utf8');
 for(const [oldName,newName] of [['House of Three Locks','House of Four Locks'],['Haus der drei Schlösser','Haus der vier Schlösser'],['Casa de las tres cerraduras','Casa de las cuatro cerraduras'],['Maison des trois serrures','Maison des quatre serrures'],['三锁之屋','四锁之屋']])labels=one(labels,oldName,newName);
 await writeFile(doors,labels);
 const css=join(out,'fulmine','decisioni','scene.css');
 await writeFile(css,(await readFile(css,'utf8'))+'\n.fd-special-key{display:block;width:auto;height:clamp(54px,9dvh,92px);margin:7px auto;object-fit:contain}\n.fd-room>.fd-panel{z-index:25}.fd-room:has(.fd-panel:not([hidden])) [data-resident=decisioni] .vt-resident-sprite{pointer-events:none}\n');
 const keysCss=join(out,'fulmine','frammento','scene.css');
 await writeFile(keysCss,(await readFile(keysCss,'utf8'))+'\n.f1-room:has(.f1-unbox,.f1-sample,.f1-resources,.f1-inspect) .vt-resident-sprite{pointer-events:none}\n.f1-room>.f1-inspect{box-sizing:border-box;z-index:60;padding:clamp(18px,4dvh,42px) clamp(18px,5vw,36px) clamp(18px,5dvh,50px);overflow:hidden}\n.f1-room>.f1-inspect img{max-width:min(390px,100%);min-width:0}\n');
}
