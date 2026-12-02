import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import {card,cardFacePath,cardDisplayFacePath} from './fleetNext/rules.js';
import {CURRENT_WEAPON_CARDS} from './fleetNext/weaponRarityEvolutions.js';
import {officialWeaponDisplayFacePath} from './fleetNext/officialWeaponArt.js';
import {cardTextBasePath,cardTextFields,localizedCardText,cardTextSvgContents} from './cardTextPresentation.js';
import {ROBOT_ATTACK_FRONTS,ROBOT_ATTACK_ICON,robotAttackMarks} from './robotAttackArt.js';

const fire=CURRENT_WEAPON_CARDS.filter(def=>def.elementId==='plasma');

test('The eleven Fire families use their thirty original playable IDs for both Robot Attack faces',()=>{
 assert.equal(fire.length,30);
 assert.equal(new Set(fire.map(def=>def.weaponFamilyId||def.id)).size,11);
 for(const def of fire){
  const id=def.id,entry=registry.cards.find(row=>row.id===id);
  assert.equal(card(id).id,id);
  assert.equal(card(id).category,'Robot Attack');
  assert.ok(entry.robotAttack,id);
  const front=cardFacePath(id),base=cardDisplayFacePath(id);
  assert.equal(front,ROBOT_ATTACK_FRONTS[id]);
  assert.equal(officialWeaponDisplayFacePath(id),front);
  assert.equal(base,cardTextBasePath(id));
  assert.notEqual(front,base);
  for(const [path,digest] of [[front,entry.robotAttack.frontSha256],[base,entry.robotAttack.baseSha256]]){
   const bytes=readFileSync(new URL('../public'+path,import.meta.url));
   assert.equal(createHash('sha256').update(bytes).digest('hex'),digest,id);
   assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X');
   assert.deepEqual([bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1],[3072,4608]);
  }
  for(const language of ['en','it']){
   const words=localizedCardText(card(id),language);
   assert.equal(words.category,'ROBOT ATTACK',id);
   assert.equal(cardTextFields(id,language)[2].text,words.category);
   assert.ok(words.name&&words.description,id);
  }
  assert.equal(robotAttackMarks(id,true),'');
 }
});

test('Earlier illustrated cards receive the shared category mark in the correct region',()=>{
 for(const {id} of registry.cards.filter(row=>!row.robotAttack)){
  assert.ok(robotAttackMarks(id).includes(ROBOT_ATTACK_ICON),id);
  assert.doesNotMatch(robotAttackMarks(id),/2855/);
  assert.match(robotAttackMarks(id,true),/y="2855"/);
 }
 for(const other of ['strategy-04','energy-plasma',null])assert.equal(robotAttackMarks(other,true),'');
});

test('Strategy effects that select Robot Attack cards use the new category in both printed text layers',()=>{
 for(const number of ['04','07','08','09','21','22','25','31','32','34-c','34-r','34-e','34-l']){
  const id='strategy-'+number;
  for(const lang of ['en','it']){
   const dictionary=localizedCardText(card(id),lang);
   assert.equal(dictionary.category,lang==='en'?'STRATEGY':'STRATEGIA');
   assert.match(dictionary.description,/Robot Attack/);
   const overlay=cardTextSvgContents(id,lang);
   const path=overlay.match(/href="([^"]+)"/)[1];
   const svg=readFileSync(new URL('../public'+path,import.meta.url),'utf8');
   assert.match(svg,/robot attack/i);
  }
 }
});
