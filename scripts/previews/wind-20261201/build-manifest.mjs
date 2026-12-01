// Builds review text from the current real weapon catalog. This does not
// change the playable catalog or claim acceptance of the English names.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {WEAPON_NEAR_FINAL_BY_ID} from '../../../src/fleetNext/weaponRarityEvolutions.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const folder='asset-sources/card-reviews/wind-20261201/';
const rarity={Comune:['comune','COMMON'],Rara:['rara','RARE'],Epica:['epica','EPIC'],Leggendaria:['leggendaria','LEGENDARY']};
const specs=[
 {id:'weapon-base-aerial-01',art:'lamellar-pressure-lance-common.png',en:['LAMELLAR','PRESSURE LANCE'],it:['LANCIA DI PRESSIONE','LAMELLARE'],titleIT:91,
  enStats:p=>['BASE DAMAGE',`${p.baseDamage} HP`,'DEFENSE / TERRAIN','APPLY','1 TARGET','1 AIR SHEAR'],
  itStats:p=>['DANNO BASE',`${p.baseDamage} HP`,'DIFESE / TERRENO','APPLICABILI','1 BERSAGLIO',"1 TAGLIO D'ARIA"]},
 {id:'weapon-base-aerial-02',art:'twin-turbine-common.png',en:['TWIN TURBINE','VORTEX CANNON'],it:['CANNONE VORTICATORE','A DOPPIA TURBINA'],titleIT:87,
  enStats:p=>['BASE DAMAGE',`${p.baseDamage} HP`,'DEFENSE / TERRAIN','APPLY','1 TARGET','1 VORTEX'],
  itStats:p=>['DANNO BASE',`${p.baseDamage} HP`,'DIFESE / TERRENO','APPLICABILI','1 BERSAGLIO','1 VORTICE']},
 {id:'weapon-base-aerial-03',art:'boreal-airspike-rare.png',en:['BOREAL AIRSPIKE','LAUNCHER'],it:['EMETTITORE A PUNTA','DI BORA'],titleIT:89,
  enStats:p=>['BASE DAMAGE',`${p.baseDamage} HP`,'DEFENSE / TERRAIN','APPLY','1 TARGET','1 AIR SPIKE'],
  itStats:p=>['DANNO BASE',`${p.baseDamage} HP`,'DIFESE / TERRENO','APPLICABILI','1 BERSAGLIO','1 PUNTA D’ARIA']},
 {id:'weapon-transferred-aerial-cicloreattore',art:'cycloreactor-epic.png',en:['SQUALL','CYCLOREACTOR'],it:['CANNONE CICLOREATTORE','DI BORA'],titleIT:84,
  enStats:p=>['DAMAGE / TURN',p.damageStages.join('/')+' HP','HAND LOCK',p.freezeSeconds.join('/')+' SEC','ENEMY FLEET','3 WAVES'],
  itStats:p=>['DANNO / TURNO',p.damageStages.join('/')+' HP','BLOCCO MANO',p.freezeSeconds.join('/')+' SEC','FLOTTA NEMICA','3 ONDE']},
 {id:'weapon-design-20261126-aerial-vortici-ciclonici',art:'vortex-generator-epic.png',en:['CYCLONIC VORTEX','GENERATOR'],it:['GENERATORE DI','VORTICI CICLONICI'],titleIT:90,
  enStats:p=>['PER DISCARD',`${p.damagePerDiscard} HP / CARD`,'WIND COST',`${p.energyCost} CHARGES`,'ENEMY FLEET','1 CYCLONE'],
  itStats:p=>['PER SCARTO',`${p.damagePerDiscard} HP / CARTA`,'COSTO VENTO',`${p.energyCost} CARICHE`,'FLOTTA NEMICA','1 CICLONE']},
 {id:'weapon-design-20261126-aerial-spinta-eolica',art:'thrust-turbine-rare.png',en:['WIND THRUST','TURBINE'],it:['TURBINA A','SPINTA EOLICA'],
  enStats:p=>['PER SUPPORT',`${p.baseDamage} HP`,'WIND COST',`${p.energyCost} CHARGE`,'SUPPORTS','1 CROSSWIND'],
  itStats:p=>['PER SUPPORTO',`${p.baseDamage} HP`,'COSTO VENTO',`${p.energyCost} CARICA`,'SUPPORTI','1 RAFFICA']},
 {id:'weapon-design-20261126-aerial-boato-cosmico',art:'cosmic-shockwave-rare.png',en:['COSMIC PRESSURE','BOOM'],it:['BOATO','COSMICO'],
  enStats:p=>['PER COLLISION',`${p.baseDamage} HP`,'ALLY RECOIL','25 PCT','MATCHED SHIPS','1 CHARGE'],
  itStats:p=>['PER SCONTRO',`${p.baseDamage} HP`,'CONTRACCOLPO','25 PCT','NAVI OPPOSTE','1 CARICA']},
 {id:'weapon-design-20261126-aerial-convertitore-cinetico',art:'kinetic-converter-rare.png',en:['KINETIC WAKE','CONVERTER'],it:['CONVERTITORE DI','ENERGIA CINETICA'],titleIT:87,
  enStats:p=>['RECOIL USED',`${p.conversionPercent} PCT`,'REQUIRES','BOOM (RARE)','1 TARGET','1 AIR PULSE'],
  itStats:p=>['CONTRACCOLPO',`${p.conversionPercent} PCT`,'RICHIEDE','BOATO (R)','1 BERSAGLIO','1 IMPULSO']}
];
const cards=specs.map(s=>{
 const c=WEAPON_NEAR_FINAL_BY_ID[s.id];if(!c||c.elementId!=='aerial')throw Error('Missing Wind weapon: '+s.id);
 const p=c.effectSpec.weaponProfile||c.effectSpec,[raritySlug,enRarity]=rarity[c.rarita];
 const format=(locale)=>{const en=locale==='en',v=(en?s.enStats:s.itStats)(p);
  return {title:en?s.en:s.it,...(!en&&s.titleIT?{titleSize:s.titleIT}:{}),category:en?'WEAPON':'ARMA',rarity:en?enRarity:c.rarita.toUpperCase(),
   elementLabel:en?'ELEMENT':'ELEMENTO',element:en?'WIND':'VENTO',durationLabel:en?'DURATION':'DURATA',duration:`${p.durationTurns} ${en?(p.durationTurns===1?'TURN':'TURNS'):(p.durationTurns===1?'TURNO':'TURNI')}`,
   damageLabel:v[0],damage:v[1],defenseLabel:v[2],defense:v[3],target:v[4],shot:v[5]};};
 return {id:s.id,familyId:c.weaponFamilyId||c.id,elementId:c.elementId,raritySlug,artPath:folder+'art/'+s.art,texts:{en:format('en'),it:format('it')}};
});
// First physical evolution for review: additional stabilizers and air vanes,
// with the same weapon body and a transparent pressure wave. The real rarity
// entry supplies the printed values; no extra gameplay is invented here.
{
 const s=specs[0],id=s.id+'-rarity-r',c=WEAPON_NEAR_FINAL_BY_ID[id];
 if(!c||c.rarita!=='Rara')throw Error('Missing first Wind evolution: '+id);
 const p=c.effectSpec.weaponProfile||c.effectSpec;
 const base=cards[0];
 cards.splice(1,0,{...base,id,raritySlug:'rara',
  artPath:folder+'art/lamellar-pressure-lance-rare.png',
  texts:Object.fromEntries(['en','it'].map(locale=>{
   const en=locale==='en',v=(en?s.enStats:s.itStats)(p),t=base.texts[locale];
   return [locale,{...t,rarity:en?'RARE':'RARA',damage:v[1]}];
  }))});
}
// These two entries are proposals, with no gameplay ID, numerical damage or
// Character binding. They are never imported by the playable catalog.
const proposals=[
 {key:'harmonic-pressure-harp',art:'harmonic-pressure-harp-rare.png',en:['HARMONIC PRESSURE','HARP'],it:['ARPA DI PRESSIONE','ARMONICA'],shot:['1 AIR WAVE',"1 ONDA D'ARIA"]},
 {key:'venturi-wake-shear',art:'venturi-wake-shear-rare.png',en:['VENTURI WAKE','SHEAR'],it:['TAGLIO DI SCIA','VENTURI'],shot:['1 AIR SHEAR',"1 TAGLIO D'ARIA"]}
];
for(const p of proposals){
 const format=(en)=>({title:en?p.en:p.it,category:en?'WEAPON':'ARMA',rarity:en?'RARE':'RARA',
  elementLabel:en?'ELEMENT':'ELEMENTO',element:en?'WIND':'VENTO',durationLabel:en?'DURATION':'DURATA',duration:en?'1 TURN':'1 TURNO',
  damageLabel:en?'DAMAGE':'DANNO',damage:en?'TO DEFINE':'DA DEFINIRE',defenseLabel:en?'CHARACTER':'PERSONAGGIO',
  defense:en?'TO DEFINE':'DA DEFINIRE',target:en?'1 TARGET':'1 BERSAGLIO',shot:en?p.shot[0]:p.shot[1]});
 cards.push({id:`proposal-${p.key}`,familyId:null,elementId:'aerial',raritySlug:'rara',reviewStatus:'unapproved-proposal',
  artPath:folder+'art/'+p.art,texts:{en:format(true),it:format(false)}});
}
const target=path.join(root,folder,'cards.json');
fs.writeFileSync(target,JSON.stringify({status:'review-only; no playable fronts replaced',source:'WEAPON_NEAR_FINAL_BY_ID',cards},null,2)+'\n');
 console.log(`Created ${cards.length} review-only Wind fronts at ${target}`);
