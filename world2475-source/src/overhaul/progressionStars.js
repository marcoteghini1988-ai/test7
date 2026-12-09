// Three independent stars are earned only for the actual canonical encounter.
// Replay unions true flags, never transfers or increments previous stars.
import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
export const canonicalStarKey=(planetId,sectorLevel)=>PHASE16A_CAMPAIGN_PLANETS.some(p=>p.id===Number(planetId))&&Number.isInteger(Number(sectorLevel))&&Number(sectorLevel)>=1&&Number(sectorLevel)<=10?Number(planetId)+':'+Number(sectorLevel):null;
export function normalizeCampaignStars(raw={},wins={}){
 const stars={};
 for(const p of PHASE16A_CAMPAIGN_PLANETS)for(let l=1;l<=10;l++){
  const key=canonicalStarKey(p.id,l),old=raw[key]??raw['P'+p.id+'_L'+l];
  const flags=Array.isArray(old)?[old[0]===true,old[1]===true,old[2]===true]:[false,false,false];
  if(wins[key]===true||flags[1]||flags[2])flags[0]=true;
  if(flags.some(Boolean))stars[key]=flags;
 }
 return stars;
}
export function campaignStarsWon(stars,planetId,sectorLevel,telemetry,winner){
 const key=canonicalStarKey(planetId,sectorLevel);
 if(!key||winner!=='A'||!(Number(telemetry.rounds??telemetry.turnsElapsed)>0))return {stars,newStars:[false,false,false],count:0};
 const previous=stars[key]||[false,false,false],earned=[true,telemetry.allMotherComponentsIntact===true,Number.isFinite(Number(telemetry.motherHpPct))&&Number(telemetry.motherHpPct)>=.5];
 const newStars=earned.map((v,i)=>v&&!previous[i]),next=previous.map((v,i)=>v||earned[i]);
 return {stars:{...stars,[key]:next},newStars,count:newStars.filter(Boolean).length};
}
export const totalCampaignStars=stars=>Object.values(normalizeCampaignStars(stars)).reduce((s,flags)=>s+flags.filter(Boolean).length,0);
export const MAX_CAMPAIGN_STARS=PHASE16A_CAMPAIGN_PLANETS.length*10*3;
export const regionStarRows=(stars,planetId)=>Array.from({length:10},(_,i)=>({level:i+1,stars:stars[canonicalStarKey(planetId,i+1)]||[false,false,false]}));
export const regionStarTotal=(stars,planetId)=>regionStarRows(stars,planetId).reduce((s,r)=>s+r.stars.filter(Boolean).length,0);
