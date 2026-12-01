import fs from 'node:fs';
import {WEAPON_NEAR_FINAL_BY_ID} from '../../../src/fleetNext/weaponRarityEvolutions.js';
import {createMaglioReviewBattle} from '../../../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from '../../../src/fleetNext/combat.js';
import {chargeElementalEnergy} from '../../../src/fleetNext/elementalAbilities.js';
const root=new URL('./',import.meta.url);
const specs=[
 ['weapon-designed-refrigerant-diffusore-marea-rarity-e','fan-epic','fan','Tidal Fan Diffuser'],
 ['weapon-designed-refrigerant-diffusore-marea-rarity-l','fan-legendary','fan','Tidal Fan Diffuser'],
 ['weapon-designed-refrigerant-torretta-crioguidata','turret-rare','tracking','Hydrotracking Turret'],
 ['weapon-designed-refrigerant-torretta-crioguidata-rarity-e','turret-epic','tracking','Hydrotracking Turret'],
 ['weapon-designed-refrigerant-torretta-crioguidata-rarity-l','turret-legendary','tracking','Hydrotracking Turret'],
 ['weapon-designed-refrigerant-ariete-fosse','ram-rare','ram','Abyssal Hydraulic Ram']
];
const slugs={Rara:'rara',Epica:'epica',Leggendaria:'leggendaria'},labels={Rara:'RARE',Epica:'EPIC',Leggendaria:'LEGENDARY'};
const cards=specs.map(([id,key,kind,nameEnProposed])=>{
 const c=WEAPON_NEAR_FINAL_BY_ID[id];if(!c||c.elementId!=='refrigerant')throw Error('Missing Water card '+id);
 const p=c.effectSpec.weaponProfile;
 return {id,key,kind,nameEnProposed,nameCatalogIt:c.name,elementId:c.elementId,rarity:c.rarita,
  raritySlug:slugs[c.rarita],label:labels[c.rarita],baseDamage:p.baseDamage||p.damages[0],
  ...(p.damages?{damageTiers:p.damages,energyPhysicalCardCounts:[0,1,2],energyConsumed:false}:{}),
  ...(p.extraDamage?{extraDamage:p.extraDamage,characterCondition:'active character; another target if available; bonus may bypass support cover; Defenses apply'}:{}),
  durationTurns:c.effectSpec.durationTurns,shotCount:1,artPath:'art/'+key+'.png',frontApproved:false,effectUserApproved:false};
});
const checks=[];
for(const c of cards)for(const level of c.kind==='tracking'?[0,1]:[0,1,2]){
 const b=createMaglioReviewBattle({cardId:c.id,supports:true});
 for(const s of Object.values(b.sides)){
  s.hand=[c.id];s.deck=[];s.discard=[];s.energyPile=[];s.elementalCharges={};s.generatorReadyAtTurn=999;
  for(const e of s.escorts){e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
  // Isolated fixture condition, not a new character card or pairing.
  if(c.kind==='tracking'){if(level)s.commander={id:'preview-character-active',untilPly:99};}
  else for(let i=0;i<level;i++)chargeElementalEnergy(s,'refrigerant','energy-refrigerant',{allowAnyElement:true});
 }
 const r=resolvePreparedFleetTurn(b,'A',{cards:[0],pass:true,targetKind:'escort',targetId:b.sides.B.escorts[0].id,partId:'weapons'},b.turnStartedAtMs+1000);
 if(!r.ok)throw Error(r.reason);
 const hits=r.events.filter(e=>e.cardId===c.id&&Array.isArray(e.impacts)).flatMap(e=>e.impacts);
 const expectedCount=c.kind==='fan'?1+level:c.kind==='tracking'?1+level:1;
 if(hits.length!==expectedCount)throw Error('Hit count mismatch '+c.id);
 const nominal=c.kind==='tracking'?c.baseDamage:c.damageTiers[level];
 if(hits[0].actualDamage!==nominal)throw Error('Printed damage mismatch '+c.id);
 if(c.kind==='tracking'&&level&&hits[1].actualDamage!==c.extraDamage)throw Error('Bonus damage mismatch '+c.id);
 if(c.kind!=='tracking'&&r.battle.sides.A.energyPile.length!==level)throw Error('Unexpected Energy spending');
 checks.push({id:c.id,condition:level,hits:hits.map(h=>({rawNominal:h.nominalDamage,appliedPower:h.appliedPower,actualDamage:h.actualDamage,targetKind:h.targetKind})),energyCardsRemaining:r.battle.sides.A.energyPile.length});
}
fs.writeFileSync(new URL('cards.json',root),JSON.stringify({date:'2026-12-01',sourceCommit:'fbfac03e93a0a37f6872810e6969b2bdb9da0177',defaultLocale:'en',frontsApproved:false,directionsApproved:false,reviewOnly:true,activeFrontCount:94,cards},null,2)+'\n');
fs.writeFileSync(new URL('engine-checks.json',root),JSON.stringify({note:'Offline checks of existing mechanics, not live effect verification. Character presence isolated; no new pairing defined.',checks},null,2)+'\n');
console.log(JSON.stringify({cards:cards.length,engineScenarios:checks.length,activeFrontsUnchanged:94}));
