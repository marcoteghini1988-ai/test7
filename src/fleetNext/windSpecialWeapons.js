// Two Wind weapon families completing the ten-family set. Nominal values are
// provisional until the full PvP balance pass; the shot rules are playable.
const designs=[
 {slug:'harmonic-pressure-harp',name:'Arpa di Pressione Armonica',
  values:[[30,15],[72,30],[105,45]],
  explain:p=>`Un'onda d'aria su un bersaglio: ${p.baseDamage} HP. Con un Personaggio attivo, la stessa onda infligge ${p.characterBonusDamage} HP aggiuntivi. Copertura e Difese si applicano.`},
 {slug:'venturi-wake-shear',name:'Taglio di Scia Venturi',
  values:[[28,14],[65,32],[95,48]],
  explain:p=>`Depressione d'aria su un bersaglio: ${p.baseDamage} HP. Con un Personaggio attivo, un secondo fronte da ${p.secondDamage} HP colpisce un altro bersaglio valido, se presente. Ogni impatto rispetta copertura e Difese.`}
];
const rarities=['Rara','Epica','Leggendaria'],suffix=['','-rarity-e','-rarity-l'];
export const WIND_SPECIAL_FAMILIES=Object.freeze(designs.map(d=>'weapon-design-20261201-aerial-'+d.slug));
export const WIND_SPECIAL_WEAPONS=Object.freeze(designs.flatMap(d=>rarities.map((rarita,i)=>{
 const familyId='weapon-design-20261201-aerial-'+d.slug;
 const [baseDamage,extra]=d.values[i];
 const p=Object.freeze({pattern:'next-'+d.slug,nextBalanced:true,finalNominal:false,
  provisional:true,familyId,slug:d.slug,rarita,durationTurns:1,baseDamage,
  ...(d.slug==='harmonic-pressure-harp'?{characterBonusDamage:extra}:{secondDamage:extra})});
 return Object.freeze({id:familyId+suffix[i],weaponFamilyId:familyId,
  originRarity:'Rara',evolutionStage:i,isWeaponEvolution:i>0,
  evolutionOf:i?familyId+suffix[i-1]:undefined,
  name:d.name,nome:d.name,rarita,rarity:rarita,kind:'support',category:'Arma di supporto',
  categoria:'Supporto',sottotipo:'Arma temporanea',elementId:'aerial',visualKey:'wind',
  nativeFace:true,visualPending:false,playable:true,acquisitionPending:false,
  maxCopiesPerDeck:{Rara:4,Epica:3,Leggendaria:2}[rarita],
  balancePending:true,weaponValuesNearFinal:false,balanceStatus:'PROVISIONAL_PVP_VALIDATION_PENDING',
  effectSpec:Object.freeze({type:'deployMachine',hp:1,power:0,damageMode:'designed-shot',
   elementId:'aerial',durationTurns:1,weaponProfile:p}),effectProposed:d.explain(p),
  visualBrief:d.name+' · Aria in movimento; nessun proiettile solido.'});
})));
export const WIND_SPECIAL_BY_ID=Object.freeze(Object.fromEntries(WIND_SPECIAL_WEAPONS.map(x=>[x.id,x])));
export const WIND_SPECIAL_EVOLUTIONS=Object.freeze(Object.fromEntries(WIND_SPECIAL_FAMILIES.map(id=>
 [id,Object.freeze(WIND_SPECIAL_WEAPONS.filter(x=>x.weaponFamilyId===id))])));
