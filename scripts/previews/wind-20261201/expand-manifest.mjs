// Derive every printed value from the live catalog. Keep a single art source
// per evolution so the weapon's physical progression remains inspectable.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {WEAPON_NEAR_FINAL_BY_ID} from '../../../src/fleetNext/weaponRarityEvolutions.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const file=path.join(root,'asset-sources/card-reviews/wind-20261201/cards.json');
const original=JSON.parse(fs.readFileSync(file,'utf8'));
const templates=Object.fromEntries(original.cards.filter(c=>c.familyId===c.id||c.id.startsWith('proposal-'))
 .map(c=>[c.id.startsWith('proposal-')?'weapon-design-20261201-aerial-'+c.id.slice(9):c.id,c]));
const families=[
 ['weapon-base-aerial-01','lamellar-pressure-lance'],
 ['weapon-base-aerial-02','twin-turbine'],
 ['weapon-base-aerial-03','boreal-airspike'],
 ['weapon-transferred-aerial-cicloreattore','cycloreactor'],
 ['weapon-design-20261126-aerial-vortici-ciclonici','vortex-generator'],
 ['weapon-design-20261126-aerial-spinta-eolica','thrust-turbine'],
 ['weapon-design-20261126-aerial-boato-cosmico','cosmic-shockwave'],
 ['weapon-design-20261126-aerial-convertitore-cinetico','kinetic-converter'],
 ['weapon-design-20261201-aerial-harmonic-pressure-harp','harmonic-pressure-harp'],
 ['weapon-design-20261201-aerial-venturi-wake-shear','venturi-wake-shear']
];
const rarity={Comune:['comune','COMMON','COMUNE','common'],Rara:['rara','RARE','RARA','rare'],
 Epica:['epica','EPIC','EPICA','epic'],Leggendaria:['leggendaria','LEGENDARY','LEGGENDARIA','legendary']};
const update=(t,c,lang)=>{
 const p=c.effectSpec.weaponProfile||c.effectSpec,slug=p.slug,english=lang==='en';
 t.rarity=rarity[c.rarita][english?1:2];
 t.duration=p.durationTurns===3?english?'3 TURNS':'3 TURNI':english?'1 TURN':'1 TURNO';
 if(slug==='vortici-ciclonici'){
  t.damage=`${p.damagePerDiscard} HP / ${english?'CARD':'CARTA'}`;
  t.defense=`${p.energyCost} ${english?'CHARGES':'CARICHE'}`;
 }else if(slug==='convertitore-cinetico'){
  t.damage=english?'100% RECOIL':'100% RINCULO';
 }else if(slug==='harmonic-pressure-harp'){
  t.damage=`${p.baseDamage} HP`;t.defenseLabel=english?'CHARACTER BONUS':'BONUS PERSON.';
  t.defense=`${p.characterBonusDamage} HP`;t.target=english?'1 TARGET':'1 BERSAGLIO';
  t.shot=english?'1 AIR WAVE':"1 ONDA D'ARIA";
 }else if(slug==='venturi-wake-shear'){
  t.damage=`${p.baseDamage} HP`;t.defenseLabel=english?'HIT 2 (CHAR.)':'COLPO 2 (PERS.)';
  t.defense=`${p.secondDamage} HP`;t.target=english?'1/2 TARGETS':'1/2 BERSAGLI';
  t.shot=english?'AIR SHEAR':"TAGLIO D'ARIA";
 }else if(slug==='spinta-eolica'||slug==='boato-cosmico'||p.baseDamage!=null){
  t.damage=`${p.baseDamage} HP`;
 }else if(p.damageStages){t.damage=p.damageStages.join('/')+' HP';}
 return t;
};
const cards=[];
for(const [family,stem] of families){
 const template=templates[family];if(!template)throw Error('Missing family template '+family);
 const variants=Object.values(WEAPON_NEAR_FINAL_BY_ID).filter(c=>c.id===family||c.weaponFamilyId===family)
  .sort((a,b)=>Object.keys(rarity).indexOf(a.rarita)-Object.keys(rarity).indexOf(b.rarita));
 if(!variants.length)throw Error('Family missing from engine '+family);
 for(const c of variants){
  const [raritySlug,,,artSuffix]=rarity[c.rarita],texts=structuredClone(template.texts);
  for(const lang of ['en','it'])update(texts[lang],c,lang);
  cards.push({id:c.id,familyId:family,elementId:'aerial',raritySlug,
   artPath:`asset-sources/card-reviews/wind-20261201/art/${stem}-${artSuffix}.png`,texts});
 }
}
if(cards.length!==30)throw Error('Wind set must be ten families and thirty rarity fronts: '+cards.length);
fs.writeFileSync(file,JSON.stringify({status:'integration requested; values 9–10 provisional',
 source:'WEAPON_NEAR_FINAL_BY_ID',cards},null,2)+'\n');
console.log(`Wrote ${cards.length} Wind fronts across ${families.length} families`);
