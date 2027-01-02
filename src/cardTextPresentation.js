import {pairedComboHas} from './pairedComboMedia.js';
import {standaloneComboHas} from './standaloneComboMedia.js';
import {legacyRobotEnergyCost} from './fleetNext/robotLegacyEnergy.js';
import {namedElemental} from './namedElementalVfx.js';
import {hasExpansionFront} from './robotExpansionFronts.js';
import {fulmineAttack} from './fulmineAttacks.js';
import {replacementFields} from './replacementFaces.js';
import {restyled111Fields} from './restyled111Fronts.js';
import {hasEnergy40Front} from './energy40Fronts.js';
import {hasCounter40Front} from './counter40Fronts.js';
import {hasStrategyFront} from './strategyFrontRegistry.js';
import {fullBleedFields} from './fullBleedCard.js';
import {hasLegendaryFront,fullBleedFields as namedFullBleedFields} from './legendaryFronts.js';
import {guardianComboCard} from './overhaul/guardianComboCards.js';
import {strategyOverhaulText} from './overhaul/strategyCardArt.js';
import {characters} from './fleetNext/launchCharacters.js';
import {shadowVariant} from './shadowBatchSpec.js';
import {batchShadowWords,batchShadowTextFields,batchShadowSvg} from './shadowBatchCardText.js';
import {antilightVariant} from './antilightPiercerSpec.js';
import {shadowCardText,antilightTextFields,shadowTextSvg} from './antilightCardText.js';
import {waterWeaponVariant} from './waterWeaponSpec.js';
import {iceWeaponVariant} from './iceWeaponSpec.js';
import {windCardWords,windCardFields} from './windCardText.js';
import {coreTargetingVariant} from './coreTargetingSpec.js';
import {fanFragmentVariant} from './fanFragmentSpec.js';
import {thermalFireVariant} from './thermalFireSpec.js';
import {batchWeaponVariant} from './weaponBatchSpec.js';
import {fireOverloadVariant} from './fireOverloadSpec.js';
import {cardWords as batchWords,textFields as batchFields,cardTextSvg as batchSvg} from './weaponBatchCardText.js';
import en from './fleetNext/cardTexts.en.json' with {type:'json'};
import it from './fleetNext/cardTexts.it.json' with {type:'json'};
import commandTexts from './fleetNext/commandTexts.json' with {type:'json'};
import strategyEn from './fleetNext/strategyTexts.en.json' with {type:'json'};
import strategyIt from './fleetNext/strategyTexts.it.json' with {type:'json'};
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import {getCardTextLocale,normalizeCardTextLocale} from './cardTextLocale.js';
import {LOCALIZED_WEAPON_CARD_IDS,APPROVED_STRATEGY_CARD_IDS,hasCardTextLayer,cardTextBasePath,strategyCardTextPath,robotAttackWords,robotAttackTextPath,CARD_TEXT_REGIONS} from './cardTextAssets.js';
export {LOCALIZED_WEAPON_CARD_IDS,hasCardTextLayer,cardTextBasePath} from './cardTextAssets.js';
import fontMetrics from './fleetNext/cardTextFontMetrics.json' with {type:'json'};
import {probeHammerVariant} from './probeHammerSpec.js';
import {cardWords,textFields} from './probeHammerCardText.js';
import {commandLanceVariant} from './commandLanceSpec.js';
import {cardWords as lanceWords,textFields as lanceFields} from './commandLanceCardText.js';
import {stormCapacitorVariant} from './stormCapacitorSpec.js';
import {cardWords as stormWords,textFields as stormFields,stormCardTextSvg} from './stormCapacitorCardText.js';
const stormCard=id=>{const v=stormCapacitorVariant(id),p=WEAPON_NEAR_FINAL_BY_ID[id]?.effectSpec.weaponProfile;return v&&{...v,duration:p.durationTurns,damage:p.baseDamage,bonus:p.perSupportDamage};};
const dictionaries={en,it};
const iceCard=id=>iceWeaponVariant(id)&&{id,rarity:WEAPON_NEAR_FINAL_BY_ID[id]?.rarita,kind:'ice'};
// The approved English PNG has these two engraved separators between its
// number fields. Draw them on the text layer in both locales over the clean base.
const icePanelDividers='<g stroke="#080d14" stroke-width="12" opacity=".8"><path d="M538 3482 H2534 M538 3817 H2534"/></g><g stroke="#ffe2d4" stroke-width="3" opacity=".60"><path d="M538 3482 H2534 M538 3817 H2534"/></g>';
const probeCard=id=>{const v=probeHammerVariant(id),c=WEAPON_NEAR_FINAL_BY_ID[id],p=c?.effectSpec.weaponProfile;return v&&{...v,duration:p.durationTurns,damage:p.baseDamage,bonus:p.comboBonusDamage||0};};
const lanceCard=id=>{const v=commandLanceVariant(id),p=WEAPON_NEAR_FINAL_BY_ID[id]?.effectSpec.weaponProfile;return v&&{...v,duration:p.durationTurns,damage:p.baseDamage,bonus:p.characterBonusDamage};};
const format=(text,values)=>text.replace(/\{(\w+)\}/g,(_,key)=>String(values[key]??''));
export function localizedCardText(definition,locale=getCardTextLocale()){
 if(!definition)return null;
 if(legacyRobotEnergyCost(definition.id)||fulmineAttack(definition.id)||namedElemental(definition.id)){const f=namedFullBleedFields(definition.id,locale);if(f)return f;}
 const illustrated=replacementFields(definition.id,locale)??restyled111Fields(definition.id,locale)??fullBleedFields(definition.id,locale);
 if(illustrated&&!(definition.counterMode&&hasCounter40Front(definition.id)))return illustrated;
 if(characters[definition.id]){
  const l=normalizeCardTextLocale(locale),d=characters[definition.id][l];
  return {name:d.name,description:d.duration+' · '+d.body,rarity:d.rar,category:l==='it'?'PERSONAGGIO':'CHARACTER'};
 }
 if(Object.hasOwn(commandTexts,definition.id)){
  const lang=normalizeCardTextLocale(locale);
  return {...commandTexts[definition.id][lang],category:(lang==='it'?strategyIt:strategyEn).category,
   rarity:dictionaries[lang].rarities[definition.rarita]};
 }
 if(definition.counterMode){
  const lang=normalizeCardTextLocale(locale);
  return {name:lang==='it'?definition.nome:definition.name,description:lang==='it'?definition.descriptionIt:definition.description,category:'COUNTER',rarity:dictionaries[lang].rarities[definition.rarita]};
 }
 if(Object.hasOwn(robotAttackWords,definition.id))return {...robotAttackWords[definition.id][normalizeCardTextLocale(locale)],category:'ROBOT ATTACK'};
 if(shadowVariant(definition.id))return batchShadowWords(definition.id,normalizeCardTextLocale(locale));
 if(antilightVariant(definition.id))return shadowCardText(definition.id,normalizeCardTextLocale(locale));
 const wind=windCardWords(definition.id,normalizeCardTextLocale(locale));
 if(wind)return {name:wind.title.join(' '),category:wind.category,rarity:wind.rarity,
  description:`${wind.duration} · ${wind.damageLabel}: ${wind.damage} · ${wind.defenseLabel}: ${wind.defense} · ${wind.target}`};
 if(definition.id==='strategy-inherit-robot-turns')return strategyOverhaulText(definition.id,normalizeCardTextLocale(locale));
 if(definition.effectSpec?.type==='approvedStrategy'){
  const text=normalizeCardTextLocale(locale)==='it'?strategyIt:strategyEn;
  const n=definition.effectSpec.number,tier=definition.effectSpec.tier;
  const italian=normalizeCardTextLocale(locale)==='it';
  const description=n===38?(tier===4?text.energyAll:
   format(text.energy,{count:tier,cardWord:italian?
    (tier===1?'carta Energia fisica':'carte Energia fisiche'):
    (tier===1?'card':'cards')})):n>=34&&n<=37?
   (tier===4?text.permanent[n]:format(text.suspension[n],{turns:tier,
    turnWord:italian?(tier===1?'turno avversario':'turni avversari'):
     (tier===1?'turn':'turns')})):
   text.descriptions[n];
  const dictionary=dictionaries[normalizeCardTextLocale(locale)];
  return {name:text.names?.[n]||format(text.name,{number:String(n).padStart(2,'0')}),
   description,category:text.category,rarity:dictionary.rarities[definition.rarita]};
 }
 if(iceWeaponVariant(definition.id)||waterWeaponVariant(definition.id)||coreTargetingVariant(definition.id)||fanFragmentVariant(definition.id)||thermalFireVariant(definition.id)){const w=batchWords(iceCard(definition.id)||waterWeaponVariant(definition.id)||coreTargetingVariant(definition.id)||fanFragmentVariant(definition.id)||thermalFireVariant(definition.id),normalizeCardTextLocale(locale));return {name:w.name,description:w.description,category:w.values[2],rarity:w.values[3]};}
 const dictionary=dictionaries[normalizeCardTextLocale(locale)];
 if(definition.id==='weapon-designed-plasma-condensatore-pirobalistico'||
  definition.weaponFamilyId==='weapon-designed-plasma-condensatore-pirobalistico'){
  const p=definition.effectSpec.weaponProfile;
  return {name:dictionary.capacitorName,
   description:format(dictionary.capacitorDescription,{damages:p.damages.join(' / ')}),
   category:dictionary.weapon,rarity:dictionary.rarities[definition.rarita]};
 }
 if(fireOverloadVariant(definition.id)||batchWeaponVariant(definition.id)){const w=batchWords(fireOverloadVariant(definition.id)||batchWeaponVariant(definition.id),normalizeCardTextLocale(locale));return {name:w.name,description:w.description,category:w.values[2],rarity:w.values[3]};}
 if(stormCapacitorVariant(definition.id)){const w=stormWords(stormCard(definition.id),normalizeCardTextLocale(locale));return {name:w.name,description:w.description,category:w.values[2],rarity:w.values[3]};}
 if(commandLanceVariant(definition.id)){const w=lanceWords(lanceCard(definition.id),normalizeCardTextLocale(locale));return {name:w.name,description:w.description,category:w.values[2],rarity:w.values[3]};}
 if(probeHammerVariant(definition.id)){const c=probeCard(definition.id),w=cardWords(c,normalizeCardTextLocale(locale));return {name:w.name,description:w.description,category:w.values[2],rarity:w.values[3]};}
 if(typeof definition.id==='string'&&hasCardTextLayer(definition.id)&&!hasLegendaryFront(definition.id)){
  const source=WEAPON_NEAR_FINAL_BY_ID[definition.id],p=source.effectSpec.weaponProfile;
  return {name:dictionary.coreName,description:format(dictionary.coreDescription,{stages:p.damageStages.join(' / '),turns:p.durationTurns}),
   category:dictionary.weapon,rarity:dictionary.rarities[source.rarita]};
 }
 if(definition.effectSpec?.type==='energy'){
  const spec=definition.effectSpec,element=dictionary.elements[spec.elementId]||spec.elementId;
  return {name:format(dictionary.energyName,{element}),description:format(dictionary.energyDescription,{element,charges:spec.charges||1,chargeWord:(spec.charges||1)===1?dictionary.charge:dictionary.charges}),
   category:dictionary.energy,rarity:dictionary.rarities[definition.rarita]};
 }
 if(guardianComboCard(definition.id)){const c=guardianComboCard(definition.id),n=c.effectSpec.summons.length;return {name:locale==='it'?c.nome:c.name,category:locale==='it'?'STRATEGIA':'STRATEGY',rarity:c.mythic?(locale==='it'?'MITICA':'MYTHIC'):(locale==='it'?'LEGGENDARIA':'LEGENDARY'),description:locale==='it'?'Evoca '+n+' Macchine Madri indipendenti. Un solo attacco combinato somma i loro attacchi base senza consumare Energia.':'Summon '+n+' independent Mother Machines. One combined attack sums their base attacks without consuming Energy.'};}
 if(definition.effectSpec?.type==='fusionMaterial')return {name:normalizeCardTextLocale(locale)==='en'?definition.name.replaceAll('Mammut di Basalto','Basalt Mammoth'):definition.nome||definition.name,description:locale==='en'?definition.description:definition.descriptionIt,category:locale==='en'?'FUSED SUPPORT':'MACCHINA FUSA',rarity:dictionary.rarities[definition.rarita]};
 if(definition.id==='fusion-ship-universal')return {name:locale==='en'?definition.name:definition.nome,description:locale==='en'?definition.description:definition.effectProposed,category:dictionary.catalogCategories.shipFusion,rarity:dictionary.rarities[definition.rarita]};
 if(definition.effectSpec?.type==='shipFusion'){
  const knownName=dictionary.catalogNames?.[definition.id];
  const ship=knownName?.split(' — ')[1]||definition.fusionShipName;
  return {name:knownName||format(dictionary.fusionName,{ship}),
   description:dictionary.catalogDescriptions?.[definition.id]||
    format(dictionary.fusionDescription,{ship}),
   category:dictionary.catalogCategories.shipFusion,
   rarity:dictionary.rarities[definition.rarita]};
 }
 // Nomi con chiavi stabili anche per i terreni ambientali e i supporti.
 // Una unità già fusa conserva il nome composto dai suoi modelli reali.
 const nameKey=[definition.id,definition.code,
  ...(!definition.fused?[definition.catalogSupportId]:[])]
  .find(key=>dictionary.catalogNames?.[key]);
 if(nameKey){
  const descriptionKey=nameKey.startsWith('ET-REFRIGERANT-EQ-')?'ET-REFRIGERANT-EQ':
    nameKey.startsWith('ET-RADIANT-ATT-')?'ET-RADIANT-ATT':nameKey;
  const translated=dictionary.catalogDescriptions?.[descriptionKey];
  const kind=definition.effectSpec?.type==='shipFusion'?'shipFusion':
   definition.kind||(nameKey.startsWith('support-')?'support':
    nameKey==='T01'||nameKey==='T03'||nameKey.startsWith('terrain-')?'terrain':null);
  return {name:dictionary.catalogNames[nameKey],
   description:translated?format(translated,{percent:definition.attackPercent,amount:definition.amount}):
    definition.description||definition.effectProposed,
   category:dictionary.catalogCategories?.[kind],
   rarity:dictionary.rarities[definition.rarita||definition.rarityDraft]};
 }
 return null;
}
export const cardTextName=definition=>localizedCardText(definition)?.name||definition?.nome||definition?.name;
export const cardTextDescription=(definition,fallback)=>localizedCardText(definition)?.description||fallback;
export const cardTextRemainingEnergy=(charges,locale=getCardTextLocale())=>{
 const d=dictionaries[normalizeCardTextLocale(locale)];
 return charges===1?d.energyRemainingOne:format(d.energyRemaining,{charges});
};
export function cardTextFields(id,locale=getCardTextLocale()){
 if(pairedComboHas(id)||standaloneComboHas(id)||hasExpansionFront(id)||hasLegendaryFront(id)||hasEnergy40Front(id)||hasCounter40Front(id)||!hasCardTextLayer(id))return null;
 const engraving=robotAttackWords[id]?.[normalizeCardTextLocale(locale)]?.printed;
 if(engraving)return engraving.map(([text,x,y,size])=>({text,x,y,size}));
 if(antilightVariant(id))return antilightTextFields(id,normalizeCardTextLocale(locale));
 if(shadowVariant(id))return batchShadowTextFields(id,normalizeCardTextLocale(locale));
 if(windCardWords(id))return windCardFields(id,normalizeCardTextLocale(locale));
 if(iceWeaponVariant(id)||waterWeaponVariant(id)||coreTargetingVariant(id)||fanFragmentVariant(id)||thermalFireVariant(id)||fireOverloadVariant(id)||batchWeaponVariant(id))return batchFields(iceCard(id)||waterWeaponVariant(id)||coreTargetingVariant(id)||fanFragmentVariant(id)||thermalFireVariant(id)||fireOverloadVariant(id)||batchWeaponVariant(id),normalizeCardTextLocale(locale)).map(f=>({...f,size:Number(f.size.toFixed(3))}));
 if(stormCapacitorVariant(id))return stormFields(stormCard(id),normalizeCardTextLocale(locale)).map(f=>({...f,size:Number(f.size.toFixed(3))}));
 if(commandLanceVariant(id))return lanceFields(lanceCard(id),normalizeCardTextLocale(locale)).map(f=>({...f,size:Number(f.size.toFixed(3))}));
 if(probeHammerVariant(id))return textFields(probeCard(id),normalizeCardTextLocale(locale)).map(f=>({...f,size:Number(f.size.toFixed(3))}));
 const d=dictionaries[normalizeCardTextLocale(locale)],c=WEAPON_NEAR_FINAL_BY_ID[id],p=c.effectSpec.weaponProfile;
 const values=[...d.coreTitle,d.weapon,d.rarities[c.rarita],d.elementLabel,d.lightning,d.durationLabel,
  p.durationTurns,p.durationTurns===1?d.turn:d.turns,d.damageLabel,p.damageStages.join(' / '),d.rechargeLabel,
  ...d.rechargeLines,d.target,d.action];
 const layout=[[1536,416,102,''],[1536,502,105,''],[1536,2925,91,''],[1536,4250,91,''],
  [1045,3202,85,'minor'],[1158,3355,80,'strong'],[2024,3202,88,'minor'],[1930,3355,152,'number'],
  [2220,3355,104,'strong'],[1042,3547,78,'minor'],[1190,3700,80,'number'],[2056,3547,64,'minor'],
  [2056,3620,64,'strong'],[2056,3692,64,'strong'],[2056,3764,64,'strong'],[1138,3933,108,'strong'],[2160,3933,95,'strong']];
 const widths=[1690,1690,800,810,900,720,760,180,390,1010,650,1040,1000,1000,1000,620,720];
 return layout.map(([x,y,size,weight],i)=>{
  const text=String(values[i]),spacing=weight==='minor'?4:1,stroke=weight==='number'?12:weight==='strong'?9:7;
  const advance=[...text].reduce((n,c)=>n+(fontMetrics.advances[c]??fontMetrics.advances['M']),0)/fontMetrics.unitsPerEm;
  const fitted=Math.min(size,(widths[i]-stroke*2-spacing*Math.max(0,text.length-1))/advance);
  return {x,y,size:Number(fitted.toFixed(3)),weight,text,maxWidth:widths[i]};
 });
}
const colors={Comune:['#e5edf1','#a9b9c4','#d0dce2'],Rara:['#fff0d6','#d38c5b','#f3c393'],Epica:['#ffffff','#8799a9','#e4edf4'],Leggendaria:['#ffffff','#74dafa','#d99ff3']};
const xml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function cardTextSvgContents(id,locale=getCardTextLocale(),unique='card'){
 if(pairedComboHas(id)||standaloneComboHas(id))return ''; // handled by the native FullBleedInk patch and locale fields
 const engraving=robotAttackTextPath(id,normalizeCardTextLocale(locale));
 if(engraving)return `<image href="${engraving}" x="0" y="0" width="3072" height="4608"/>`;
 if(APPROVED_STRATEGY_CARD_IDS.includes(id))return `<image href="${strategyCardTextPath(id,normalizeCardTextLocale(locale))}" x="0" y="0" width="3072" height="4608"/>`;
 // The remaining Strategy fallback images already contain their lettering.
 if(hasStrategyFront(id))return '';
 if(antilightVariant(id)||shadowVariant(id)){
  const draw=antilightVariant(id)?shadowTextSvg:batchShadowSvg;
  return draw(id,normalizeCardTextLocale(locale),unique).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
 }
 if(iceWeaponVariant(id))return icePanelDividers+batchSvg(iceCard(id),normalizeCardTextLocale(locale),unique).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
 if(waterWeaponVariant(id)||coreTargetingVariant(id)||fanFragmentVariant(id)||thermalFireVariant(id)||fireOverloadVariant(id)||batchWeaponVariant(id))return batchSvg(waterWeaponVariant(id)||coreTargetingVariant(id)||fanFragmentVariant(id)||thermalFireVariant(id)||fireOverloadVariant(id)||batchWeaponVariant(id),normalizeCardTextLocale(locale),unique).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
 if(stormCapacitorVariant(id))return stormCardTextSvg(stormCard(id),normalizeCardTextLocale(locale),unique).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
 const fields=cardTextFields(id,locale);if(!fields)return '';
 const c=WEAPON_NEAR_FINAL_BY_ID[id],p=colors[c.rarita],prism=c.rarita==='Leggendaria';
 const prefix='card-text-'+unique.replace(/[^a-zA-Z0-9_-]/g,''),gradient=prefix+'-material',shadow=prefix+'-shadow',clip=prefix+'-clip';
 const stops=prism?'<stop stop-color="#ffffff"/><stop offset=".2" stop-color="#80e5ff"/><stop offset=".46" stop-color="#ffffff"/><stop offset=".78" stop-color="#e5b4fa"/><stop offset="1" stop-color="#ffffff"/>':`<stop stop-color="${p[0]}"/><stop offset=".52" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/>`;
 return `<defs><linearGradient id="${gradient}" x1="0" y1="0" x2="${prism?'1':'.35'}" y2="${prism?'0':'1'}">${stops}</linearGradient><filter id="${shadow}"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#070e17" flood-opacity=".85"/></filter><clipPath id="${clip}">${CARD_TEXT_REGIONS.map(r=>`<rect x="${r.left}" y="${r.top}" width="${r.width}" height="${r.height}"/>`).join('')}</clipPath></defs>`+
  `<g clip-path="url(#${clip})"><g filter="url(#${shadow})" fill="url(#${gradient})" stroke="#121a23" paint-order="stroke fill" text-anchor="middle" dominant-baseline="middle" font-family="Eclissi Vettore, sans-serif">`+
  fields.map(f=>`<text x="${f.x}" y="${f.y}" font-size="${f.size}" font-weight="${f.weight==='strong'||f.weight==='number'?600:400}" stroke-width="${f.weight==='number'?12:f.weight==='strong'?9:7}" letter-spacing="${f.weight==='minor'?4:1}">${xml(f.text)}</text>`).join('')+'</g></g>';
}

