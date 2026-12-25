import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getShipDefinition} from './fleetNext/shipCore.js';
import {fleetElements} from './fleetNext/elementalAffinities.js';
import {GENERATOR_ATTACK_THRESHOLDS} from './fleetNext/motherGeneratorBalance.js';
import {SHIP_RARITIES,motherCombatStatsForRarity} from './fleetNext/shipRarity.js';
import {STRATEGIC_NO_DRAIN_BALANCE} from './fleetNext/strategicNoDrainBalance.js';
import {hasMotherMachineCard,motherMachineCardAsset,motherMachineCardFields}
 from './motherMachineCards.js';

test('Voltillery collection cards use the four real frames, N00 lightning and combat stats',()=>{
 assert.equal(getShipDefinition('N00').nome,'Voltillery');
 assert.deepEqual(fleetElements('N00'),['ionic']);
 for(const rarity of SHIP_RARITIES){
  assert.equal(hasMotherMachineCard('N00',rarity),true);
  const asset=motherMachineCardAsset('N00',rarity);
  const png=readFileSync(new URL(`../public${asset}`,import.meta.url));
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(asset,'/assets/mother-cards/voltillery-ram/'+rarity+'.png');
  assert.equal(png.readUInt32BE(16),1024);
  assert.equal(png.readUInt32BE(20),1536);
  const spec=motherMachineCardFields('N00',rarity);
  assert.equal(spec.elementId,'ionic');
  assert.equal(spec.element,'LIGHTNING');
  assert.deepEqual(spec.stats,{...motherCombatStatsForRarity(rarity,'N00'),
   maxHp:Math.round(motherCombatStatsForRarity(rarity,'N00').maxHp*
    STRATEGIC_NO_DRAIN_BALANCE.motherHpMultiplier[rarity])});
  assert.ok(spec.fields.some(field=>field.text===spec.rarity));
  assert.ok(spec.fields.some(field=>field.text===spec.category));
 }
 assert.equal(hasMotherMachineCard('R02','Comune'),false);
 assert.equal(motherMachineCardAsset('R02','Comune'),null);
});

test('Energy wording follows physical-card thresholds; EN and IT use the same image',()=>{
 assert.deepEqual(GENERATOR_ATTACK_THRESHOLDS,{quick:2,heavy:4});
 for(const rarity of SHIP_RARITIES){
  const en=motherMachineCardFields('N00',rarity,'en');
  const it=motherMachineCardFields('N00',rarity,'it');
  assert.deepEqual(en.fields.map(field=>[field.y,field.size]),
   it.fields.map(field=>[field.y,field.size]));
  assert.equal(it.element,'FULMINE');
  assert.equal(it.category,'MACCHINA MADRE');
  assert.ok(en.fields.some(field=>field.text.includes('2 ')&&field.text.includes('4 '))||
   en.fields.some(field=>field.text.includes('2 ENERGY CARDS')));
  assert.ok(en.fields.every(field=>!field.text.includes('LIGHTNING ENERGY')));
 }
 assert.match(motherMachineCardFields('N00','Epica').fields.map(f=>f.text).join(' '),/Up to 2 targets/);
 assert.match(motherMachineCardFields('N00','Leggendaria').fields.map(f=>f.text).join(' '),/second/);
});

test('Lince Solare C01 has four original cards, Fire and two visible emitters from Epic',()=>{
 assert.equal(getShipDefinition('C01').nome,'Lince Solare');
 assert.deepEqual(fleetElements('C01'),['plasma']);
 assert.deepEqual(GENERATOR_ATTACK_THRESHOLDS,{quick:2,heavy:4});
 for(const rarity of SHIP_RARITIES){
  assert.equal(hasMotherMachineCard('C01',rarity),true);
  const asset=motherMachineCardAsset('C01',rarity);
  assert.match(asset,/mother-cards\/lince-solare\//);
  const png=readFileSync(new URL(`../public${asset}`,import.meta.url));
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),3072);
  assert.equal(png.readUInt32BE(20),4608);
  const en=motherMachineCardFields('C01',rarity,'en');
  const it=motherMachineCardFields('C01',rarity,'it');
  assert.equal(en.elementId,'plasma');
  assert.equal(en.element,'FIRE');
  assert.equal(it.element,'FUOCO');
  assert.deepEqual(en.fields.map(f=>[f.y,f.size]),it.fields.map(f=>[f.y,f.size]));
  const expected=motherCombatStatsForRarity(rarity,'C01');
  assert.equal(en.stats.maxHp,Math.round(expected.maxHp*
   STRATEGIC_NO_DRAIN_BALANCE.motherHpMultiplier[rarity]));
  assert.equal(en.stats.attackPower,expected.attackPower);
  assert.equal(en.stats.defensePercent,expected.defensePercent);
  assert.ok(en.fields.some(f=>f.text.includes('2 ')&&f.text.includes('target')));
  assert.ok(en.fields.some(f=>f.text.includes('4 ')&&f.text.includes('target')));
  assert.match(en.fields.map(f=>f.text).join(' '),
   ['Epica','Leggendaria'].includes(rarity)?/EMITTER/:/RED PULSE LASER/);
 }
 assert.equal(motherMachineCardFields('C01','Comune').stats.maxHp,339);
 assert.equal(motherMachineCardFields('C01','Leggendaria').stats.defensePercent,5);
});

test('C02 collects four approved Water fronts with one physical-energy shot in either language',()=>{
 const variants=[
  ['Comune','common',373,31,2],['Rara','rare',495,62,3],
  ['Epica','epic',693,138,3],['Leggendaria','legendary',900,142,4]
 ];
 assert.equal(getShipDefinition('C02').nome,'Vespa di Vetro');
 assert.deepEqual(fleetElements('C02'),['refrigerant']);
 for(const [rarity,key,hp,attack,defense] of variants){
  const asset=motherMachineCardAsset('C02',rarity);
  assert.equal(asset,`/assets/mother-cards/vespa-di-vetro/${key}-text-base.png`);
  const png=readFileSync(new URL('../public'+asset,import.meta.url));
  assert.equal(png.readUInt32BE(16),3072);
  assert.equal(png.readUInt32BE(20),4608);
  const en=motherMachineCardFields('C02',rarity);
  const it=motherMachineCardFields('C02',rarity,'it');
  assert.equal(en.name,'VESPA DI VETRO');
  assert.equal(en.elementId,'refrigerant');
  assert.equal(en.element,'WATER');
  assert.equal(it.element,'ACQUA');
  assert.deepEqual([en.stats.maxHp,en.stats.attackPower,en.stats.defensePercent],[hp,attack,defense]);
  const enhanced=rarity==='Epica'||rarity==='Leggendaria';
  assert.equal(en.fields[4].text,enhanced?'PRISM LAUNCHER + DORSAL EMITTER':'PRISM LAUNCHER');
  assert.equal(it.fields[4].text,enhanced?'LANCIATORE PRISMA + EMETTITORE DORSALE':'LANCIATORE PRISMA');
  assert.match(en.fields[5].text,/2 ENERGY CARDS.*1 target/);
  assert.match(it.fields[6].text,/4 CARTE ENERGIA.*1 bersaglio/);
  assert.deepEqual(en.fields.map(f=>[f.y,f.size]),it.fields.map(f=>[f.y,f.size]));
 }
});

test('C03 shows both weapons from Common and unlocks Lightning alongside Shadow at Epic',()=>{
 const variants=[
  ['Comune','common',393,29,3],['Rara','rare',523,57,5],
  ['Epica','epic',732,126,6],['Leggendaria','legendary',950,130,7]
 ];
 for(const [rarity,key,hp,attack,defense] of variants){
  const asset=motherMachineCardAsset('C03',rarity);
  assert.equal(asset,`/assets/mother-cards/corvo-a-impulsi/${key}-text-base.png`);
  const png=readFileSync(new URL('../public'+asset,import.meta.url));
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[3072,4608]);
  const en=motherMachineCardFields('C03',rarity);
  const it=motherMachineCardFields('C03',rarity,'it');
  const dual=['Epica','Leggendaria'].includes(rarity);
  assert.equal(en.name,'CORVO A IMPULSI');
  assert.equal(en.elementId,'void');
  assert.equal(en.element,dual?'SHADOW · LIGHTNING':'SHADOW');
  assert.equal(it.element,dual?'OMBRA · FULMINE':'OMBRA');
  assert.deepEqual([en.stats.maxHp,en.stats.attackPower,en.stats.defensePercent],[hp,attack,defense]);
  assert.deepEqual(en.fields.slice(4,-1).map(f=>f.text),[
   'GREEN GATLING  ·  DART BURSTS','TWILIGHT ARC  ·  CURVING VIOLET SHARDS',
   '2 ENERGY CARDS  ·  Quick shot, 1 target','4 ENERGY CARDS  ·  Charged shot, 1 target'
  ]);
  assert.deepEqual(it.fields.slice(4,-1).map(f=>f.text),[
   'MITRAGLIA VERDE  ·  RAFFICHE DI DARDI','ARCO CREPUSCOLO  ·  SCHEGGE VIOLA AD ARCO',
   '2 CARTE ENERGIA  ·  Colpo rapido, 1 bersaglio','4 CARTE ENERGIA  ·  Colpo caricato, 1 bersaglio'
  ]);
 }
});

test('R01 collectible starts at Common and uses the approved Metal falcon and both weapon descriptions in EN/IT',()=>{
 assert.equal(hasMotherMachineCard('R01','Comune'),true);
 assert.equal(motherMachineCardAsset('R01','Comune'),'/assets/guardian-common-faces/mother-R01-0.webp');
 assert.equal(motherMachineCardFields('R01','Comune','it').stats.maxHp,352);
 for(const [rarity,key,hp,attack,defense] of [
  ['Rara','rare',468,66,3],['Epica','epic',655,146,3],['Leggendaria','legendary',850,150,4]
 ]){
  const asset=motherMachineCardAsset('R01',rarity);
  assert.equal(asset,'/assets/mother-cards/falco-binario/'+key+'-text-base.png');
  const png=readFileSync(new URL('../public'+asset,import.meta.url));
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[3072,4608]);
  const en=motherMachineCardFields('R01',rarity);
  const it=motherMachineCardFields('R01',rarity,'it');
  assert.equal(en.name,'FALCO BINARIO');
  assert.equal(en.element,rarity==='Rara'?'METAL':'METAL · WIND');
  assert.equal(it.element,rarity==='Rara'?'METALLO':'METALLO · VENTO');
  assert.deepEqual([en.stats.maxHp,en.stats.attackPower,en.stats.defensePercent],[hp,attack,defense]);
  assert.deepEqual(en.fields.slice(4,-1).map(f=>f.text),[
   'TWIN BATTERY  ·  ALTERNATING CRIMSON LASERS','DIAMOND BARREL  ·  CHARGED PRISMATIC SHOT',
   '2 ENERGY CARDS  ·  Quick shot, 1 target','4 ENERGY CARDS  ·  Charged shot, 1 target'
  ]);
  assert.deepEqual(it.fields.slice(4,-1).map(f=>f.text),[
   'BATTERIA GEMELLA  ·  LASER CREMISI ALTERNATI','CANNA DIAMANTE  ·  PROIETTILE PRISMATICO',
   '2 CARTE ENERGIA  ·  Colpo rapido, 1 bersaglio','4 CARTE ENERGIA  ·  Colpo caricato, 1 bersaglio'
  ]);
 }
});

test('R02 uses the approved Rare, Epic and Legendary Manta Ionica assets and texts',()=>{
 assert.equal(motherMachineCardFields('R02','Comune'),null);
 for(const [rarity,key,hp,attack,defense] of [
  ['Rara','rare',605,48,7],['Epica','epic',847,105,9],['Leggendaria','legendary',1100,108,11]
 ]){
  const asset=motherMachineCardAsset('R02',rarity);
  const ext=key==='rare'?'png':'webp';
  assert.equal(asset,'/assets/mother-cards/manta-ionica/'+key+'-text-base.'+ext);
  const art=readFileSync(new URL('../public'+asset,import.meta.url));
  if(ext==='png'){
   assert.deepEqual([art.readUInt32BE(16),art.readUInt32BE(20)],[3072,4608]);
  }else{
   assert.equal(art.subarray(8,16).toString(),'WEBPVP8L');
   assert.equal(art[20],0x2f);
   const size=art.readUInt32LE(21);
   assert.deepEqual([(size&0x3fff)+1,((size>>>14)&0x3fff)+1],[3072,4608]);
  }
  const en=motherMachineCardFields('R02',rarity,'en');
  const it=motherMachineCardFields('R02',rarity,'it');
  assert.equal(en.name,'MANTA IONICA');
  assert.equal(en.element,rarity==='Rara'?'LIGHTNING':'LIGHTNING · WATER');
  assert.equal(it.element,rarity==='Rara'?'FULMINE':'FULMINE · ACQUA');
  assert.deepEqual([en.stats.maxHp,en.stats.attackPower,en.stats.defensePercent],[hp,attack,defense]);
  assert.deepEqual(en.fields.slice(4,-1).map(f=>f.text),[
   'ION ARC  ·  BRANCHING GREEN LIGHTNING','INCROCIAVOLTA DISCHARGER  ·  CROSSING VIOLET ARC',
   '2 ENERGY CARDS  ·  Quick shot, 1 target','4 ENERGY CARDS  ·  Charged shot, 1 target'
  ]);
  assert.deepEqual(it.fields.slice(4,-1).map(f=>f.text),[
   'ARCO IONICO  ·  SAETTE VERDI RAMIFICATE','SCARICATORE INCROCIAVOLTA  ·  LAMPO VIOLA INCROCIATO',
   '2 CARTE ENERGIA  ·  Colpo rapido, 1 bersaglio','4 CARTE ENERGIA  ·  Colpo caricato, 1 bersaglio'
  ]);
 }
});

test('R04 uses three approved Shadow/Earth fronts, localized text and official stats',()=>{
 assert.equal(hasMotherMachineCard('R04','Comune'),false);
 assert.equal(motherMachineCardFields('R04','Comune'),null);
 for(const [rarity,key,hp,attack,defense] of [
  ['Rara','rare',633,44,9],['Epica','epic',886,97,11],['Leggendaria','legendary',1150,100,14]
 ]){
  const asset=motherMachineCardAsset('R04',rarity);
  assert.equal(asset,'/assets/mother-cards/squalo-del-vuoto/'+key+'-text-base.webp');
  const art=readFileSync(new URL('../public'+asset,import.meta.url));
  assert.equal(art.subarray(8,16).toString(),'WEBPVP8L');
  assert.equal(art[20],0x2f);
  const size=art.readUInt32LE(21);
  assert.deepEqual([(size&0x3fff)+1,((size>>>14)&0x3fff)+1],[3072,4608]);
  const en=motherMachineCardFields('R04',rarity,'en');
  const it=motherMachineCardFields('R04',rarity,'it');
  assert.equal(en.name,'SQUALO DEL VUOTO');
  assert.equal(en.element,rarity==='Rara'?'SHADOW':'SHADOW · EARTH');
  assert.equal(it.element,rarity==='Rara'?'OMBRA':'OMBRA · TERRA');
  assert.deepEqual([en.stats.maxHp,en.stats.attackPower,en.stats.defensePercent],[hp,attack,defense]);
  assert.deepEqual(en.fields.slice(4,-1).map(f=>f.text),[
   'MINERAL LANCE  ·  SILVER CRYSTALS','ABYSSAL CANNON  ·  GREEN ORBIT',
   '2 ENERGY CARDS  ·  Quick shot, 1 target','4 ENERGY CARDS  ·  Charged shot, 1 target'
  ]);
  assert.deepEqual(it.fields.slice(4,-1).map(f=>f.text),[
   'LANCIA MINERALE  ·  CRISTALLI ARGENTATI','CANNONE ABISSALE  ·  ORBITA VERDE',
   '2 CARTE ENERGIA  ·  Colpo rapido, 1 bersaglio','4 CARTE ENERGIA  ·  Colpo caricato, 1 bersaglio'
  ]);
  assert.deepEqual(en.fields.map(f=>f.y),it.fields.map(f=>f.y));
 }
});
