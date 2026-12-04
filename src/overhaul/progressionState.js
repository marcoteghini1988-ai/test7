// Separate, opt-in save. No legacy keys overwritten. Explicit load/save only.
import {LEGENDARY_MOTHER_PROFILES} from '../fleetNext/motherBalance.js';
import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
import {STARTER_DECKS,grantStarterDeck,validateOfficialDeck} from './starterDecks.js';
import {LEVEL_CARD_REWARDS,SECRET_REGION_CARD_REWARDS,OFFICIAL_CARD_BY_ID} from './progressionCatalog.js';
import {rarityUnlockedAtPlayerLevel,grantExclusiveCard,grantVirtualCredits} from './progressionEconomy.js';
export const OVERHAUL_PROGRESSION_KEY='eclissi_overhaul_progression_v1';
export const PLAYER_LEVEL_CAP=100;
const integer=(x,a=0,b=1e9)=>Math.max(a,Math.min(b,Math.trunc(Number(x)||0)));
const clone=x=>JSON.parse(JSON.stringify(x));
const nowChecked=now=>{if(!Number.isFinite(now)||now<0)throw Error('Orologio non valido');return Math.floor(now);};
export function xpForPlayerLevel(level){
 const n=integer(level,1,PLAYER_LEVEL_CAP)-1;return 80*n+2*n*(n-1);
}
export function playerLevelForXp(xp){
 let l=1;while(l<PLAYER_LEVEL_CAP&&xpForPlayerLevel(l+1)<=integer(xp))l++;return l;
}
export function xpLevelProgress(xp){
 const level=playerLevelForXp(xp),start=xpForPlayerLevel(level),goal=level===PLAYER_LEVEL_CAP?start:xpForPlayerLevel(level+1);
 return {xp:integer(xp),level,start,goal,earned:integer(xp)-start,needed:Math.max(0,goal-integer(xp)),fraction:level===PLAYER_LEVEL_CAP?1:(integer(xp)-start)/Math.max(1,goal-start),rarity:rarityUnlockedAtPlayerLevel(level)};
}
export const REGION_PLAYER_LEVELS=Object.freeze(Object.fromEntries(PHASE16A_CAMPAIGN_PLANETS.map((p,i)=>[p.id,[1,7,11,15,19,23,27,31,35,39,43,47][i]])));
export const REGION_XP_REQUIREMENTS=Object.freeze(Object.fromEntries(Object.entries(REGION_PLAYER_LEVELS).map(([id,l])=>[id,xpForPlayerLevel(l)])));
export const regionUnlocked=(xp,planetId)=>Object.hasOwn(REGION_XP_REQUIREMENTS,planetId)&&integer(xp)>=REGION_XP_REQUIREMENTS[planetId];
export function lastUnlockedRegion(xp){
 return [...PHASE16A_CAMPAIGN_PLANETS].reverse().find(p=>regionUnlocked(xp,p.id))?.id||1;
}
export const maxSharedIntegrity=level=>4+[12,24,36].filter(n=>level>=n).length;
// Wait starts at the end of the final match. One global timer, not one per
// mother; a different mother cannot reset it. Distinct pending durations.
export const MOTHER_REPAIR_MINUTES=Object.freeze({N00:6,C01:7,C02:8,C03:9,R01:10,R02:11,R04:12,E01:13,E02:14,L01:15,L03:16,L04:17});
export const repairDurationMs=id=>Object.hasOwn(MOTHER_REPAIR_MINUTES,id)?MOTHER_REPAIR_MINUTES[id]*60000:null;
const CAMPAIGN_MODES=new Set(['campaign','adventure']);
const BATTLE_MODES=new Set(['campaign','adventure','pvp']);
export function dayKeyRome(date=new Date()){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
 const find=t=>p.find(x=>x.type===t)?.value;
 return find('year')+'-'+find('month')+'-'+find('day');
}
const hash=text=>Array.from(text).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261)>>>0;
const quests=Object.freeze({
 matches:{label:'Completa due battaglie',target:2,credits:75,xp:35},
 campaign:{label:'Completa una battaglia Campagna',target:1,credits:55,xp:30},
 pvp:{label:'Completa un duello PvP simulato',target:1,credits:55,xp:30},
 wins:{label:'Vinci una battaglia',target:1,credits:80,xp:45},
 survival:{label:'Vinci con almeno il 65% degli HP della flotta',target:1,credits:90,xp:50},
 damage:{label:'Infliggi 220 HP alla Madre avversaria',target:220,credits:85,xp:45},
 rounds:{label:'Completa 8 round di battaglia',target:8,credits:80,xp:40}
});
export function createDailyObjectives(day){
 const groups=[['matches','campaign','pvp'],['wins','survival'],['damage','rounds']];
 return {day,objectives:groups.map((g,i)=>{const id=g[hash(day+':'+i)%g.length];return {id,...quests[id],progress:0,claimed:false};})};
}
export function createProgression({now=Date.now(),legacyLevel=1,legacyLevelXp=0,legacyTotalXp,legacyCampaignStars={},legacyUnlockedPlanet=1,legacyHighestSector=1,starterChosen=false}={}){
 const stamp=nowChecked(now);
 // Explicit migration only; preserve prior progress through cumulative baseline,
 // unlocked portal/save stars and existing rarity stage. Never discard inventory.
 const highestPortalXp=REGION_XP_REQUIREMENTS[legacyUnlockedPlanet]||0;
 const oldRarityFloor=legacyHighestSector>=85?xpForPlayerLevel(32):legacyHighestSector>=55?xpForPlayerLevel(20):legacyHighestSector>=25?xpForPlayerLevel(8):0;
 const xp=Math.max(integer(legacyTotalXp??(xpForPlayerLevel(legacyLevel)+integer(legacyLevelXp))),highestPortalXp,oldRarityFloor);
 const campaignWins={};
 for(const planet of PHASE16A_CAMPAIGN_PLANETS)for(let local=1;local<=10;local++)if(legacyCampaignStars?.['P'+planet.id+'_L'+local]?.some(Boolean))campaignWins[planet.id+':'+local]=true;
 return {schema:1,xp,starterChoice:starterChosen?'existing':null,integrity:maxSharedIntegrity(playerLevelForXp(xp)),repair:null,
  activeBattle:null,battleSerial:0,settled:[],campaignWins,claimed:[],daily:createDailyObjectives(dayKeyRome(new Date(stamp)))};
}
export function normalizeProgression(value,now=Date.now()){
 if(!value||value.schema!==1||!Number.isSafeInteger(value.xp)||value.xp<0)throw Error('Salvataggio progressione non valido: non sovrascritto');
 const stamp=nowChecked(now),next=clone(value),cap=maxSharedIntegrity(playerLevelForXp(next.xp));
 next.integrity=integer(next.integrity,0,cap);
 next.battleSerial=integer(next.battleSerial);next.settled=Array.isArray(next.settled)?next.settled.filter(x=>typeof x==='string').slice(-512):[];
 next.claimed=Array.isArray(next.claimed)?[...new Set(next.claimed.filter(x=>typeof x==='string'))].slice(-4096):[];
 next.campaignWins=Object.fromEntries(Object.entries(next.campaignWins||{}).filter(([key,v])=>v===true&&/^[0-9]+:[0-9]+$/.test(key)));
 if(next.starterChoice!==null&&next.starterChoice!=='existing'&&!STARTER_DECKS[next.starterChoice])throw Error('Scelta iniziale non valida: conservata');
 if(next.activeBattle){
  const b=next.activeBattle;
  if(!Object.hasOwn(MOTHER_REPAIR_MINUTES,b.motherId)||!BATTLE_MODES.has(b.mode)||typeof b.token!=='string'||!Number.isFinite(b.startedAt))throw Error('Battaglia attiva non valida: conservata');
 }
 if(next.repair){
  const {motherId,startedAt,readyAt}=next.repair;
  if(!Object.hasOwn(MOTHER_REPAIR_MINUTES,motherId)||!Number.isFinite(startedAt)||!Number.isFinite(readyAt)||readyAt<startedAt)throw Error('Riparazione non valida: conservata');
  // User device clock moved backwards: preserve duration and clamp start, never
  // unlock early by resetting/reselecting another machine.
  if(startedAt>stamp)next.repair={motherId,startedAt:stamp,readyAt:stamp+repairDurationMs(motherId)};
  if(stamp>=next.repair.readyAt){next.repair=null;next.integrity=cap;}
 }
 const today=dayKeyRome(new Date(stamp));
 if(next.daily?.day!==today||!Array.isArray(next.daily.objectives)||next.daily.objectives.length!==3)next.daily=createDailyObjectives(today);
 else next.daily.objectives=next.daily.objectives.map(o=>{const q=quests[o.id];if(!q)throw Error('Contratto non valido: conservato');return {id:o.id,...q,progress:integer(o.progress,0,q.target),claimed:o.claimed===true};});
 return next;
}
export function readProgression(storage=globalThis.localStorage,{now=Date.now(),legacy={}}={}){
 const raw=storage?.getItem(OVERHAUL_PROGRESSION_KEY);
 if(raw==null)return createProgression({...legacy,now});
 return normalizeProgression(JSON.parse(raw),now);
}
export function writeProgression(state,storage=globalThis.localStorage,now=Date.now()){
 const safe=normalizeProgression(state,now);storage.setItem(OVERHAUL_PROGRESSION_KEY,JSON.stringify(safe));return safe;
}
export function chooseStarterDeck(state,inventory,id){
 if(state.starterChoice!=null)return {ok:false,reason:'Mazzo iniziale già selezionato',state,inventory};
 const grant=grantStarterDeck(inventory,id);return grant.ok?{...grant,state:{...state,starterChoice:id}}:{...grant,state};
}
export function adoptExistingStarter(state,deck,inventory){
 if(state.starterChoice!=null)return {ok:true,state};
 const error=validateOfficialDeck(deck,{owned:inventory?.owned});return error?{ok:false,state,reason:error}:{ok:true,state:{...state,starterChoice:'existing'}};
}
export function progressView(state,now=Date.now()){
 const s=normalizeProgression(state,now),xp=xpLevelProgress(s.xp);
 return {...xp,integrity:s.integrity,capacity:maxSharedIntegrity(xp.level),repair:s.repair,
  repairRemainingMs:s.repair?Math.max(0,s.repair.readyAt-now):0,activeBattle:s.activeBattle,
  lastUnlockedPlanet:lastUnlockedRegion(s.xp),portalRequirements:REGION_XP_REQUIREMENTS,daily:s.daily};
}
export function canBeginBattle(state,{motherId,mode='campaign',planetId,sectorLevel,now=Date.now()}={}){
 const s=normalizeProgression(state,now);
 if(!Object.hasOwn(MOTHER_REPAIR_MINUTES,motherId)||!BATTLE_MODES.has(mode))return {ok:false,reason:'Madre o modalità non valida',state:s};
 if(!s.starterChoice)return {ok:false,reason:'Scegli il mazzo iniziale',state:s};
 if(s.activeBattle)return {ok:false,reason:'Una battaglia è già aperta',state:s};
 if(s.repair||s.integrity<1)return {ok:false,reason:'Integrità esaurita: attiva/riprendi riparazione Hangar',state:s};
 if(CAMPAIGN_MODES.has(mode)){
  if(!regionUnlocked(s.xp,planetId))return {ok:false,reason:'Portale bloccato: XP insufficienti',state:s};
  const level=Number(sectorLevel);
  if(!Number.isInteger(level)||level<1||level>10)return {ok:false,reason:'Livello regione non valido',state:s};
  if(level>1&&!s.campaignWins[planetId+':'+(level-1)])return {ok:false,reason:'Completa prima il settore precedente',state:s};
 }
 return {ok:true,state:s};
}
export function beginProgressionBattle(state,options={}){
 const check=canBeginBattle(state,options);if(!check.ok)return check;
 const s=check.state,stamp=nowChecked(options.now??Date.now()),serial=s.battleSerial+1;
 const token='battle:'+serial+':'+stamp;
 const activeBattle={token,motherId:options.motherId,mode:options.mode||'campaign',planetId:options.planetId??null,sectorLevel:options.sectorLevel??null,startedAt:stamp,confirmed:false};
 return {ok:true,token,state:{...s,battleSerial:serial,integrity:s.integrity-1,activeBattle}};
}
export function confirmProgressionBattle(state,token){
 if(state.activeBattle?.token!==token)return {ok:false,state,reason:'Token non valido'};
 return {ok:true,state:{...state,activeBattle:{...state.activeBattle,confirmed:true}}};
}
// A launch failure BEFORE the real game is mounted refunds a token. Exits after
// confirmation count as a match spent and cannot be converted into free retries.
export function refundUnstartedBattle(state,token,now=Date.now()){
 const s=normalizeProgression(state,now);
 if(s.activeBattle?.token!==token||s.activeBattle.confirmed)return {ok:false,state:s,reason:'Battaglia già avviata o inesistente'};
 return {ok:true,state:{...s,activeBattle:null,integrity:Math.min(maxSharedIntegrity(playerLevelForXp(s.xp)),s.integrity+1),settled:[...s.settled,token].slice(-512)}};
}
const grantXp=(s,amount)=>{
 const oldCap=maxSharedIntegrity(playerLevelForXp(s.xp)),xp=Math.min(1e9,s.xp+integer(amount));
 const newCap=maxSharedIntegrity(playerLevelForXp(xp));
 // No repair bypass from levelling: if depleted, capacity growth waits for the repair.
 return {...s,xp,integrity:s.integrity>0&&!s.repair?Math.min(newCap,s.integrity+newCap-oldCap):s.integrity};
};
export function battleXpReward({mode='campaign',winner,rounds=0,firstVictory=false,sector=1,boss=false}={}){
 if(!BATTLE_MODES.has(mode))return 0;
 const played=integer(rounds,0,25);if(played<1)return 0;
 if(winner==='A')return mode==='pvp'?70+Math.min(20,played):50+Math.floor(integer(sector,1,120)/10)*3+(firstVictory?25:0)+(boss?45:0);
 return 10+Math.min(20,played*2);
}
function advanceDaily(s,b,result,telemetry){
 const won=result==='A',valid=integer(telemetry.rounds??telemetry.turnsElapsed)>0;
 if(!valid)return s.daily;
 const added={matches:1,campaign:CAMPAIGN_MODES.has(b.mode)?1:0,pvp:b.mode==='pvp'?1:0,wins:won?1:0,
  survival:won&&Number(telemetry.remainingHpPct)>=.65?1:0,damage:integer(telemetry.damageDealt,0,5000),rounds:integer(telemetry.rounds??telemetry.turnsElapsed,0,200)};
 return {...s.daily,objectives:s.daily.objectives.map(o=>({...o,progress:Math.min(o.target,o.progress+(added[o.id]||0))}))};
}
function startRepairIfExhausted(s,b,now){
 if(s.integrity>0)return s;
 const duration=repairDurationMs(b.motherId);
 return {...s,repair:{motherId:b.motherId,startedAt:now,readyAt:now+duration}};
}
export function completeProgressionBattle(state,token,{winner='draw',telemetry={},now=Date.now()}={}){
 let s=normalizeProgression(state,now);
 if(s.settled.includes(token))return {ok:false,state:s,reason:'Battaglia già regolata'};
 const b=s.activeBattle;if(!b||b.token!==token||!b.confirmed)return {ok:false,state:s,reason:'Battaglia non avviata o token non valido'};
 const result=['A','B','draw','player','enemy'].includes(winner)?winner:null;if(!result)return {ok:false,state:s,reason:'Esito non valido'};
 const who=result==='player'?'A':result==='enemy'?'B':result;
 const region=PHASE16A_CAMPAIGN_PLANETS.find(p=>p.id===Number(b.planetId)),sector=(region?(region.order-1)*10:0)+(Number(b.sectorLevel)||1);
 const winKey=b.planetId+':'+b.sectorLevel,firstVictory=CAMPAIGN_MODES.has(b.mode)&&who==='A'&&!s.campaignWins[winKey];
 const rounds=integer(telemetry.rounds??telemetry.turnsElapsed);
 const xpEarned=battleXpReward({mode:b.mode,winner:who,rounds,firstVictory,sector,boss:b.sectorLevel===10});
 if(CAMPAIGN_MODES.has(b.mode)&&who==='A'&&rounds>0)s.campaignWins={...s.campaignWins,[winKey]:true};
 s=grantXp(s,xpEarned);s.daily=advanceDaily(s,b,who,telemetry);
 s={...s,activeBattle:null,settled:[...s.settled,token].slice(-512)};
 s=startRepairIfExhausted(s,b,nowChecked(now));
 return {ok:true,state:s,xpEarned,firstVictory,bossVictory:firstVictory&&b.sectorLevel===10?b.planetId:null};
}
export function abandonProgressionBattle(state,token,now=Date.now()){
 let s=normalizeProgression(state,now);const b=s.activeBattle;if(!b||b.token!==token)return {ok:false,state:s,reason:'Battaglia inesistente'};
 if(!b.confirmed)return refundUnstartedBattle(s,token,now);
 s=startRepairIfExhausted({...s,activeBattle:null,settled:[...s.settled,token].slice(-512)},b,nowChecked(now));
 return {ok:true,state:s};
}
export function claimDailyReward(state,inventory,id,now=Date.now()){
 const s=normalizeProgression(state,now),o=s.daily.objectives.find(x=>x.id===id);
 if(!o||o.claimed||o.progress<o.target)return {ok:false,state:s,inventory,reason:'Obiettivo incompleto o già riscattato'};
 const key='daily:'+s.daily.day+':'+id;
 if(s.claimed.includes(key))return {ok:false,state:s,inventory,reason:'Ricompensa già riscattata'};
 const next=grantXp(s,o.xp);return {ok:true,state:{...next,claimed:[...next.claimed,key],daily:{...s.daily,objectives:s.daily.objectives.map(x=>x.id===id?{...x,claimed:true}:x)}},inventory:grantVirtualCredits(inventory,o.credits),xp:o.xp,credits:o.credits};
}
export function claimLevelReward(state,inventory,level,now=Date.now()){
 const s=normalizeProgression(state,now),r=LEVEL_CARD_REWARDS.find(x=>x.level===Number(level)),key='level:'+level;
 if(!r||playerLevelForXp(s.xp)<r.level||s.claimed.includes(key))return {ok:false,state:s,inventory,reason:'Ricompensa non disponibile'};
 const result=grantExclusiveCard(inventory,r.cardId,'reward');
 return result.ok?{...result,state:{...s,claimed:[...s.claimed,key]}}:{...result,state:s};
}
export function claimRegionChest(state,inventory,{planetId,sectorLevel,now=Date.now()}={}){
 const s=normalizeProgression(state,now),id=Number(planetId),local=Number(sectorLevel),key='chest:'+id+':'+local;
 if(!regionUnlocked(s.xp,id)||![3,6,9].includes(local)||!s.campaignWins[id+':'+local]||s.claimed.includes(key))return {ok:false,state:s,inventory,reason:'Forziere non disponibile'};
 if(local===3){
  const reward=SECRET_REGION_CARD_REWARDS[id];if(!reward)return {ok:false,state:s,inventory,reason:'Regione inesistente'};
  const grant=grantExclusiveCard(inventory,reward.cardId,'hidden');return grant.ok?{...grant,state:{...s,claimed:[...s.claimed,key]}}:{...grant,state:s};
 }
 const credits=local===6?90:140;
 return {ok:true,state:{...s,claimed:[...s.claimed,key]},inventory:grantVirtualCredits(inventory,credits),credits,cards:[]};
}
export function claimBossCard(state,inventory,planetId,now=Date.now()){
 const s=normalizeProgression(state,now),id=Number(planetId),key='boss:'+id,cardId='boss-character-'+id;
 if(!s.campaignWins[id+':10']||!OFFICIAL_CARD_BY_ID[cardId]||s.claimed.includes(key))return {ok:false,state:s,inventory,reason:'Boss non sconfitto o ricompensa già riscattata'};
 const result=grantExclusiveCard(inventory,cardId,'boss');return result.ok?{...result,state:{...s,claimed:[...s.claimed,key]}}:{...result,state:s};
}
