import {hasStrategyFront,strategyFrontFields} from './strategyFronts.js';
import {remoteRobotFolder} from './terrainRobotFronts.js';
import {hasRobotFront,robotFrontFields} from './robotFrontFields.js';
import {fanFragmentVariant} from './fanFragmentSpec.js';
import {normalizeCardTextLocale} from './cardTextLocale.js';
import {CARD_CATEGORY_COLORS} from './fleetNext/cardCategory.js';
import en from './fleetNext/fanFragmentTexts.en.json' with {type:'json'};
import it from './fleetNext/fanFragmentTexts.it.json' with {type:'json'};

// Pages streams selected batches from the same revision as the app.
export function fullBleedArt(id){
 const path=(import.meta.env?.BASE_URL||'/')+'assets/fleet-weapon-fronts/full-bleed/';
 const dir=hasStrategyFront(id)?'strategy01':remoteRobotFolder(id);
 if(dir){
  const remote=import.meta.env?.VITE_ASSET_ROOT;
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
 if(!fullBleedArt(id))return null;
 const locale=normalizeCardTextLocale(language),words=copy[locale];
 if(hasStrategyFront(id))return strategyFrontFields(id,locale);
 if(hasRobotFront(id))return robotFrontFields(id,locale);
 const {name,values:v}=(locale==='it'?it:en)[id];
 // These are the approved strategic print values, not the legacy deck profile.
 const primary='ATK '+v[10]+' HP', cost='0 '+words.energy, duration=v[7]+' '+words.turn;
 return {locale,name,category:v[2],element:v[5],rarity:v[3],tier:fanFragmentVariant(id).tier,
  accent:CARD_CATEGORY_COLORS.weapon,labelColor:'#ff9788',glyph:'robot',elementGlyph:'fire',
  primary,lines:words.lines,cost,duration,
  description:[primary,...words.lines,cost+' · '+duration].join(' ')};
}
