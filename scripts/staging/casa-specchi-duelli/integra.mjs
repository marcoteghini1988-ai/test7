import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Casa degli Specchi: aggancio mancante o duplicato '+from.slice(0,125));
 return source.replace(from,to);
};
export function patchBridge(p){
 p=one(p,"import './CampagnaCollaudo.css';","import './CampagnaCollaudo.css';\nimport {claimMirrorAttempt,SPECCHI_REQUEST} from './specchiLuceBridge.js';");
 p=one(p,'export function useCampagnaCollaudo({locale,cityBattles,onCityBattle,','export function useCampagnaCollaudo({locale,cityBattles,onCityBattle,onMirrorBattle,');
 const anchor="   if(event.origin!==window.location.origin||!el||event.source!==el.contentWindow)return;";
 p=one(p,anchor,anchor+`
   if(event.data?.type===SPECCHI_REQUEST){
    const ticket=claimMirrorAttempt(event,el,{active,suspended,enabled:globalThis.__eclissiStageStorage===true&&!!cityBattles,origin:window.location.origin});
    if(ticket&&(ticket.blocked||onMirrorBattle?.(ticket)!==true))ticket.deliver('cancel');
    return;
   }`);
 return one(p,'},[active,ready,cityBattles,onCityBattle,suspended]);','},[active,ready,cityBattles,onCityBattle,onMirrorBattle,suspended]);');
}
export function patchVillage(p){
 p=one(p,'cityBattles,onCityBattle,citySuspended=false','cityBattles,onCityBattle,onMirrorBattle,citySuspended=false');
 return one(p,'const collaudo=useCampagnaCollaudo({locale,cityBattles,onCityBattle,','const collaudo=useCampagnaCollaudo({locale,cityBattles,onCityBattle,onMirrorBattle,');
}
export function patchApp(p){
 const anchor='  const [gravityFight,setGravityFight]=useState(null);';
 p=one(p,anchor,anchor+`
  const [mirrorFight,setMirrorFight]=useState(null);
  const mirrorFightRef=useRef(null);
  const openMirrorBattle=(ticket)=>{
    if(globalThis.__eclissiStageStorage!==true||!CITY_BATTLES_STAGED||step!=='home'||
      selectedSectorForBriefing||gravityFight||mirrorFightRef.current||!ticket?.profile||
      typeof ticket.deliver!=='function')return false;
    mirrorFightRef.current=ticket;
    setMirrorFight(ticket);
    return true;
  };
  const finishMirrorBattle=(ticket,outcome,close=true)=>{
    if(mirrorFightRef.current!==ticket)return;
    ticket.deliver(outcome);
    if(close){mirrorFightRef.current=null;setMirrorFight(null);}
  };
  useEffect(()=>{
    if(step!=='home'&&mirrorFight)finishMirrorBattle(mirrorFight,'cancel');
  },[step,mirrorFight]);`);
 const start="    if(!CITY_BATTLES_STAGED||step!=='home'||selectedSectorForBriefing||gravityFight)return;";
 p=one(p,start,start.replace('||gravityFight)','||gravityFight||mirrorFightRef.current)'));
 const render='          approvedEncounterId={gravityFight} gravityCity onExit={()=>setGravityFight(null)}/>}';
 p=one(p,render,render+`
         {mirrorFight&&<OfficialFleetBattle3D key={'specchi:'+mirrorFight.attempt} nickname={nickname} gameMode="campaign"
          displaySector={'Casa degli Specchi · '+mirrorFight.profile.name} mirrorIndex={mirrorFight.index}
          onMirrorOutcome={(outcome,close)=>finishMirrorBattle(mirrorFight,outcome,close)}
          onExit={()=>finishMirrorBattle(mirrorFight,'cancel')}/>}`);
 p=one(p,'          onCityBattle={CITY_BATTLES_STAGED?openCityBattle:undefined}',
  '          onCityBattle={CITY_BATTLES_STAGED?openCityBattle:undefined}\n          onMirrorBattle={CITY_BATTLES_STAGED?openMirrorBattle:undefined}');
 p=one(p,'citySuspended={Boolean(gravityFight||','citySuspended={Boolean(mirrorFight||gravityFight||');
 return one(p,"outsideBattle={step==='game'||!!gravityFight}","outsideBattle={step==='game'||!!gravityFight||!!mirrorFight}");
}
export function patchFleet(p){
 p=one(p,"import {readFleetInventory,writeFleetInventory,claimFleetReward,fleetRewardForBattle,saveApprovedEscalationResult}",
  "import {mirrorOpponent,mirrorBattleOutcome} from './overhaul/specchiLuceBridge.js';\nimport {readFleetInventory,writeFleetInventory,claimFleetReward,fleetRewardForBattle,saveApprovedEscalationResult}");
 p=one(p,'escalationMatchId=null,gravityCity=false}){','escalationMatchId=null,gravityCity=false,mirrorIndex=null}){');
 p=one(p,"  const escalation=mode==='escalation'?",`  const mirror=mirrorIndex===null?null:mirrorOpponent(mirrorIndex);
  if(mirrorIndex!==null&&(!mirror||globalThis.__eclissiStageStorage!==true||mode!=='campaign'||approvedEncounterId||gravityCity||escalationSeriesId!==null||escalationMatchId!==null))
   throw Error('Prova della Casa degli Specchi non disponibile.');
  const mirrorEncounter=mirror?approvedCampaignEncounterForBattle(mirror.identity):null;
  if(mirror&&(!mirrorEncounter||mirrorEncounter.kind!=='preboss'||mirrorEncounter.element!=='radiant'||mirrorEncounter.motherId!==mirror.motherId))
   throw Error('Custode degli Specchi non verificato.');
  const escalation=mode==='escalation'?`);
 p=one(p,'const encounter=approved||escalation?.opponent.source||null;','const encounter=mirrorEncounter||approved||escalation?.opponent.source||null;');
 const selections=[...p.matchAll(/^(\s*)const selection=(escalation\?\{ok:true,deck:escalation\.deck\}:[^\r\n]+);[ \t]*$/gm)];
 if(selections.length!==1)throw Error('Casa degli Specchi: selezione del mazzo non identificata in modo univoco.');
 const [original,indent,native]=selections[0];
 p=one(p,original,`${indent}const selectedMirrorDeck=mirror?approvedBattleDeck(inventory):null;
${indent}const selection=mirror?{ok:true,deck:selectedMirrorDeck?.ok?selectedMirrorDeck.deck:null}:(${native});`);
 p=one(p,'}),escalationContext:escalation?', '}),mirrorContext:mirror,escalationContext:escalation?');
 // The first Arena installer appends arenaPractice to this list; leave its parameter intact.
 p=one(p,'onResult,onExit,initialBattle=null,','onResult,onExit,mirrorIndex=null,onMirrorOutcome,initialBattle=null,');
 p=one(p,'escalationSeriesId,escalationMatchId,gravityCity};','escalationSeriesId,escalationMatchId,gravityCity,mirrorIndex};');
 p=one(p,' async function leave(){',` // Report the board result immediately, but retain the native result screen
 // until the player acknowledges it. The bridge deduplicates all later returns.
 const mirrorReported=useRef(false);
 useLayoutEffect(()=>{
  if(mirrorIndex===null||mirrorReported.current)return;
  if(!battle&&session.error){
   mirrorReported.current=true;
   onMirrorOutcome?.('cancel',true);
  }else if(session.mirrorContext&&battle?.phase==='finished'){
   mirrorReported.current=true;
   onMirrorOutcome?.(mirrorBattleOutcome(battle,session.mirrorContext.motherId),false);
  }
 },[mirrorIndex,session.error,session.mirrorContext,battle?.phase,battle?.winner]);
 async function leave(){`);
 p=one(p,'  if(initialBattle){onExit?.();return;}','  if(initialBattle){onExit?.();return;}'+`
  if(session.mirrorContext){
   if(battle?.phase!=='finished'&&!window.confirm('Abbandonare il duello nella Casa degli Specchi?'))return;
   if(submitting.current)return;
   submitting.current=true;
   onMirrorOutcome?.(mirrorBattleOutcome(battle,session.mirrorContext.motherId),true);
   return;
  }`);
 p=one(p,'{!session.escalationContext&&(!session.approvedEncounterId||battle.winner===\'A\')&&<button type="button" onClick={restart}>RIGIOCA</button>}',
  '{!session.mirrorContext&&!session.escalationContext&&(!session.approvedEncounterId||battle.winner===\'A\')&&<button type="button" onClick={restart}>RIGIOCA</button>}');
 return p;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Installare solo sul sorgente temporaneo del collaudo.');
 const root=resolve(process.argv[2]||'.');
 const items={'src/overhaul/CampagnaCollaudo.jsx':patchBridge,'src/overhaul/ApprovedVillageHome.jsx':patchVillage,'src/App.tsx':patchApp,'src/OfficialFleetBattle3D.jsx':patchFleet};
 const next=await Promise.all(Object.entries(items).map(async ([name,patch])=>[join(root,name),patch(await readFile(join(root,name),'utf8'))]));
 await copyFile(fileURLToPath(new URL('./specchiLuceBridge.js',import.meta.url)),join(root,'src/overhaul/specchiLuceBridge.js'));
 await Promise.all(next.map(([path,src])=>writeFile(path,src)));
 console.log('Casa degli Specchi: tre duelli nativi Luce isolati, nessuna ricompensa o progressione ordinaria.');
}
