// Named presentation only. The catalog IDs, rarity values and resolution rules remain intact.
const rows=[
 ['weapon-base-ionic-01','Fulmine di Vega','Vega Lightning','branch'],
 ['weapon-base-ionic-02','Dardo elettrico di Tesla','Tesla Electric Dart','dart'],
 ['weapon-base-ionic-03','Frusta ionica lunare','Lunar Ionic Whip','whip'],
 ['weapon-base-ionic-04','Lampo bianco','White Flash','bolt'],
 ['weapon-designed-ionic-nucleo-folgore','Folgore crescente','Growing Thunderbolt','orb'],
 ['weapon-designed-ionic-sonda-ionica','Impulso ionico marcatore','Ionic Marking Pulse','dart'],
 ['weapon-designed-ionic-martello-tuono','Tuono d’impatto','Impact Thunder','ground'],
 ['weapon-designed-ionic-lancia-comando-ionico','Saetta del comando','Command Lightning','beam'],
 ['weapon-designed-ionic-condensatore-tempesta','Scarica stellare','Stellar Discharge','storm'],
 ['weapon-designed-ionic-giudizio-temporale','Giudizio temporale','Temporal Judgment','vortex'],
 ['weapon-sequence-1','Impulso Trifase I','Three-Phase Pulse I','arc'],
 ['weapon-sequence-2','Impulso Trifase II','Three-Phase Pulse II','ring'],
 ['weapon-sequence-3','Folgore Trifase III','Three-Phase Thunderbolt III','beam']
];
export const FULMINE_ATTACKS=Object.freeze(Object.fromEntries(rows.map(([id,it,en,vfx])=>[id,Object.freeze({it,en,vfx})])));
export const fulmineAttack=id=>FULMINE_ATTACKS[String(id).replace(/-rarity-[rel]$/,'')]||null;
// Use a single fixed lower text layout for all 40 editions, never over a dark band.
// Keep numbers, conditions, cost, duration and family title unchanged.
export function namedFulmineFields(id,fields){
 const a=fulmineAttack(id);if(!a||!fields)return fields;
 const it=fields.locale==='it',name=it?a.it:a.en;
 const rewrite=value=>{
  if(typeof value!=='string')return value;
  if(it)return value.replace(/Un colpo autonomo/g,'Un attacco autonomo')
   .replace(/Un colpo per tuo turno/g,'Un impulso per tuo turno')
   .replace(/un secondo colpo/g,'un secondo Tuono d’impatto')
   .replace(/per colpo/g,'per Scarica stellare')
   .replace(/Dopo il colpo/g,'Dopo la Folgore Trifase III');
  return value.replace(/One autonomous shot/g,'One autonomous attack')
   .replace(/One shot each/g,'One pulse each')
   .replace(/a second hit/g,'a second Impact Thunder')
   .replace(/per shot/g,'per Stellar Discharge')
   .replace(/after the shot/g,'after Three-Phase Thunderbolt III');
 };
 return {...fields,fixed:true,attackName:name,context:name.toUpperCase(),lines:fields.lines?.map(rewrite),
  description:name+' · '+rewrite(fields.description)};
}
