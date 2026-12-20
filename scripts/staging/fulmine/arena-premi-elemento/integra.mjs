import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Arena elementale: aggancio non univoco '+a.slice(0,100));return s.replace(a,b);};
export const REWARDS=Object.freeze({facile:15,media:30,difficile:45});
export const ARENAS=Object.freeze({fulmine:Object.freeze({element:'Fulmine',opponents:{9:'facile',3:'media',1:'difficile'}})});
export function elementOffer(city,opponent){
 const arena=Object.hasOwn(ARENAS,city)?ARENAS[city]:null;
 const tier=arena&&Object.hasOwn(arena.opponents,opponent)?arena.opponents[opponent]:null;
 return tier?{city,opponent:Number(opponent),element:arena.element,tier,offered:REWARDS[tier]}:null;
}
export function creditWithinCapacity(balance,cap,offer){
 if(![balance,cap,offer].every(n=>Number.isFinite(n)&&n>=0))return 0;
 return Math.min(offer,Math.max(0,Math.floor(cap-balance)));
}
export function patchBuild(bridge,app){
 const anchor="   if(cityBattles&&!suspended&&event.data?.type==='campagna2040:sfida')onCityBattle?.(active,event.data.opponent);";
 bridge=one(bridge,anchor,anchor+`
   if(cityBattles&&!suspended&&active==='fulmine'&&globalThis.__eclissiStageStorage===true&&event.data?.type==='campagna2040:arena-elementale'){
    const {opponent,attempt}=event.data;
    const run=el.volteraArenaReward?.accept(opponent,attempt);
    if(run)onCityBattle?.(active,opponent,false,false,run);
   }`);
 app=one(app,'const openCityBattle=(city,opponent,practiceRequested=false,directSoreno=false)=>{','const openCityBattle=(city,opponent,practiceRequested=false,directSoreno=false,arenaRun=null)=>{');
 app=one(app,'if(battle)setSelectedSectorForBriefing({...battle,city,opponent,practice});',`if(battle&&(!arenaRun||(globalThis.__eclissiStageStorage===true&&arenaRun.city===city&&arenaRun.opponent===opponent&&typeof arenaRun.settle==='function')))
      setSelectedSectorForBriefing({...battle,city,opponent,practice,arenaRun});`);
 app=one(app,'practiceRequested = false, directSoreno = false) => {','practiceRequested = false, directSoreno = false, arenaRun = null) => {');
 app=one(app,'modifier, aiPower, city, practice });','modifier, aiPower, city, practice, arenaRun:!practice&&globalThis.__eclissiStageStorage===true&&arenaRun?.city===city&&arenaRun?.opponent===opponent?arenaRun:null });');
 app=one(app,'selectedSectorForBriefing.opponent,selectedSectorForBriefing.practice)}','selectedSectorForBriefing.opponent,selectedSectorForBriefing.practice,false,selectedSectorForBriefing.arenaRun)}');
 const mark="          onResult={(winner, meta) => {";
 app=one(app,mark,mark+`
            if(winner==='player'&&gameMode==='adventure'&&activeAdventure?.practice!==true&&activeAdventure?.arenaRun&&globalThis.__eclissiStageStorage===true){
              try{const paid=activeAdventure.arenaRun.settle(); if(paid?.ok&&!paid.already)triggerPopup(paid.credited>0
                ? '+'+paid.credited+' ' + paid.element + (paid.credited<paid.offered?' · Deposito al limite':'')
                : 'Deposito '+paid.element+' pieno · nessun credito aggiunto');}
              catch { /* Native non-elemental payout below is intentionally independent. */ }
            }`);
 return [bridge,app];
}
function runtimeDefs(){
 return `const stageArenaRewardAmounts=${JSON.stringify(REWARDS)}, stageArenaRewardTiers=${JSON.stringify(ARENAS.fulmine.opponents)};
 let stageArenaPending=null,stageArenaSequence=0;
 const stageArenaOpen=()=>window.__eclissiStageStorage===true&&ponte?.active===true&&!!window.frameElement&&vol.snapshot()?.boss===true&&vol.snapshot()?.restored.includes('arena')===true&&typeof eco.market.creditStageArena==='function';
 function installStageArenaBridge(){
  const frame=window.frameElement;if(!frame||Object.hasOwn(frame,'volteraArenaReward'))return;
  frame.volteraArenaReward=Object.freeze({accept(opponent,attempt){
   const pending=stageArenaPending;
   if(!stageArenaOpen()||!pending||pending.opponent!==opponent||pending.attempt!==attempt)return null;
   stageArenaPending=null;
   let finished=false;
   return Object.freeze({city:'fulmine',opponent,settle(){
    if(finished)return {ok:true,already:true};
    const receipt=eco.market.creditStageArena(attempt,pending.tier);
    if(receipt?.ok)finished=true;
    return receipt?.ok?{...receipt,element:'Crediti Fulmine',offered:stageArenaRewardAmounts[pending.tier]}:receipt;
   }});
  }});
 }
 function startStageArena(opponent){
  if(!stageArenaOpen()||!Object.hasOwn(stageArenaRewardTiers,opponent)||!Number.isInteger(opponent))return;
  installStageArenaBridge();
  const attempt=[Date.now(),++stageArenaSequence,Math.random().toString(36).slice(2)].join(':');
  stageArenaPending={opponent,attempt,tier:stageArenaRewardTiers[opponent]};
  parent.postMessage({type:'campagna2040:arena-elementale',opponent,attempt},location.origin);
 }
 `;
}
export function patchCity(s){
 s=one(s,'function entraArenaFulmine(){',runtimeDefs()+'\nfunction entraArenaFulmine(){');
 const match=s.match(/   progress:\(\)=>\(\{crossCity:false,tryout:false,dialogueTour:true,won:0,[^\n]+?available:\[\]\}\),/);
 if(!match)throw Error('Arena elementale: contratto di scena non trovato');
 s=one(s,match[0],`   progress:()=>{const real=stageArenaOpen();return {crossCity:real,tryout:false,dialogueTour:!real,won:0,bossDefeated:dialoghi.after()||vol.snapshot()?.boss===true,restored:stato.riparati.has('arena'),bossAvailable:false,tryBoss:false,available:real?[9,3,1]:[],elementArena:real};},`);
 return one(s,'   challenge:()=>{},onSorenoDuel:','   challenge:startStageArena,onSorenoDuel:');
}
export function patchScene(s){
 const a=s.match(/  detail\.textContent=[^\n]+/);
 if(!a)throw Error('Arena elementale: etichetta dettaglio mancante');
 let out=one(s,a[0],a[0]+`\n  if(!mock&&s.elementArena&&p.id!=='boss'&&f==='aperta')detail.textContent=p.note+' · Vittoria: +'+({9:15,3:30,1:45}[p.id])+' Crediti Fulmine, entro la capienza del deposito.';`);
 const rules=/create\('p','','(?:In questo collaudo visiti l’Arena e provi i dialoghi\. Non si combatte e non si assegnano premi\.|Le rivincite usano i mazzi e la battaglia del gioco\. Le prove non danno premi o progressi\.)'\),/;
 const oldRules=out.match(rules)?.[0];
 if(oldRules)out=one(out,oldRules,"create('p','','Con l’Arena restaurata, le rivincite reali pagano 15, 30 o 45 Crediti Fulmine secondo la difficoltà. Le simulazioni non assegnano premi.'),");

 const b=out.match(/  action\.hidden=[^\n]+/);if(!b)throw Error('Arena elementale: comando di battaglia mancante');
 return out;
}
export function patchLedger(s){
 if(!s.includes('function createVoltera(options={})')||!s.includes('root.__eclissiStageStorage!==true'))throw Error('Solo registro finito di collaudo.');
 const start=s.indexOf('function createVoltera(options={})'),end=s.indexOf(' function create(element,options={}){',start);
 if(end<0)throw Error('Registro finito senza confine');
 const native=s.slice(start,end);
 return s.slice(0,start)+one(native,'  creditStageFourth(){',`  creditStageArena(attempt,tier){
   const payouts=${JSON.stringify(REWARDS)};
   if(typeof attempt!=='string'||!/^\\d{10,16}:\\d{1,8}:[a-z0-9]{1,16}$/.test(attempt)||!Object.hasOwn(payouts,tier)||!store)return null;
   const s=tick(),world=rawWorld(access());
   if(!s.activeAt||world?.boss!==true||!world?.restored?.includes?.('arena'))return null;
   const key='arena:'+attempt;
   if(Object.hasOwn(s.claims,key))return {ok:true,already:true,credited:0};
   const amount=(${creditWithinCapacity.toString()})(s.credits,capacities[s.cLevel],payouts[tier]);
   const next={...s,credits:s.credits+amount,earnedCredits:s.earnedCredits+amount,claims:{...s.claims,[key]:true},revision:s.revision+1};
   return write(next)?{ok:true,already:false,credited:amount}:null;
  },
  creditStageFourth(){`)+s.slice(end);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const [mode,dir]=process.argv.slice(2), root=resolve(dir||'.');
 if(mode==='source'){
  if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo sorgente di collaudo.');
  const files=['src/overhaul/CampagnaCollaudo.jsx','src/App.tsx'].map(p=>join(root,p));
  const next=patchBuild(...await Promise.all(files.map(p=>readFile(p,'utf8'))));await Promise.all(files.map((p,i)=>writeFile(p,next[i])));
 }else if(mode==='dist'){
  if(!/stag|collaud/i.test(basename(root)))throw Error('Solo pacchetto di collaudo.');
  const pack={'fulmine/prova.js':patchCity,'fulmine/arena/scene.js':patchScene,'campagna/economia.js':patchLedger};
  const next=await Promise.all(Object.entries(pack).map(async([f,patch])=>[join(root,f),patch(await readFile(join(root,f),'utf8'))]));
  await Promise.all(next.map(([path,s])=>writeFile(path,s)));
 }else throw Error('Modalità: source o dist.');
}

