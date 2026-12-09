import {finalCampaignTerritory,finalBoundaryBlocks} from './finalTerritoryTopology.js';
import {territoryReviewLayout,territoryReviewWalkable,TERRITORY_REVIEW_BOUNDS} from './territoryReviewLayout.js';
import {regionGatesFor} from './regionExploration.js';
import {worldRoute} from './worldNavigation.js';

// The first eleven settlements use precisely the authored review map. Each
// later region has a real entrance chokepoint; the final 11-relic settlement
// is kept separate until its multi-gate topography is fully authored/tested.
export function expandedCampaignLayout(planetId,{includeFinal=true}={}){
 if(Number(planetId)===20&&!includeFinal)return null;
 const raw=territoryReviewLayout(Number(planetId));if(!raw)return null;
 if(Number(planetId)===20)return finalCampaignTerritory(raw,regionGatesFor(planetId));
 if(!regionGatesFor(planetId).length)return {...raw,gateBoundary:null};
 return {...raw,gateBoundary:{x:0,z:15.65,halfDepth:.62,openingHalfWidth:1.85}};
}
export function expandedCampaignGates(planetId,layout=expandedCampaignLayout(planetId)){
 if(layout?.gates)return layout.gates;
 const original=regionGatesFor(planetId);
 if(!layout?.gateBoundary)return original;
 const {x,z}=layout.gateBoundary;
 return original.map(g=>({...g,x,z,walkX:x,walkZ:z+1.5,ux:0,uz:-1}));
}
export function expandedCampaignWalkable(layout,passed,treasure,x,z){
 if(!territoryReviewWalkable(layout,x,z)||finalBoundaryBlocks(layout,passed,x,z))return false;
 const b=layout.gateBoundary;
 if(b&&Math.abs(z-b.z)<b.halfDepth&&(Math.abs(x-b.x)>=b.openingHalfWidth||!passed.includes(1)))return false;
 if(treasure&&!treasure.status?.opened&&Math.hypot(x-treasure.x,z-treasure.z)<=.47)return false;
 return true;
}
export function expandedCampaignNavigation(layout,{passed=[],treasureBlock=null}={}){
 const walkable=(x,z)=>expandedCampaignWalkable(layout,passed,treasureBlock,x,z);
 return {walkable,routeFor:(a,b)=>worldRoute(a,b,walkable,TERRITORY_REVIEW_BOUNDS)};
}
// Authored-map positions for clues and chests, preserving the existing
// discovery IDs, exact relic ownership rules and reward ledger.
function pickLocation(layout,anchor,offsets,blocked=[]){
 const walk=(x,z)=>expandedCampaignWalkable(layout,[1],null,x,z);
 for(const [dx,dz] of offsets){
  const x=anchor.x+dx,z=anchor.z+dz;
  if(!walk(x,z)||blocked.some(p=>Math.hypot(x-p.x,z-p.z)<1.4))continue;
  return {x,z};
 }
 return null;
}
const offsets=[[2.1,1.4],[-2.1,1.4],[2.2,-1.4],[-2.2,-1.4],[0,2.6],[0,-2.6],[3.5,0],[-3.5,0]];
export function expandedDiscoveryLayout(planetId){
 const l=expandedCampaignLayout(planetId);if(!l)return null;
 const witnesses=l.encounters,blocked=witnesses.map(p=>({x:p.x,z:p.z+1}));
 const map=pickLocation(l,witnesses[2],offsets,blocked);
 const testimony=pickLocation(l,witnesses[0],offsets,blocked);
 const chest=pickLocation(l,witnesses[6],offsets,[...blocked,...(map?[map]:[])]);
 let approach=null;
 if(chest)for(const [dx,dz] of [[0,1.1],[1.1,0],[-1.1,0],[0,-1.1]])if(expandedCampaignWalkable(l,[1],null,chest.x+dx,chest.z+dz)){approach={x:chest.x+dx,z:chest.z+dz};break;}
 return {map,testimony,chest,approach};
}
