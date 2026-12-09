import {expandedDiscoveryLayout} from './expandedCampaignRegion.js';
import {EXPLORATION_RELICS,explorationRelic,recoveredRelics} from './explorationCampaign.js';
import {worldWaypoints} from './worldCatalog.js';
const base={planetId:0,shipId:'L03',sectorLevel:0,x:-10.0,z:11.7,walkX:-10.0,walkZ:10.6};
export function hiddenTreasureSpec(planetId){
 if(Number(planetId)===0)return {...base,relic:explorationRelic(base.shipId)};
 const i=EXPLORATION_RELICS.findIndex(r=>r.planetId===Number(planetId));if(i<0)return null;
 const r=EXPLORATION_RELICS[Math.min(i+1,11)],w=worldWaypoints(Number(planetId)),a=w[5],b=w[6],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
 const e=expandedDiscoveryLayout(planetId);return {planetId:Number(planetId),shipId:r.shipId,relic:r,sectorLevel:7,x:e?.chest?.x??b.x+dz/l*1.18,z:e?.chest?.z??b.z-dx/l*1.18,walkX:e?.approach?.x??b.x+dz/l*.55,walkZ:e?.approach?.z??b.z-dx/l*.55};
}
export function hiddenTreasureStatus(progress,planetId){const spec=hiddenTreasureSpec(planetId),j=progress?.journal||{},known=!!spec&&j.treasureMaps?.includes(spec.planetId),claimed=!!spec&&j.treasureChests?.includes(spec.planetId),opened=!!spec&&j.treasureOpened?.includes(spec.planetId),owned=recoveredRelics(progress?.campaignWins,progress?.campaignStars).some(r=>r.shipId===spec?.shipId);return{spec,known:Boolean(known),claimed:Boolean(claimed),opened:Boolean(opened),canOpen:Boolean(known&&!claimed&&!opened&&owned),canClaim:Boolean(known&&!claimed&&opened)};}
export function useHiddenTreasureRelic(progress,planetId,shipId){const s=hiddenTreasureStatus(progress,planetId);if(!s.canOpen||s.spec.shipId!==shipId)return{ok:false,progress};return{ok:true,progress:{...progress,journal:{...progress.journal,treasureOpened:[...(progress.journal.treasureOpened||[]),s.spec.planetId]}}};}
export function hiddenTreasureDiscovery(progress,planetId){const status=hiddenTreasureStatus(progress,planetId);if(!status.known)return[];const d=status.spec,dx=d.x-d.walkX,dz=d.z-d.walkZ,l=Math.hypot(dx,dz)||1;return [{...d,status,id:'treasure:'+d.planetId,kind:'treasure',index:1,power:d.relic.power,ux:dx/l,uz:dz/l,labelY:1.5,hiddenDiscovery:true}];}
