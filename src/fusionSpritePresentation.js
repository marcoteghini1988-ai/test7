import {APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT} from './fleetNext/supportModelRegistry.js';
import {FUSION_PAIR_CARDS,FUSION_PAIR_BY_ID,fusionPairId,fusionPairArtPath} from './fleetNext/fusionShipCards.js';
import manifest from './fusionSpriteManifest.json' with {type:'json'};

// Only pairs involving the ten obtainable support families are enabled for
// the new board presentation. Reserved/legacy fusion mechanics remain untouched.
const activeModels=new Set(Object.values(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT));
export const ACTIVE_FUSION_PAIRS=Object.freeze(FUSION_PAIR_CARDS.filter(card=>card.pair.every(id=>activeModels.has(id))));
const activePairs=new Set(ACTIVE_FUSION_PAIRS.map(card=>card.id));
if(activeModels.size!==10||ACTIVE_FUSION_PAIRS.length!==55)throw Error('Incomplete active Fusion catalog');
const shaValid=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const coordsValid=(bbox,size)=>Array.isArray(bbox)&&bbox.length===4&&bbox.every(Number.isFinite)&&bbox[0]>=0&&bbox[1]>=0&&bbox[2]>bbox[0]&&bbox[3]>bbox[1]&&bbox[2]<=size[0]&&bbox[3]<=size[1];
const viewValid=v=>v&&['front','rear'].includes(v.side)&&shaValid(v.sha256)&&Number.isSafeInteger(v.bytes)&&v.bytes>0&&Array.isArray(v.size)&&v.size.length===2&&v.size.every(n=>Number.isSafeInteger(n)&&n>0)&&coordsValid(v.bbox,v.size);
export function createFusionSpriteRegistry(rows){
 const result=Object.create(null),hashes=new Set();
 for(const row of rows){
  const card=FUSION_PAIR_BY_ID[row?.cardId];
  if(!card||!activePairs.has(card.id)||card.pairKey!==row.pairKey||result[card.id])throw Error('Unknown or duplicate active Fusion: '+row?.cardId);
  if(!['airborne','grounded'].includes(row.mobility)||!Array.isArray(row.sprites)||row.sprites.length!==2||!row.sprites.every(viewValid))throw Error('Invalid Fusion sprite manifest: '+card.id);
  const front=row.sprites.find(v=>v.side==='front'),rear=row.sprites.find(v=>v.side==='rear');
  if(!front||!rear||front.sha256===rear.sha256||hashes.has(front.sha256)||hashes.has(rear.sha256))throw Error('Fusion sprite views must be unique: '+card.id);
  hashes.add(front.sha256);hashes.add(rear.sha256);
  result[card.id]=Object.freeze({pairKey:card.pairKey,mobility:row.mobility,front:Object.freeze({...front}),rear:Object.freeze({...rear})});
 }
 return Object.freeze(result);
}
export const FUSION_SPRITE_REGISTRY=createFusionSpriteRegistry(manifest);
export function fusionSprite25D(escort,side,root='/assets',registry=FUSION_SPRITE_REGISTRY){
 if(!escort?.fused||escort.counterClone||!activePairs.has(escort.fusionPairCardId)||!['enemy','player'].includes(side))return null;
 const card=FUSION_PAIR_BY_ID[escort.fusionPairCardId],models=escort.fusionModelIds;
 // A valid prepared fusion has exactly two source identities (self-fusion
 // includes the same model twice); don't accept a stale/mismatched pair id.
 if(!Array.isArray(models)||models.length!==2||fusionPairId(...models)!==card.id)return null;
 const entry=registry[card.id];if(!entry)return null;
 const view=side==='enemy'?'front':'rear',meta=entry[view];if(!meta)return null;
 const [w,h]=meta.size,scale=1/Math.max(w,h);
 const [x0,y0,x1,y1]=meta.bbox;
 const foot=(1-h*scale)/2+y1*scale;
 const anchor=Object.freeze({aspect:w/h,left:x0/w,right:x1/w,top:y0/h,bottom:y1/h,footLeft:(meta.footprint?.[0]??x0)/w,footRight:(meta.footprint?.[1]??x1)/w});
 return Object.freeze({anchor,art:root.replace(/\/+$/,'')+'/fusion-pair-sprites/'+card.pairKey+'/'+view+'.webp',fallbackArt:fusionPairArtPath(card.id),mobility:entry.mobility,pairKey:card.pairKey,foot,view});
}
