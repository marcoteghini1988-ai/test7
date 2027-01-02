import {pairedComboHas,pairedComboFacePath,pairedComboFields} from './pairedComboMedia.js';
import {standaloneComboHas,standaloneComboFrontPath,standaloneComboFields} from './standaloneComboMedia.js';
import {energy40Art,energy40Fields,hasEnergy40Front} from './energy40Fronts.js';
import {expansionFrontPath,expansionFrontFields,hasExpansionFront} from './robotExpansionFronts.js';
import {hasCounter40Front,counter40Fields} from './counter40Fronts.js';
import {hasD02Front,d02Fields} from './counterD02Fronts.js';
import {hasStrategy03Front,hasStrategyFront,strategyFrontFields} from './strategyFrontRegistry.js';
import {remoteRobotFolder} from './terrainRobotFronts.js';
import {hasRobotFront,robotFrontFields} from './robotFrontFields.js';
import {fanFragmentVariant} from './fanFragmentSpec.js';
import {normalizeCardTextLocale} from './cardTextLocale.js';
import {CARD_CATEGORY_COLORS} from './fleetNext/cardCategory.js';
import en from './fleetNext/fanFragmentTexts.en.json' with {type:'json'};
import it from './fleetNext/fanFragmentTexts.it.json' with {type:'json'};

// Pages can still point its other assets at a pre-release revision during staging.
// The approved Strategy and eleventh Robot Attack illustrations share this snapshot.
const approved54Root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/e402ccf5a12e9fc3432c60bddaef7c6f21aadf31/public/assets/';
const seventhRoot='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/94ef98cd8bacbecaf2adec56f1fa2854a66d12ea/public/assets/';
const strategy03Root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/7a3666f228102536ef48649c237bbfef7bc5e490/public/assets/';
export function fullBleedArt(id,language){
 if(pairedComboHas(id))return pairedComboFacePath(id,language);
 if(standaloneComboHas(id))return standaloneComboFrontPath(id);
 if(hasExpansionFront(id))return expansionFrontPath(id);
 if(hasEnergy40Front(id))return energy40Art(id);
 if(hasCounter40Front(id)){
  const assets=import.meta.env?.VITE_ASSET_ROOT?'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/82cb9f619123465827838a2aa95a878b79053f6c/public/assets/':(import.meta.env?.BASE_URL||'/')+'assets/';
  return assets+'counter-cards/defenses40/'+id+'.webp';
 }
 if(hasD02Front(id)){
  const assets=import.meta.env?.VITE_ASSET_ROOT?'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/0a89c3abbcea126174db21f9c1bfedc8bc977376/public/assets/':(import.meta.env?.BASE_URL||'/')+'assets/';
  return assets+'counter-cards/d02/'+id+'.webp';
 }
 const path=(import.meta.env?.BASE_URL||'/')+'assets/fleet-weapon-fronts/full-bleed/';
 const dir=hasStrategy03Front(id)?'strategy03':hasStrategyFront(id)?'strategy01':remoteRobotFolder(id);
 if(dir){
  const root=import.meta.env?.VITE_ASSET_ROOT;
  const remote=root&&dir==='strategy03'?strategy03Root:root&&dir==='seventh'?seventhRoot:root&&(dir==='strategy01'||dir==='eleventh')?approved54Root:root;
  const folder=remote?remote.replace(/\/+$/,'')+'/fleet-weapon-fronts/full-bleed/':path;
  return folder+dir+'/'+id+'.webp';
 }
 if(hasRobotFront(id))return path+id+'.webp';
 const variant=fanFragmentVariant(id);
 if(variant?.kind!=='fan')return null;
 return path+variant.key+'.webp';
}

const copy={
 it:{lines:['Colpisce Madre e Supporti.','Ignora la copertura della Madre.'],energy:'Energia',turn:'turno'},
 en:{lines:['Hits the Mother and Supports.',"Ignores the Mother's cover."],energy:'Energy',turn:'turn'}
};
export function fullBleedFields(id,language){
 if(pairedComboHas(id))return pairedComboFields(id,language);
 if(standaloneComboHas(id))return standaloneComboFields(id,language);
 if(hasExpansionFront(id))return expansionFrontFields(id,language);
 if(!fullBleedArt(id))return null;
 const locale=normalizeCardTextLocale(language),words=copy[locale];
 if(hasEnergy40Front(id))return energy40Fields(id,locale);
 if(hasCounter40Front(id))return counter40Fields(id,locale);
 if(hasD02Front(id))return d02Fields(id,locale);
 if(hasStrategyFront(id))return {...strategyFrontFields(id,locale),fixed:true};
 if(hasRobotFront(id)){
  const fields=robotFrontFields(id,locale);
  return remoteRobotFolder(id)==='eleventh'?{...fields,fixed:true}:fields;
 }
 const {name,values:v}=(locale==='it'?it:en)[id];
 // These are the approved strategic print values, not the legacy deck profile.
 const primary='ATK '+v[10]+' HP', cost='0 '+words.energy, duration=v[7]+' '+words.turn;
 return {locale,name,category:v[2],element:v[5],rarity:v[3],tier:fanFragmentVariant(id).tier,
  accent:CARD_CATEGORY_COLORS.weapon,labelColor:'#ff9788',glyph:'robot',elementGlyph:'fire',
  primary,lines:words.lines,cost,duration,
  description:[primary,...words.lines,cost+' · '+duration].join(' ')};
}
