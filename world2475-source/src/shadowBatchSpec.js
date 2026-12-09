import {WEAPON_NEAR_FINAL_BY_ID as catalog} from './fleetNext/weaponRarityEvolutions.js';

const planned='weapon-design-20261126-void-';
export const shadowFamilies=[
 ['ash','weapon-base-void-02',0,['Black Ash','Cannon'],['Cannone di','Cenere Nera']],
 ['blade','weapon-base-void-03',0,['Fractured','Eclipse Blade'],['Lama d’Eclisse','Franta']],
 ['rifle','weapon-base-void-04',1,['Deep Twilight','Rifle'],['Fucile del','Crepuscolo Profondo']],
 ['eclipse',planned+'eclissi-quantistica',1,['Quantum Eclipse','Launcher'],['Lanciatore a','Eclissi Quantistica']],
 ['inversion',planned+'inversione-vitale',1,['Vital Inversion','Disruptor'],['Disgregatore a','Inversione Vitale']],
 ['drone',planned+'drone-parassita',1,['Parasite','Drone'],['Drone','Parassita']],
 ['extractor',planned+'estrattore-materia-oscura',1,['Dark Matter','Extractor'],['Estrattore di','Materia Oscura']]
].map(([key,family,first,en,it])=>({key,family,first,en,it}));
const tiers=['common','rare','epic','legendary'],frames=['comune','rara','epica','leggendaria'];
const suffix=['','-rarity-r','-rarity-e','-rarity-l'];
export const shadowVariants=shadowFamilies.flatMap(f=>tiers.slice(f.first).map((slug,i)=>{
 const tier=i+f.first,id=f.family+(i?suffix[tier]:'');
 const effect=catalog[id].effectSpec,profile=effect.weaponProfile||effect;
 return {...f,id,tier,slug,frame:frames[tier],file:f.key+'-'+slug,damage:profile.baseDamage,profile};
}));
const ids=new Map(shadowVariants.map(v=>[v.id,v]));
export const shadowVariant=id=>ids.get(id);
export const resolvedShadowTiming={face:1200,launch:1320,contact:2120,end:2890};
export function shadowEffectProfile(id){
 const v=shadowVariant(id);if(!v)return null;
 const cue=phase=>'ombre_'+v.key+'_'+phase+'_'+v.tier;
 return {kind:'shadow-'+v.key,approved:true,tier:v.tier,sequence:v.file,renderer:'shadow',
  chargeMs:resolvedShadowTiming.launch-resolvedShadowTiming.face,
  flightMs:resolvedShadowTiming.contact-resolvedShadowTiming.launch,
  impactMs:resolvedShadowTiming.end-resolvedShadowTiming.contact,
  sound:{charge:cue('charge'),fire:cue('fire'),impact:cue('impact')}};
}
export function shadowActions(events=[]){
 const result=[],reveals=new Map(),drains=new Map();
 for(const event of events){
  const v=shadowVariant(event?.cardId);
  if(!v)continue;
  const e={...event,variant:v,action:'hit'};
  if(event.kind==='next-weapon-eclipse-reveal'){reveals.set(e.cardId,event);continue;}
  if(event.kind==='next-weapon-eclipse-hidden'){result.push({...e,action:'hide'});continue;}
  if(event.kind==='next-weapon-heal'){const drone=drains.get(e.who);
   result.push({...e,action:'heal',sourceTarget:e.droneTarget||drone?.targetId,sourceKind:drone?.targetKind});continue;}
  if(event.kind==='next-weapon-shot'){
   for(const impact of event.impacts||[]){
    const a={...e,...impact,returnInfo:reveals.get(e.cardId)};
    result.push(a);if(v.key==='drone')drains.set(e.who,a);
   }
  }else if(event.kind==='weapon-base-shot'){
   if(!event.targetKind||!event.targetId||(!event.projectileEmitted&&!event.defenseBlocked&&!event.actualDamage))continue;
   result.push(e);
  }
 }
 return result;
}
