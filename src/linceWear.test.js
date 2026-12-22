import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,BoxGeometry,MeshStandardMaterial} from 'three';
import {linceWear,createLinceWear} from './overhaul/linceWear.js';
import {createFleetNextBattle} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';

test('Only the reviewed C01 mother edition gets visual hull wear, on both sides',()=>{
 const battle=createFleetNextBattle({shipA:'C01',shipB:'C01',raritaA:'Comune',raritaB:'Comune',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true});
 for(const side of Object.values(battle.sides)){
  const m=side.ships[0];
  const read=hp=>linceWear('mother',m.id,m.rarita,hp,m.maxHp);
  for(const f of [1,.75,.5,.25,0,1])assert.equal(read(f*m.maxHp),1-f);
  assert.ok(read(1)<1);
  assert.equal(read(-1),1);
  assert.equal(read(m.maxHp+1),0);
 }
 for(const rarity of ['Rara','Epica','Leggendaria'])assert.equal(linceWear('mother','C01',rarity,0,100),null);
 assert.equal(linceWear('support','C01','Comune',0,100),null);
 assert.equal(linceWear('mother','C03','Comune',0,100),null);
});

test('Damage is local to the fighter and repair restores the original surface',()=>{
 const base=new MeshStandardMaterial({roughness:.76,metalness:.16});
 const shared=new Group();shared.add(new Mesh(new BoxGeometry(),base));
 const group=shared.clone(),other=shared.clone();
 const a=createLinceWear(group,'player'),b=createLinceWear(other,'enemy');
 const m=group.children[0].material;
 for(const level of [.25,.5,.75,1]){
  a.update(level);
  assert.ok(m.color.r<base.color.r);
  assert.ok(m.roughness>base.roughness);
  assert.equal(other.children[0].material.color.r,1);
 }
 b.update(.75);a.update(0);
 assert.deepEqual(m.color,base.color);
 assert.equal(m.roughness,.76);
 assert.equal(m.metalness,.16);
 assert.ok(other.children[0].material.color.r<1);
 a.dispose();b.dispose();
});
