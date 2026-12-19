import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Quarta sala: aggancio non univoco: '+a.slice(0,100));return s.replace(a,b);};
const fragmentKey='eclissi.collaudo.fulmine.frammento-quarto.v1';
export function patchEconomy(s){
 if(!s.includes('root.__eclissiStageStorage!==true'))throw Error('Solo economia collaudo isolata');
 s=one(s,'   creditStageTreasure(id,amount){',`   creditStageFourth(){
    if(label!=='Fulmine')return null;
    const s=read();
    if(!storage||!s.level)return null;
    try{if(storage.getItem('${fragmentKey}')!=='trovato')return null;}catch{return null;}
    if(s.stageFourthChamberClaimed===true)return {ok:true,already:true};
    const credits=earned(s)+30, energy=(safeInt(s.stageTreasureEnergy)?s.stageTreasureEnergy:0)+30;
    if(!safeInt(credits)||!safeInt(energy)||!write({...s,stageTreasureCredits:credits,stageTreasureEnergy:energy,stageFourthChamberClaimed:true}))return null;
    return {ok:true,already:false};
   },
   creditStageTreasure(id,amount){`);
 return one(s,'credits:STAGE_FUNDS,energy:STAGE_FUNDS,...rates,unlimited:true,','credits:STAGE_FUNDS,energy:STAGE_FUNDS+(safeInt(s.stageTreasureEnergy)?s.stageTreasureEnergy:0),earnedResource:safeInt(s.stageTreasureEnergy)?s.stageTreasureEnergy:0,earnedCredits:m.earnedCredits,...rates,unlimited:true,');
}
export function patchDecisions(s){
 s=one(s,"   if(app.dataset.audio!=='true')return;","   try{if(localStorage.getItem('eclissi_muted_sfx')==='true')return;}catch{return;}");
 return one(s,"   showPanel('final','Botola aperta','Qui trovi la carta esclusiva di Città Fulmine.');",`   showPanel('final','Botola aperta','Qui trovi il quarto frammento Fulmine. Lo spazio per la futura carta esclusiva rimane nella botola.');
   let found=false;try{found=localStorage.getItem('${fragmentKey}')==='trovato';}catch{}
   if(found){panel.append(node('p','fd-footnote','Quarto frammento già raccolto.'));}
   else{
    const collect=button('Raccogli il quarto frammento',()=>{
     try{localStorage.setItem('${fragmentKey}','trovato');reveal();}
     catch{toast('Impossibile salvare il frammento. Riprova.');}
    });
    panel.append(collect);
   }`);
}
export function patchCity(s){
 if(!s.includes('officinaStage?.staged'))throw Error('Città di produzione non ammessa');
 s=one(s,"window.FulmineFrammento.open({onClose:","window.FulmineFrammento.open({centralOnline:()=>eco.status().level>0,claimFourth:()=>eco.market.creditStageFourth(),onClose:");
 return one(s,"window.FulmineCentrale.open({onClose:","window.FulmineCentrale.open({treasureTotals:()=>eco.status(),onClose:");
}
export function patchCentralScene(s){
 s=one(s,"function open({onClose}={}){","function open({onClose,treasureTotals}={}){");
 return one(s,"current.textContent=level?'Miglioramento '+level+' di 3':'Impianto base';",`const baseStatus=level?'Miglioramento '+level+' di 3':'Impianto base';
   const bonus=treasureTotals?.();
   const amount=i===0?bonus?.earnedCredits:bonus?.earnedResource;
   current.textContent=baseStatus+(amount?' · '+amount+(i===0?' crediti dei bauli disponibili':' energia Fulmine dai bauli'):'');`);
}
export function patchRoom(s){
 s=one(s," {id:'destra',label:'Sala del pacchetto',index:1,prefix:'des-'},"," {id:'destra',label:'Sala del pacchetto',index:1,prefix:'des-'},\n {id:'quarta',label:'Quarta sala della Centrale',index:2,prefix:'quarta-'},");
 s=one(s,"function open({onClose}={}){",`function open({onClose,centralOnline,claimFourth}={}){
 const hasFragment=()=>{try{return localStorage.getItem('${fragmentKey}')==='trovato';}catch{return false;}};
 const fourthGate=()=>!centralOnline?.()?'Prima restaura la Centrale elettrica di Fulmine.':!hasFragment()?'Recupera il quarto frammento dalla botola della Stanza delle decisioni.':null;`);
 s=one(s,"plate.append(piece);","plate.append(piece);if(spec.index===2&&!hasFragment())piece.hidden=true;");
 s=one(s,"seat.addEventListener('click',()=>{if(state==='inizio'){","seat.addEventListener('click',()=>{if(state==='inizio'){if(spec.index===2&&!hasFragment()){announcing(fourthGate());el.querySelector('.f1-fragment-tip')?.remove();const tip=create('p','f1-fragment-tip');tip.setAttribute('role','alert');tip.textContent=fourthGate();plate.append(tip);later(4200,()=>tip.remove());return;}");
 s=one(s,"function seatPiece(){\n   if(state!=='inizio'||active!==spec.index)return;","function seatPiece(){\n   if(state!=='inizio'||active!==spec.index)return;\n   if(spec.index===2&&fourthGate()){announcing(fourthGate());return;}");
 s=one(s,"   try{return await window.frameElement?.fulmineRoomPrizes?.claim(spec.id)||{ok:false};}","   try{if(spec.index===2){if(fourthGate())return {ok:false};const r=claimFourth?.();return r?.ok?{...r,received:{central:30,resource:30}}:{ok:false};}return await window.frameElement?.fulmineRoomPrizes?.claim(spec.id)||{ok:false};}");
 s=one(s,"    ['Crediti Fulmine della Centrale',p.central,'central'],","    ['Crediti Fulmine della Centrale',p.central,'central'],\n    ['Energia Fulmine della Centrale',p.resource,'resource'],");
 s=one(s,"    if(kind==='central')figure.append","    if(kind==='resource')figure.append(img(new URL('../centrale/modulo-risorsa.webp',base).href,'f1-loot-icon'));\n    if(kind==='central')figure.append");
 s=one(s,"   if(spec.index<0)receiptResources(r);else receiptCards(r);","   if(spec.index<0||spec.index===2)receiptResources(r);else receiptCards(r);");
 s=one(s,"if(spec.index>0)revealFoil(render);","if(spec.index===1)revealFoil(render);");
 s=one(s,"if(spec.index>0)revealFoil();","if(spec.index===1)revealFoil();");
 s=one(s,"  if(next< -1||next>1)return;",`  if(next< -1||next>2)return;
  if(next===2&&!centralOnline?.()){
   const reason=fourthGate();
   if(reason){
    el.querySelector('.f1-fourth-warning')?.remove();
    const warning=label(create('section','f1-fourth-warning'),'Quarta sala chiusa');warning.setAttribute('role','alert');
    const words=create('p','');words.textContent=reason;
    const back=makeButton('jade-key','Resta nella sala del pacchetto');back.textContent='Chiudi';
    warning.append(words,back);el.append(warning);back.focus();
    back.addEventListener('click',()=>{warning.remove();arrows[1].b.focus();});
    announcing(reason);return;
   }
  }
  el.querySelector('.f1-fourth-warning')?.remove();`);
 s=one(s,"if(!rooms[active+1].hideInspect())el.close();","const warning=el.querySelector('.f1-fourth-warning');if(warning){warning.remove();arrows[1].b.focus();}else if(!rooms[active+1].hideInspect())el.close();");
 return s;
}
export function patchRoomStyle(s){return s+`
.f1-fourth-warning{position:absolute;z-index:25;left:50%;top:46%;transform:translate(-50%,-50%);width:min(78%,420px);text-align:center;padding:1.1em;background:linear-gradient(145deg,#2c303b,#171721);color:#fff3d4;border:1px solid #d5bd90;box-shadow:0 12px 40px #000b;font:600 16px/1.35 system-ui}
.f1-room .f1-frammento[hidden]{display:none}
.f1-fragment-tip{position:absolute;z-index:16;left:50%;top:58%;width:min(78%,420px);transform:translateX(-50%);padding:.55em;background:#1a2030eb;color:#fff4d8;text-align:center;border:1px solid #d5bd90;font:600 14px/1.35 system-ui;pointer-events:none}
.f1-fourth-warning .jade-key{margin:.5em 0;min-height:44px}
.f1-world[data-sala=quarta] .f1-loot{grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(8px,2.4cqw,20px)}
.f1-world[data-sala=quarta] .f1-loot-art{position:relative;height:clamp(45px,11cqh,78px);overflow:clip;display:block}
.f1-world[data-sala=quarta] .f1-loot-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.f1-world[data-sala=quarta] .f1-loot-caption{max-width:16ch}
.f1-world[data-sala=quarta] .f1-item[data-kind=resource] .f1-amount{color:#8df2ff}
`;}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(pack)))throw Error('Solo staging');
 const root=join(pack,'fulmine');
 const spec=[[join(root,'prova.js'),patchCity],[join(root,'decisioni/scene.js'),patchDecisions],[join(root,'centrale/scene.js'),patchCentralScene],[join(root,'frammento/scene.js'),patchRoom],[join(root,'frammento/scene.css'),patchRoomStyle],[join(pack,'campagna/economia.js'),patchEconomy]];
 const next=await Promise.all(spec.map(async([file,patch])=>patch(await readFile(file,'utf8'))));
 await copyFile(new URL('sala-quarta.webp',import.meta.url),join(root,'frammento/sala-quarta.webp'));
 await Promise.all(spec.map(([file],i)=>writeFile(file,next[i])));
 console.log('Fulmine collaudo: quarta sala, frammento dalla botola e premio una tantum nelle due risorse.');
}
