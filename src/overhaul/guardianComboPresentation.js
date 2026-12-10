import {guardianEchoModelPath} from './officialMachineModels.js';
// Presentation-only contract. Every echo is emitted by the battle result;
// these constants supply the existing authored Mother art, never new units.
export const GUARDIAN_COMBO_IDS=Object.freeze({
 storm:'strategy-guardian-combo-storm',
 frost:'strategy-guardian-combo-frost',
 eclipse:'strategy-guardian-combo-eclipse',
 convergence:'strategy-guardian-combo-convergence'
});
export const GRAVITY_ECHO_ID='guardian-gravity-echo';
const model=(name,color,element)=>Object.freeze({name,color,element});
const metadata={
 C01:model('Lince Solare',0xff642b,'plasma'),
 E02:model('Vortiluce',0x6deacf,'aerial'),
 N00:model('Voltillery',0xc9efff,'ionic'),
 C02:model('Vespa di Vetro',0x2bc1ec,'refrigerant'),
 E01:model('Nefelarca',0xc7f5ff,'cryogenic'),
 L03:model('Titano Ossidiana',0xe6a764,'mineral'),
 L01:model('Eclisse Reale',0xffeda2,'radiant'),
 C03:model('Corvo a Impulsi',0xa67cf8,'void'),
 R01:model('Falco Binario',0xd6d7ee,'metallic')
};
const gravity=model('Gravity Echo',0xb485ff,'gravity');
export const GUARDIAN_COMBO_VISUALS=Object.freeze(metadata);
const families={
 [GUARDIAN_COMBO_IDS.storm]:{key:'storm',name:'Storm of Three',it:'Tempesta dei Tre',color:0xff9a35,frequency:106,modelIds:['C01','E02','N00'],haptic:[20,24,18,34,20,45,25,95]},
 [GUARDIAN_COMBO_IDS.frost]:{key:'frost',name:'Frozen Cataclysm',it:'Cataclisma Glaciale',color:0x9be7ff,frequency:78,modelIds:['C02','E01','L03'],haptic:[35,18,40,25,68,34,100]},
 [GUARDIAN_COMBO_IDS.eclipse]:{key:'eclipse',name:'Eclipse of Steel',it:'Eclissi d’Acciaio',color:0xd1b9f4,frequency:62,modelIds:['L01','C03','R01'],haptic:[15,34,50,24,30,20,115]},
 [GUARDIAN_COMBO_IDS.convergence]:{key:'convergence',name:'Convergence of Ten',it:'Convergenza dei Dieci',color:0xffe8bb,frequency:49,modelIds:['C01','E02','N00','C02','E01','L03','L01','C03','R01',GRAVITY_ECHO_ID],haptic:[24,20,24,20,24,20,24,20,55,38,160]}
};
export function guardianComboFamily(id){return families[id]||null}
export const guardianComboDuration=event=>guardianComboFamily(event?.cardId)?.key==='convergence'?8200:6200;
export const isGuardianComboEvent=event=>event?.kind==='guardian-combo'&&!!guardianComboFamily(event.cardId)&&Array.isArray(event.summons)&&event.summons.length>0;
const ASSET_ROOT=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
export function guardianComboFacePath(id,locale='en'){return guardianComboFamily(id)?`${ASSET_ROOT}/guardian-combo/${locale==='it'?'it':'en'}/${id}.webp`:null}
export function isGravityEcho(s){return s?.element==='gravity'||s?.elementId==='gravity'||s?.id===GRAVITY_ECHO_ID||s?.id==='gravity-echo'||s?.id==='gravity'}
const clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
export const guardianEase=x=>{x=clamp(x);return x*x*(3-2*x)};
export function guardianComboPlan(event,viewerWho='A',anchors={}){
 if(!isGuardianComboEvent(event))return null;
 const family=guardianComboFamily(event.cardId),who=event.who==='B'?'B':'A',targetSide=event.targetSide||((who==='A')?'B':'A');
 const actorNear=who===viewerWho,targetNear=targetSide===viewerWho,sign=actorNear?1:-1;
 const center=[225,400+sign*29],target=anchors.target||[225,targetNear?648:152];
 const source=anchors.source||[225,actorNear?708:92],ten=family.key==='convergence';
 const summons=event.summons.map((entry,index)=>{
  const m=isGravityEcho(entry)?gravity:metadata[entry.id]||metadata[entry.motherId]||null;
  const id=entry.id||entry.motherId;
  // Actor-side summoning ceremony holds a separate lane, not a slot.
  const outer=ten?index<5:false,local=ten?index%5:index;
  const x=ten?49+88*local:83+142*local;
  const y=400+sign*(ten?(outer?135:35):97);
  return {id,entry,index,name:m?.name||String(id||'Echo'),color:m?.color||family.color,
   modelPath:m&&!isGravityEcho(entry)?guardianEchoModelPath(id,ASSET_ROOT):null,
   gravity:isGravityEcho(entry),artOnly:isGravityEcho(entry),spawn:[x,source[1]],hold:[x,y],effect:m?.element||"gravity",size:ten?76:130};
 });
 return {family,who,targetSide,actorNear,targetNear,source,target,center,sign,event,summons,duration:guardianComboDuration(event)};
}
export function guardianComboFrame(plan,t){
 t=clamp(t);const count=plan.summons.length;
 const models=plan.summons.map(s=>{
  const delay=(s.index/(Math.max(1,count-1)))*.055;
  const arrival=guardianEase((t-.055-delay)/.22);
  const opacity=guardianEase((t-.035-delay)/.08)*(1-guardianEase((t-.90)/.09));
  return {...s,opacity,x:lerp(s.spawn[0],s.hold[0],arrival),y:lerp(s.spawn[1],s.hold[1],arrival),
    size:s.size*(.43+.57*arrival),arrival,rotation:Math.sin((t*5+s.index*.5)*Math.PI)*.025};
 });
 // Each independent elemental shot leaves its own machine; common contact time only.
 const shots=models.map(m=>{
  const launch=.43+(m.index%5)*.015+(count>3&&m.index>=5?.032:0);
  const u=clamp((t-launch)/(.79-launch)),fly=guardianEase(u);
  const dx=plan.target[0]-m.x,dy=plan.target[1]-m.y,len=Math.hypot(dx,dy)||1;
  const bend=(m.index%2?1:-1)*(count>3?22:16)*Math.sin(Math.PI*u);
  return {id:m.id,index:m.index,effect:m.effect,color:m.color,origin:[m.x,m.y],target:plan.target,
   x:lerp(m.x,plan.target[0],fly)-dy/len*bend,y:lerp(m.y,plan.target[1],fly)+dx/len*bend,
   angle:Math.atan2(dx,-dy),progress:u,launch,active:t>=launch&&t<.79,charge:guardianEase((t-.35)/.08)*(1-guardianEase((t-launch)/.05))};
 });
 const impact=guardianEase((t-.79)/.05)*(1-guardianEase((t-.88)/.11));
 return {t,models,shots,impact,cardOpacity:guardianEase(t/.035)*(1-guardianEase((t-.965)/.035)),
  phase:t<.13?'reveal':t<.35?'summon':t<.43?'charge':t<.79?'flight':t<.95?'impact':'depart'};
}
