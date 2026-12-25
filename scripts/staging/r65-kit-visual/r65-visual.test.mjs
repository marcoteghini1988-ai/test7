import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {kitMachineVisual65} from '../../../src/overhaul/kitMachineVisual65.js';
import {trialMachineEditions62} from '../../../src/overhaul/stagingMachineOwnership62.js';
import {supportDefinition} from '../../../src/fleetNext/supportCatalog.js';
import {supportSprite25D,prebossSprite25D} from '../../../src/fleet25dPresentation.js';
import {escortArtwork} from '../../../src/fleetBattleModels.js';
import {motherMachineBattleArt} from '../../../src/motherMachineArt.js';
import {officialMachineModelPath} from '../../../src/overhaul/officialMachineModels.js';
const root='/assets';
const exists=v=>{const p=v.glb||v.art;assert.ok(p&&p.startsWith('/'),p);assert.ok(existsSync(new URL('../../../public'+p,import.meta.url)),p);};
test('all 92 official trial editions use the same exact art/model branch as the native workshop',()=>{
 const {guardian,preboss,support}=trialMachineEditions62();assert.deepEqual([guardian.length,preboss.length,support.length],[34,30,28]);
 for(const [id,rarita] of guardian){const v=kitMachineVisual65('mother',{shipId:id,rarita},root);assert.ok(v,id+' '+rarita);assert.equal(v.id,id);assert.equal(v.rarity,rarita);assert.equal(v.mode,'model');assert.equal(v.glb,officialMachineModelPath('mother',id,rarita,root));assert.ok(v.glb.endsWith(id+'-'+rarita+'.glb'));assert.equal(v.art,motherMachineBattleArt(id,rarita,'enemy',root));exists(v);}
 for(const [id,rarita] of preboss){const v=kitMachineVisual65('mother',{shipId:id,rarita},root);const expected=prebossSprite25D(id,rarita,'enemy',root);assert.ok(expected,id);assert.equal(v.mode,'sprite');assert.equal(v.glb,null);assert.equal(v.art,expected.art);assert.equal(v.id,id);assert.equal(v.rarity,rarita);exists(v);}
 for(const [supportId,rarita] of support){const id=supportDefinition(supportId).shipModelId;const v=kitMachineVisual65('support',{supportId,rarita},root);const expected=supportSprite25D(id,rarita,supportId,'enemy',root);assert.ok(expected,supportId+' '+rarita);assert.equal(v.mode,'sprite');assert.equal(v.glb,null);assert.equal(v.art,expected.art);assert.equal(v.art,escortArtwork({shipModelId:id,supportRarity:rarita},'enemy',root));assert.equal(v.id,id);assert.equal(v.rarity,rarita);exists(v);}
});
test('no default common art for higher rarity, and no fabricated invalid edition',()=>{
 const id='support-model-n00',paths=['Comune','Rara','Epica','Leggendaria'].map(rarita=>kitMachineVisual65('support',{supportId:id,rarita}).art);
 assert.equal(new Set(paths).size,4);assert.match(paths[3],/legendary-front\.webp$/);assert.notEqual(paths[3],supportDefinition(id).visual);
 assert.equal(kitMachineVisual65('support',{supportId:'support-model-r01',rarita:'Comune'}),null);
 assert.equal(kitMachineVisual65('mother',{shipId:'missing',rarita:'Leggendaria'}),null);
 assert.equal(kitMachineVisual65('support',{supportId:id,rarita:'Unknown'}),null);
 const [shipId,rarita]=trialMachineEditions62().preboss[0];assert.equal(kitMachineVisual65('mother',{shipId,rarita:rarita==='Epica'?'Comune':'Leggendaria'}),null);
});
test('actual kit uses resolver for rendering and fallback, and keys canvas by exact identity',()=>{
 const s=readFileSync(new URL('../../../src/overhaul/Kit40Machines.jsx',import.meta.url),'utf8');const a=s.slice(s.indexOf('export function kit40MachineArt'),s.indexOf('function RepairEmblem'));
 assert.match(a,/kitMachineVisual65\(kind,unit,ASSET_ROOT\)/);assert.match(a,/kitMachineVisual65\(kind,c,ASSET_ROOT\)/);assert.match(a,/mode==='model'/);assert.match(a,/key=\{key\} kind=\{kind\} id=\{id\} rarity=\{rarity\}/);assert.match(a,/data-kit-machine-rarity=\{rarity\}/);assert.doesNotMatch(a,/supportDefinition\(c.supportId\)\?\.visual|hasOfficialMachineModel/);
});
