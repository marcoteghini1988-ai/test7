import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {FAN_FRAGMENT_CARD_IDS} from './fanFragmentSpec.js';
import {WEAPON_STRATEGIC_PRINT_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import {fullBleedArt,fullBleedFields} from './fullBleedCard.js';
import {localizedCardText} from './cardTextPresentation.js';
import {card,cardFacePath} from './fleetNext/rules.js';

test('Solo i quattro Lanciafiamme approvati usano il nuovo fronte',()=>{
 const ids=FAN_FRAGMENT_CARD_IDS.slice(0,4);
 assert.deepEqual(Object.keys(WEAPON_STRATEGIC_PRINT_BY_ID).filter(fullBleedArt).sort(),[...ids].sort());
 assert.equal(new Set(ids.map(fullBleedArt)).size,4);
 for(const id of ids){
  assert.ok(existsSync('public'+fullBleedArt(id)));
  assert.notEqual(cardFacePath(id),fullBleedArt(id));
 }
 for(const id of [...FAN_FRAGMENT_CARD_IDS.slice(4),'unknown'])assert.equal(fullBleedFields(id,'it'),null);
});

test('La stampa segue il danno strategico, la durata e la lingua',()=>{
 FAN_FRAGMENT_CARD_IDS.slice(0,4).forEach((id,index)=>{
  const {durationTurns,weaponProfile}=WEAPON_STRATEGIC_PRINT_BY_ID[id].effectSpec;
  assert.equal(weaponProfile.pattern,'sweep');
  assert.equal(weaponProfile.baseDamage,[7,17,41,57][index]);
  const it=fullBleedFields(id,'it'),en=fullBleedFields(id,'en');
  assert.deepEqual(fullBleedFields(id,'de'),en);
  assert.notEqual(it.name,en.name);
  assert.deepEqual(it.lines,['Colpisce Madre e Supporti.','Ignora la copertura della Madre.']);
  assert.deepEqual(en.lines,['Hits the Mother and Supports.',"Ignores the Mother's cover."]);
  for(const f of [it,en]){
   assert.equal(f.primary,'ATK '+weaponProfile.baseDamage+' HP');
   assert.equal(f.duration,durationTurns+(f===it?' turno':' turn'));
   assert.equal(f.cost,f===it?'0 Energia':'0 Energy');
   assert.equal(f.accent.toUpperCase(),'#FF594C');
   assert.equal(localizedCardText(card(id),f.locale).description,f.description);
  }
 });
});

import {CARD_VIEWBOX,ICON_SLOTS,cardFrontLayout} from './cardFrontLayout.js';
test('Il modello neutro mantiene gli ancoraggi anche in miniatura e con campi assenti',()=>{
 assert.equal(CARD_VIEWBOX,'0 0 650 975');
 assert.deepEqual(ICON_SLOTS,{category:{x:57.5,y:47.5,size:55},element:{x:589,y:47,size:48}});
 const anchors={category:[98,48],title:[325,106],primary:[325,777],effect:[325,825],
  exception:[325,855],cost:[248,896],duration:[402,896],rarity:[325,943]};
 const prints=FAN_FRAGMENT_CARD_IDS.slice(0,4).flatMap(id=>['it','en'].map(lang=>fullBleedFields(id,lang)));
 const fixtures=[
  {category:'Strategia',name:'Titolo esteso di collaudo della traduzione',lines:['Istruzione'],duration:'[durata]'},
  {category:'Counter',name:'Difesa',lines:['Quando …','Risposta'],cost:'[costo]'},
  {category:'Madre',name:'Macchina Madre',primary:'[HP]',lines:['Abilità']},
  {category:'Supporto',name:'Supporto',primary:'[HP]',lines:['Abilità']}
 ];
 for(const f of [...prints,...fixtures])for(const mini of [true,false]){
  const layout=cardFrontLayout(f,mini);
  if(prints.includes(f))assert.equal(layout.length,mini?4:8);
  for(const {slot,x,y,anchor} of layout){
   assert.deepEqual([x,y],anchors[slot]);
   assert.equal(anchor,slot==='category'?'start':'middle');
  }
  for(const slot of ['cost','duration','primary','rarity'])assert.equal(layout.some(s=>s.slot===slot),!!f[slot]&&(!mini||!['cost','duration'].includes(slot)));
 }
});
