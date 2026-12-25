import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync} from 'node:fs';
import {ACTIVE_FUSION_PAIRS,createFusionSpriteRegistry,FUSION_SPRITE_REGISTRY,fusionSprite25D} from './fusionSpritePresentation.js';
import {FUSION_PAIR_CARDS,FUSION_CARD_ID,fusionPairArtPath,fusionPairId} from './fleetNext/fusionShipCards.js';
import {APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT,RESERVED_CAMPAIGN_SUPPORT_MODELS} from './fleetNext/supportModelRegistry.js';
import {supportModelIdFor} from './fleetNext/supportCatalog.js';
import {createFleetNextBattle,playImmediateFleetCard} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {escortArtwork,fusedEscortArtwork} from './fleetBattleModels.js';
import {escortSprite25D,spriteWearStage} from './fleet25dPresentation.js';

// Synthetic metadata for mapping tests only; never served as art or registered
// in the production manifest. Real sprites are verified separately below.
const fakeSha=s=>createHash('sha256').update(s).digest('hex');
const sampleMetadata=(card,mobility='grounded')=>({cardId:card.id,pairKey:card.pairKey,mobility,sprites:['front','rear'].map(side=>({side,sha256:fakeSha(card.id+side),bytes:1000,size:[768,768],bbox:[80,70,688,697]}))});
const registry=createFusionSpriteRegistry(ACTIVE_FUSION_PAIRS.map((card,i)=>sampleMetadata(card,i%2?'airborne':'grounded')));
const makeEscort=card=>({fused:true,fusionPairCardId:card.id,fusionModelIds:card.pair,shipModelId:card.pair[0],supportRarity:'Leggendaria'});

test('91 catalog cards, only the 55 pairs from 10 approved support families (10 self, 45 cross)',()=>{
 assert.equal(FUSION_PAIR_CARDS.length,91);assert.equal(ACTIVE_FUSION_PAIRS.length,55);assert.equal(ACTIVE_FUSION_PAIRS.filter(c=>c.pair[0]===c.pair[1]).length,10);
 const active=new Set(Object.values(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT));assert.equal(active.size,10);
 for(const c of FUSION_PAIR_CARDS){const expected=c.pair.every(id=>active.has(id));assert.equal(ACTIVE_FUSION_PAIRS.includes(c),expected);assert.equal(Boolean(fusionSprite25D(makeEscort(c),'enemy','/assets',registry)),expected);}
 assert.equal(FUSION_PAIR_CARDS.filter(c=>c.pair.some(id=>RESERVED_CAMPAIGN_SUPPORT_MODELS.includes(id))).length,36);
});
for(const card of ACTIVE_FUSION_PAIRS)test(card.pairKey+' canonical front/rear routes, stable fallback, order independent',()=>{
 const e=makeEscort(card),base='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+'a'.repeat(40)+'/public/assets/';
 for(const [side,view] of [['enemy','front'],['player','rear']]){const p=fusionSprite25D(e,side,base,registry);assert.equal(p.art,base+'fusion-pair-sprites/'+card.pairKey+'/'+view+'.webp');assert.equal(p.view,view);assert.equal(p.mobility,registry[card.id].mobility);assert.equal(p.fallbackArt,fusionPairArtPath(card.id));assert.ok(Math.abs(p.foot-697/768)<1e-12);assert.deepEqual(p,fusionSprite25D({...e,fusionModelIds:[...e.fusionModelIds].reverse()},side,base,registry));}
 assert.notEqual(fusionSprite25D(e,'enemy','/assets',registry).art,fusionSprite25D(e,'player','/assets',registry).art);
 assert.equal(escortArtwork(e,'enemy'),fusionPairArtPath(card.id));assert.equal(escortArtwork(e,'player'),fusionPairArtPath(card.id));assert.equal(fusedEscortArtwork(e,'enemy'),null);assert.equal(escortSprite25D(e,'enemy'),null);
 for(const invalid of [{...e,fused:false},{...e,counterClone:true},{...e,fusionPairCardId:'fusion-ship-universal'},{...e,fusionModelIds:['N00','L04']}])assert.equal(fusionSprite25D(invalid,'enemy','/assets',registry),null);
 assert.equal(fusionSprite25D(e,'unknown','/assets',registry),null);assert.equal(fusionSprite25D(e,'enemy','/assets',{}),null);
});
test('reject malformed, reserved, repeated and duplicate view metadata; missing manifests keep historical path',()=>{
 let c=ACTIVE_FUSION_PAIRS[0],row=sampleMetadata(c);
 assert.throws(()=>createFusionSpriteRegistry([row,row]),/duplicate/);
 assert.throws(()=>createFusionSpriteRegistry([{...row,pairKey:'wrong'}]),/Unknown/);
 assert.throws(()=>createFusionSpriteRegistry([{...row,mobility:'oscillating'}]),/Invalid/);
 assert.throws(()=>createFusionSpriteRegistry([{...row,sprites:[row.sprites[0],row.sprites[0]]}]),/unique/);
 assert.throws(()=>createFusionSpriteRegistry([sampleMetadata(FUSION_PAIR_CARDS.find(x=>!ACTIVE_FUSION_PAIRS.includes(x)))]),/Unknown/);
});
test('All 55 actual prepared Fusion actions retain gameplay and map by canonical pair on each side',()=>{
 for(const c of ACTIVE_FUSION_PAIRS){const [primary,donor]=c.pair;
  const roster=[primary,primary==='N00'?'C01':'N00'].map((m,slot)=>({id:supportModelIdFor(m),instanceId:'fusion-qa'+slot,slot,rarita:'Leggendaria',level:1}));
  const plan={slot:0,instanceId:'fusion-qa0',primary,donor,pairId:c.id};
  const initial=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',supportRosterA:roster,supportRosterB:roster,preparedFusionsA:[plan],preparedFusionsB:[plan],fusionUnlockedA:[primary,donor],fusionUnlockedB:[primary,donor],seed:4032});
  for(const [who,side] of [['A','player'],['B','enemy']]){const b=structuredClone(initial);b.turn=who;b.sides[who].hand=[FUSION_CARD_ID,c.id];let before=b.sides[who].escorts[0];before.hp=Math.max(1,before.maxHp-3);const stats=[before.hp,before.maxHp],otherBefore=structuredClone(b.sides[who].escorts[1]);const r=playImmediateFleetCard(b,who,0,{},1000);assert.ok(r.ok,c.id+': '+r.reason);const after=r.battle.sides[who].escorts[0];assert.deepEqual([after.hp,after.maxHp],stats,c.id);assert.equal(after.fusionPairCardId,c.id);assert.deepEqual(r.battle.sides[who].escorts[1],otherBefore);assert.ok(fusionSprite25D(after,side,'/assets',registry),c.id);assert.equal(r.battle.turn,who);assert.equal(r.battle.deadlineMs,b.deadlineMs);}
 }
});
test('Real registered assets are exact, distinct WebP and local fallback paths remain available',()=>{
 assert.equal(Object.keys(FUSION_SPRITE_REGISTRY).length,55,'all active pair assets must be installed before release'); const seen=new Set();for(const [id,p] of Object.entries(FUSION_SPRITE_REGISTRY))for(const side of ['front','rear']){
  const meta=p[side],file='public/assets/fusion-pair-sprites/'+p.pairKey+'/'+side+'.webp';assert.ok(existsSync(file),file);const data=readFileSync(file);assert.equal(data.length,meta.bytes);assert.equal(createHash('sha256').update(data).digest('hex'),meta.sha256);assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');assert.ok(!seen.has(meta.sha256));seen.add(meta.sha256);assert.ok(existsSync('public'+fusionPairArtPath(id)));}
 assert.equal(seen.size,Object.keys(FUSION_SPRITE_REGISTRY).length*2);
});
test('Wear thresholds, no generic fused renderer crossover, old effects remain routed',()=>{
 for(const [hp,expected] of [[100,'100'],[76,'100'],[75,'75'],[26,'75'],[25,'25'],[1,'25'],[0,'0']])assert.equal(spriteWearStage(hp,100),expected);
 const board=readFileSync('src/OfficialFleetBattle3D.jsx','utf8'),hangar=readFileSync('src/overhaul/VillagePanels.jsx','utf8'),css=readFileSync('src/FusionSprite25D.css','utf8'),component=readFileSync('src/FusionSprite25D.jsx','utf8');
 assert.match(board,/fusion25D=fusionSprite25D\(escort,side,ASSET_ROOT\)/);assert.match(board,/fusion25D\?<FusionSprite25D/);assert.doesNotMatch(hangar,/FusionSprite25D|fusionSprite25D/);assert.match(board,/fusedEscortArtwork\(escort,side,ASSET_ROOT\)/);
 assert.match(component,/status!=='ready'&&<img className="f3d-escort-hull fusion25d-fallback"/);assert.match(component,/onError=\{\(\)=>setStatus\('error'\)\}/);assert.doesNotMatch(component,/Fleet3DModelSlot/);assert.match(component,/FleetGroundedSprite/);assert.doesNotMatch(css,/fusion25d-shadow/);const common=readFileSync('src/FleetSprite25D.css','utf8');assert.match(common,/mask:var\(--sprite-mask\)/);assert.match(common,/data-sprite-mobility="airborne"/);assert.match(common,/data-sprite-wear="0"/);
});
