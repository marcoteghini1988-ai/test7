import fs from 'node:fs';
import {WEAPON_NEAR_FINAL_BY_ID} from '../../../src/fleetNext/weaponRarityEvolutions.js';

const root=new URL('./',import.meta.url);
const families=[
 ['low','weapon-designed-refrigerant-bassa-marea','Low Tide Cannon',['r','e','l']],
 ['high','weapon-designed-refrigerant-alta-marea','High Tide Cannon',['e','l']],
 ['lateral','weapon-design-20261126-refrigerant-marea-laterale','Lateral Tide Conduit',['r','e','l']],
 ['isobar','weapon-design-20261126-refrigerant-pressione-isobarica','Isobaric Pressure Disruptor',['r','e','l']],
 ['ram','weapon-designed-refrigerant-ariete-fosse','Abyssal Hydraulic Ram',['e','l']]
];
const names={r:['Rara','rara','RARE'],e:['Epica','epica','EPIC'],l:['Leggendaria','leggendaria','LEGENDARY']};
const cards=families.flatMap(([kind,familyId,nameEnProposed,rarities])=>rarities.map(suffix=>{
 const id=suffix===rarities[0]&&suffix!=='e'&&kind!=='ram'||kind==='high'&&suffix==='e'?
  familyId:familyId+'-rarity-'+suffix;
 const c=WEAPON_NEAR_FINAL_BY_ID[id];if(!c)throw Error('Missing catalog '+id);
 const p=c.effectSpec.weaponProfile,[rarity,raritySlug,label]=names[suffix];
 if(c.elementId!=='refrigerant'||c.rarita!==rarity)throw Error('Rarity/element mismatch '+id);
 const key=kind+'-'+({r:'rare',e:'epic',l:'legendary'}[suffix]);
 return {id,key,kind,nameEnProposed,nameCatalogIt:c.name,elementId:c.elementId,
  rarity,raritySlug,label,baseDamage:p.baseDamage,
  ...(kind==='low'?{damagePerDiscard:p.damagePerDiscard,maxDiscardCards:p.maxDiscardCards}:{}),
  ...(kind==='high'?{comboMultiplier:p.comboMultiplier,maxDamage:p.maxDamage}:{}),
  ...(kind==='lateral'?{commandRate:p.commandRate}:{}),
  ...(kind==='ram'?{damageTiers:p.damages,energyPhysicalCardCounts:[0,1,2]}:{}),
  energyConsumed:false,durationTurns:c.effectSpec.durationTurns,
  artPath:kind==='ram'?'../water-ram-evolutions-20261201/art/'+key+'.png':'art/'+key+'.png',
  frontApproved:false,effectUserApproved:false,tier:{r:1,e:2,l:3}[suffix],batch20261201Completion:true};
}));
if(cards.length!==13||new Set(cards.map(c=>c.id)).size!==13)throw Error('Water completion must contain thirteen variants');
const manifest={date:'2026-12-01',sourceCommit:'0418ecb804d62dc4ea5d0e5264b520e50e8a86a9',defaultLocale:'en',frontsApproved:false,reviewOnly:true,cards};
fs.writeFileSync(new URL('cards.json',root),JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(new URL('../../../src/fleetNext/waterCompletionCards20261201.json',root),JSON.stringify(cards,null,2)+'\n');
console.log(JSON.stringify({families:families.length,variants:cards.length,reviewOnly:true}));
