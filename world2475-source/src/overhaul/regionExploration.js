import {EXPLORATION_RELICS,regionExplorationRequirements,recoveredRelics} from './explorationCampaign.js';
import {worldWaypoints,worldRegion} from './worldCatalog.js';
// Environmental traversal is entirely separate from battle cards, stats and turn effects.
// Gates lie on existing canonical paths; the last Guardian requires all eleven preceding powers.
export function regionGatesFor(planetId){
 const region=worldRegion(planetId),relics=regionExplorationRequirements(planetId);if(!region||!relics.length)return [];
 const route=[{x:0,z:13},...worldWaypoints(region.id)];
 return relics.map((relic,i)=>{
  const segment=relics.length===1?0:Math.min(9,i),a=route[segment],b=route[segment+1],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len;
  const f=relics.length===1?.55:i===9?.32:i===10?.72:.5,x=a.x+dx*f,z=a.z+dz*f,approach=Math.min(1.4,len*f*.82);
  return Object.freeze({id:`relic:${region.id}:${i+1}`,planetId:region.id,index:i+1,requiredBeforeSector:relics.length===1?1:Math.min(10,i+1),shipId:relic.shipId,relic,power:relic.power,element:relic.element,x,z,walkX:x-ux*approach,walkZ:z-uz*approach,ux,uz,labelY:2.2});
 });
}
export function normalizeRegionGates(raw){
 const valid={};if(!raw||typeof raw!=='object')return valid;
 for(const r of EXPLORATION_RELICS){const total=regionGatesFor(r.planetId).length,source=Array.isArray(raw[String(r.planetId)])?new Set(raw[String(r.planetId)].filter(Number.isInteger)):new Set(),prefix=[];for(let n=1;n<=total&&source.has(n);n++)prefix.push(n);if(prefix.length)valid[String(r.planetId)]=prefix;}
 return valid;
}
export function regionGateStatus(progress={},planetId){
 const gates=regionGatesFor(planetId),stored=new Set(normalizeRegionGates(progress.journal?.regionGates)[String(planetId)]||[]),owned=new Set(recoveredRelics(progress.campaignWins,progress.campaignStars).map(r=>r.shipId));
 // Preserve historical saves: a won encounter proves all gates up to that encounter were crossed.
 let highest=0;for(let n=1;n<=10;n++)if(progress.campaignWins?.[`${planetId}:${n}`]||progress.campaignStars?.[`${planetId}:${n}`]?.[0]||progress.campaignStars?.[`P${planetId}_L${n}`]?.[0])highest=n;
 const passed=[];for(const g of gates){if(stored.has(g.index)||highest>=g.requiredBeforeSector)passed.push(g.index);else break;}
 const next=gates[passed.length]||null;return {gates,passed,next,unlocked:gates.length===passed.length,canActivate:!!next&&owned.has(next.shipId),recovered:owned};
}
export function regionGateReadyForSector(progress,planetId,sectorLevel){const s=regionGateStatus(progress,planetId);return s.gates.every(g=>g.requiredBeforeSector>sectorLevel||s.passed.includes(g.index));}
export function useRegionRelic(progress,planetId,gateIndex,shipId){const s=regionGateStatus(progress,planetId);if(!s.next||s.next.index!==gateIndex||s.next.shipId!==shipId||!s.canActivate)return {ok:false,progress};const regionGates=normalizeRegionGates(progress.journal?.regionGates);regionGates[String(planetId)]=[...s.passed,gateIndex];return {ok:true,progress:{...progress,journal:{...progress.journal,regionGates}},gate:s.next};}
export function closedRegionGateBlocks(x,z,gates=[],passed=[]){return gates.some(g=>{if(passed.includes(g.index))return false;const dx=x-g.x,dz=z-g.z,along=dx*g.ux+dz*g.uz,across=dx*g.uz-dz*g.ux;return Math.abs(along)<.38&&Math.abs(across)<2.65;});}
