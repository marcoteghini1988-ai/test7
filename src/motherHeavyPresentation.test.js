import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {HEAVY_MEDIA} from './overhaul/motherHeavyMedia.js';
import {drawIncarnateHeavy,incarnateTargets,isIncarnateHeavy,INCARNATE_CONTACT} from './overhaul/motherHeavyVfx.js';
import {machineSoundPlan} from './overhaul/machineAudio.js';
import {APPROVED_TEN_GUARDIAN_ROSTER} from './officialBossMotherShips.js';
import {createFleetNextBattle,resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {chargeElementalEnergy} from './fleetNext/elementalAbilities.js';
import {fleet3DCues} from './fleet3dAbilityCues.js';
const ids=APPROVED_TEN_GUARDIAN_ROSTER.map(m=>m.motherId);
const ctx=()=>({save(){},restore(){},translate(...pos){this.pos=pos},rotate(){},drawImage(_,sx,sy,sw,sh,...dest){this.draws.push({pos:this.pos,src:[sx,sy,sw,sh],dest})},draws:[]});
test('Ten approved unique raster atlases and authored cues exist',()=>{
 assert.deepEqual(Object.keys(HEAVY_MEDIA).sort(),ids.slice().sort());
 for(const m of Object.values(HEAVY_MEDIA)) for(const key of ['image','launch','contact'])assert(existsSync(fileURLToPath(m[key])),m[key]);
});
for(const m of APPROVED_TEN_GUARDIAN_ROSTER)test(m.name+' engine cues, both sides and four rarities',()=>{
 for(const who of ['A','B'])for(const rarity of ['Comune','Rara','Epica','Leggendaria'])for(const count of [2,4]){
  const other=who==='A'?'B':'A',now=1000,b=createFleetNextBattle({shipA:who==='A'?m.motherId:'C01',shipB:who==='B'?m.motherId:'C01',raritaA:who==='A'?rarity:'Leggendaria',raritaB:who==='B'?rarity:'Leggendaria',supportRosterA:[],supportRosterB:[],deckA:[],deckB:[],ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,seed:1717,nowMs:now});b.turn=who;
  for(let i=0;i<count;i++)assert(chargeElementalEnergy(b.sides[who],m.element,'energy-'+m.element,{allowAnyElement:true}));
  const r=resolvePreparedFleetTurn(b,who,{cards:[],pass:false,activateElemental:true,elementalElement:m.element,targetKind:'part',targetId:'weapons',partId:'weapons'},now);
  assert(r.ok,r.reason);const q=fleet3DCues(r.events,b).find(x=>x.kind==='generator');assert(q);
  assert.equal(isIncarnateHeavy(q),count===4);
  if(count===2)continue;
  const source={x:213,y:who==='A'?530:150,w:140,h:130},target={x:239,y:who==='A'?150:530,w:125,h:120,actual:true};
  const g={source:{...source,projectionOrigin:source},targets:[target]};
  const a=ctx();drawIncarnateHeavy(a,q,g,.25,{getImage:()=>({})});assert(a.draws.length);
  const mid=a.draws.at(-1).pos[1];assert(mid>Math.min(source.y,target.y)&&mid<Math.max(source.y,target.y));
  const reduced=ctx();drawIncarnateHeavy(reduced,q,g,INCARNATE_CONTACT-.03,{getImage:()=>({})},{reduced:true});assert(reduced.draws.every(x=>x.pos[1]===source.y));
  const contact=ctx();drawIncarnateHeavy(contact,q,g,INCARNATE_CONTACT+.03,{getImage:()=>({})},{reduced:true});assert.equal(contact.draws.length,1);assert.deepEqual(contact.draws[0].pos,[target.x,target.y]);
  let blocks=0;const attempted={...target,actual:false};const blocked={...q,blocked:true};const bg={...g,targets:[],attempted};
  const bctx=ctx();drawIncarnateHeavy(bctx,blocked,bg,INCARNATE_CONTACT+.03,{getImage:()=>({})},{reduced:true,blockIndicator:()=>blocks++});assert.equal(blocks,1);assert.equal(bctx.draws.length,0);
  assert.equal(incarnateTargets(bg,blocked)[0],attempted);assert(machineSoundPlan('machine-mother-'+m.motherId+'-block-heavy'));
 }
});
