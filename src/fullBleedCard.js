import {hasRobotFront,robotFrontFields} from './robotFrontFields.js';
import {fanFragmentVariant} from './fanFragmentSpec.js';
import {normalizeCardTextLocale} from './cardTextLocale.js';
import {CARD_CATEGORY_COLORS} from './fleetNext/cardCategory.js';
import en from './fleetNext/fanFragmentTexts.en.json' with {type:'json'};
import it from './fleetNext/fanFragmentTexts.it.json' with {type:'json'};

// Explicit opt-in. The other weapon in the same registry still uses its original panels.
export function fullBleedArt(id){
 const path=(import.meta.env?.BASE_URL||'/')+'assets/fleet-weapon-fronts/full-bleed/';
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
 if(hasRobotFront(id))return robotFrontFields(id,locale);
 const {name,values:v}=(locale==='it'?it:en)[id];
 // These are the approved strategic print values, not the legacy deck profile.
 const primary='ATK '+v[10]+' HP', cost='0 '+words.energy, duration=v[7]+' '+words.turn;
 return {locale,name,category:v[2],element:v[5],rarity:v[3],tier:fanFragmentVariant(id).tier,
  accent:CARD_CATEGORY_COLORS.weapon,labelColor:'#ff9788',glyph:'robot',elementGlyph:'fire',
  primary,lines:words.lines,cost,duration,
  description:[primary,...words.lines,cost+' · '+duration].join(' ')};
}
