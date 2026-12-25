import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PREBOSS_CARDS} from './overhaul/prebossCatalog.js';
import {CAMPAIGN_ENCOUNTER_MOTHERS} from './overhaul/campaignEncounterMothers.js';
import {APPROVED_TEN_GUARDIAN_ROSTER} from './officialBossMotherShips.js';
import {APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT,SUPPORT_MODEL_BY_SHIP_ID} from './fleetNext/supportModelRegistry.js';
import {SHIP_RARITIES} from './fleetNext/shipRarity.js';
import {prebossSprite25D,supportSprite25D} from './fleet25dPresentation.js';
import {machineVisualMobility,machineWearRatio,machineWearStage,machineFootprintVars,footprintForMachineArt} from './machineGroundPresentation.js';
const floatingPb=new Set(['NPC-01-03','NPC-02-03','NPC-02-05','NPC-03-01','NPC-04-04','NPC-05-02','NPC-09-04','NPC-09-02','NPC-09-08','NPC-10-02','NPC-03-06','NPC-04-05','NPC-09-05']);
const groundedGuardian=new Set(['N00','C01','L01','L03']);
const allPaths=new Set();
test('40 Guardian editions use reviewed family mobility; no humanoid feet can hover',()=>{
 let count=0;for(const g of APPROVED_TEN_GUARDIAN_ROSTER)for(const r of SHIP_RARITIES){assert.equal(machineVisualMobility('mother',g.motherId),groundedGuardian.has(g.motherId)?'grounded':'airborne',`${g.motherId}/${r}`);count++}assert.equal(count,40);
});
test('30 unique preboss, 108 encounter aliases, correct ground/air: skids are not wings',()=>{
 for(const c of PREBOSS_CARDS){const mobility=floatingPb.has(c.modelId)?'airborne':'grounded';assert.equal(machineVisualMobility('mother',c.id),mobility);for(const side of ['enemy','player']){const p=prebossSprite25D(c.id,c.rarity,side);assert.equal(p.mobility,mobility);assertFoot(p.art)}}
 for(const e of CAMPAIGN_ENCOUNTER_MOTHERS){assert.equal(machineVisualMobility('mother',e.id),floatingPb.has(e.modelId)?'airborne':'grounded');}
 assert.equal(machineVisualMobility('mother','NPC-06-04',{resolved:true}),'grounded');
});
test('28 active support rarities and legacy aliases use exact silhouettes',()=>{
 let count=0;for(const id of Object.values(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT))for(const r of SHIP_RARITIES.slice(SHIP_RARITIES.indexOf(SUPPORT_MODEL_BY_SHIP_ID[id].rarita))){const expected=['N00','C03'].includes(id)?'airborne':'grounded';for(const side of ['enemy','player']){const p=supportSprite25D(id,r,'support-model-'+id.toLowerCase(),side);assert.equal(p.mobility,expected);assertFoot(p.art)}count++;}assert.equal(count,28);assert.equal(allPaths.size,116);
 assert.equal(machineVisualMobility('support','E02'),'grounded');assert.equal(machineVisualMobility('support','R04'),'airborne');
});
function assertFoot(art){const a=footprintForMachineArt(art);assert.ok(a.transparent,art);assert.ok(a.aspect>0);assert.ok(a.right>a.left&&a.bottom>a.top&&a.footRight>a.footLeft,art);for(const n of [a.left,a.right,a.top,a.bottom,a.footLeft,a.footRight])assert.ok(n>=0&&n<=1);const v=machineFootprintVars(a);assert.ok(v['--machine-anchor-y'].endsWith('%'));allPaths.add(art);const remote=footprintForMachineArt('https://raw.githubusercontent.com/o/r/pin/public'+art);assert.deepEqual(a,remote);}
test('HP deterioration thresholds and graceful invalid values, no state writes',()=>{for(const [hp,stage] of [[100,'100'],[76,'100'],[75,'75'],[26,'75'],[25,'25'],[1,'25'],[0,'0'],[-2,'0']])assert.equal(machineWearStage(hp,100),stage);assert.equal(machineWearStage(100,0),'100');assert.equal(machineWearRatio(75,100),.25);assert.equal(machineWearRatio(25,100),.75);assert.equal(machineWearRatio(0,100),1);});
test('future fusion sprite footprint contract and opaque fallback use single ground shadow',()=>{const anchor={aspect:1.32,left:.08,right:.91,top:.12,bottom:.93,footLeft:.2,footRight:.8};const a=footprintForMachineArt('/some-fusion.webp',anchor);assert.equal(a.transparent,true);assert.equal(a.aspect,1.32);assert.equal(footprintForMachineArt('/legacy.svg').transparent,false);const css=readFileSync(new URL('./FleetSprite25D.css',import.meta.url),'utf8');assert.match(css,/data-sprite-mobility="airborne"\]:not\(\[data-sprite-wear="0"\]\)/);assert.match(css,/machine-shadow-hover/);assert.doesNotMatch(css,/drop-shadow/);});
