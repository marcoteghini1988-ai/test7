import {scytheArt} from './windShear.js';
import {arkArt} from './capacitorArk.js';
import {titanArt} from './stormTitan.js';
import {thornArt} from './gravityThorn.js';
import {eclipseArt} from './sacrificialEclipse.js';
import {phoenixArt} from './energyPhoenix.js';
import {nebulaArt} from './nebulaShield.js';
import {relayArt} from './ionRelay.js';
import {binariaArt} from './binaria.js';
import {cartasondaArt} from './cartasonda.js';
import {silentPrismArt} from './silentPrism.js';
import {eliovetroArt} from './eliovetro.js';
import {risanestroArt} from './risanestro.js';
// Catalogo delle carte-navicella schierabili come supporto, senza legami
// obbligatori con la nave madre. Gli ID vecchi (due per famiglia) sono alias
// di sola compatibilita' per non invalidare i salvataggi e i test storici.
// Il catalogo ufficiale comprende 13 supporti con 13 passive distinte.
// I vecchi identificativi di supporto dei modelli ufficiali restano alias tecnici.
import {ESCORT_ARMORY} from '../escortArmory.js';
import {PHASE1_CATALOG} from '../phase1FleetCatalog.js';
import {fleetElements} from './elementalAffinities.js';
import {supportSkillFor,SUPPORT_SKILL_LABELS} from './supportAbilities.js';
import {SUPPORT_MODEL_DESIGNS,SUPPORT_MODEL_BY_SHIP_ID,officialSupportShipFor} from './supportModelRegistry.js';
import {isOfficialMotherId} from './officialMotherIds.js';

export const SUPPORT_ACTIVE_SLOTS=2;
// Riferimento alle sole tre famiglie fusione del sistema storico.
export const SUPPORT_FUSION_FAMILIES=Object.freeze(['L01','L03','L04']);
export const supportIdFor=(originShipId,originSlot)=>
 typeof originShipId==='string'&&Number.isInteger(originSlot)&&originSlot>=0&&originSlot<2?
 'support-'+originShipId.toLowerCase()+'-'+String(originSlot+1).padStart(2,'0'):null;
export const supportModelIdFor=shipId=>
 typeof shipId==='string'&&(SUPPORT_MODEL_BY_SHIP_ID[shipId]||isOfficialMotherId(shipId))?
 'support-model-'+shipId.toLowerCase():null;

// I nomi e ruoli derivano dall'effetto; i disegni provvisori vengono
// recuperati dalle scocche originali, senza richiedere nuovi asset ora.
const HISTORICAL_SHIPS=new Map(PHASE1_CATALOG.ships.map(ship=>[ship.id,ship]));
export const officialSupportModelIdFor=shipId=>
 supportModelIdFor(officialSupportShipFor(shipId));
export const SUPPORT_CATALOG=Object.freeze(SUPPORT_MODEL_DESIGNS.map(design=>{
 const template=HISTORICAL_SHIPS.get(design.templateMotherId);
 if(!template)throw Error('Scocca provvisoria supporto inesistente: '+design.shipId);
 const arm=ESCORT_ARMORY[template.id][design.originSlot];
 return Object.freeze({
  id:supportModelIdFor(design.shipId),name:design.name,role:design.role,
  originShipId:design.shipId,originShipName:design.name,originSlot:design.originSlot,
  shipModelId:design.shipId,templateMotherId:template.id,nativeShipModel:true,rarita:design.rarita,
  category:'Carta navicella',visual:design.shipId==='C04'?scytheArt(design.rarita,'front'):
   design.shipId==='L04'?arkArt(design.rarita,'front'):
   design.shipId==='L03'?titanArt(design.rarita,'front'):
   design.shipId==='L02'?thornArt(design.rarita,'front'):
   design.shipId==='L01'?eclipseArt(design.rarita,'front'):
   design.shipId==='E03'?phoenixArt(design.rarita,'front'):
   design.shipId==='E01'?nebulaArt(design.rarita,'front'):
   design.shipId==='R02'?relayArt(design.rarita,'front'):
   design.shipId==='R01'?binariaArt(design.rarita,'front'):
   design.shipId==='C03'?cartasondaArt(design.rarita,'front'):
   design.shipId==='C02'?silentPrismArt(design.rarita,'front'):
   design.shipId==='C01'?eliovetroArt(design.rarita,'front'):
   design.shipId==='N00'?risanestroArt(design.rarita,'front'):'/assets/escorts/'+template.id+'_escort_'+(design.originSlot+1)+'.svg',
  visualBrief:design.visualBrief,visualPlaceholder:!['N00','C01','C02','C03','C04','R01','R02','E01','E03','L01','L02','L03','L04'].includes(design.shipId),
  elementId:design.elementId,inheritedElement:false,
  independentNormalAttack:false,skillId:design.skillId,
  skillName:SUPPORT_SKILL_LABELS[design.skillId],
  freelyCombinable:true,duplicatesAllowed:true,fusionFamily:null
 });
}));
// Conserviamo le vecchie identita' nei dati caricabili, ma non appaiono
// come ulteriori modelli acquistabili o selezionabili nel catalogo nuovo.
export const LEGACY_SUPPORT_CATALOG=Object.freeze(PHASE1_CATALOG.ships.flatMap(ship=>
 ESCORT_ARMORY[ship.id].map((model,index)=>{
  const skillId=supportSkillFor(ship.id,index);
  return Object.freeze({
   id:supportIdFor(ship.id,index),name:model.name,role:model.role,
   originShipId:ship.id,originShipName:ship.nome,originSlot:index,
   shipModelId:ship.id,nativeShipModel:false,legacySupport:true,
   category:'Navicella di supporto (storica)',
   visual:ship.id==='E01'&&index===0?nebulaArt('Epica','front'):
    ship.id==='R02'&&index===1?relayArt('Rara','front'):
    ship.id==='R01'&&index===1?binariaArt('Rara','front'):'/assets/escorts/'+ship.id+'_escort_'+(index+1)+'.svg',
   elementId:fleetElements(ship.id)[0],inheritedElement:false,
   independentNormalAttack:false,skillId,skillName:SUPPORT_SKILL_LABELS[skillId],
   freelyCombinable:true,duplicatesAllowed:true,
   fusionFamily:SUPPORT_FUSION_FAMILIES.includes(ship.id)?ship.id:null
  });
 })));
// Quattro alias in più per i modelli storici non esposti nel catalogo a 13.
const LEGACY_MODEL_ALIASES=Object.freeze(PHASE1_CATALOG.ships
 .filter(ship=>!SUPPORT_CATALOG.some(def=>def.shipModelId===ship.id))
 .map(ship=>{
  const originSlot=0,model=ESCORT_ARMORY[ship.id][originSlot];
  const skillId=supportSkillFor(ship.id,originSlot);
  return Object.freeze({id:supportModelIdFor(ship.id),name:ship.nome,
   role:model.role,originShipId:ship.id,originShipName:ship.nome,
   originSlot,shipModelId:ship.id,nativeShipModel:false,legacySupport:true,
   category:'Navicella storica (non nel catalogo ufficiale)',
   visual:'/assets/escorts/'+ship.id+'_escort_1.svg',
   elementId:fleetElements(ship.id)[0],inheritedElement:false,
   independentNormalAttack:false,skillId,skillName:SUPPORT_SKILL_LABELS[skillId],
   freelyCombinable:true,duplicatesAllowed:true,fusionFamily:null});
 }));
export const SUPPORT_CATALOG_BY_ID=Object.freeze(Object.fromEntries(
 [...LEGACY_SUPPORT_CATALOG,...LEGACY_MODEL_ALIASES,...SUPPORT_CATALOG]
  .map(entry=>[entry.id,entry])
));
export const supportDefinition=id=>SUPPORT_CATALOG_BY_ID[id]||null;
if(SUPPORT_CATALOG.length!==13||
 new Set(SUPPORT_CATALOG.map(s=>s.skillId)).size!==13||
 new Set(SUPPORT_CATALOG.map(s=>s.shipModelId)).size!==SUPPORT_CATALOG.length||
 !SUPPORT_CATALOG.every(s=>s.elementId&&s.skillId))
 throw Error('Il catalogo delle carte-navicella non e completo');
