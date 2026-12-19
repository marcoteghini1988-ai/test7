import {hasTerrainFront,terrainRobotFields} from './terrainRobotFronts.js';
import {hasSingleShotFront,singleShotFields} from './singleShotFronts.js';
import cannonIT from './fleetNext/coreTargetingTexts.it.json' with {type:'json'};
import cannonEN from './fleetNext/coreTargetingTexts.en.json' with {type:'json'};
import iceIT from './fleetNext/iceWeaponTexts.it.json' with {type:'json'};
import iceEN from './fleetNext/iceWeaponTexts.en.json' with {type:'json'};
import {CARD_CATEGORY_COLORS} from './fleetNext/cardCategory.js';

const families=[
 ['weapon-confirmed-plasma-nucleo','cannon'],
 ['weapon-new-cryogenic-03','ballista'],
 ['weapon-confirmed-cryogenic-pistoni','turret'],
 ['weapon-confirmed-cryogenic-obice-polare','howitzer']
];
const variants=new Map(families.flatMap(([stem,kind])=>
 ['','-rarity-r','-rarity-e','-rarity-l'].map((suffix,tier)=>[stem+suffix,{kind,tier}])));
export const hasRobotFront=id=>variants.has(id)||hasSingleShotFront(id)||hasTerrainFront(id);

// Same six arms and 64-unit glyph as the approved Ice preview.
const snow=Array.from({length:6},(_,i)=>{
 const a=i*Math.PI/3;
 return 'M'+[[29,3],[35,3],[35,13],[42,8],[45,12],[35,20],[35,34],[29,34],[29,20],[19,12],[22,8],[29,13]]
  .map(([x,y])=>[32+(x-32)*Math.cos(a)-(y-32)*Math.sin(a),32+(x-32)*Math.sin(a)+(y-32)*Math.cos(a)].map(Math.round).join(' ')).join('L')+'Z';
}).join('');

const words={
 it:{
  cannon:['','Un colpo autonomo','su un bersaglio valido.'],
  ballista:['MADRE','Se ferisce la Madre, lascia un cristallo positivo.','Polarità opposta in questo o nel tuo prossimo turno'],
  turret:['PER TURNO','Un colpo per turno proprio su un bersaglio valido.','Occupa uno slot finché è attiva.'],
  howitzer:['PER MACCHINA','Un colpo per macchina nemica attiva.','Colpisce anche la Madre coperta dai Supporti.']
 },
 en:{
  cannon:['','One autonomous shot','at a valid target.'],
  ballista:['MOTHER','Damage to Mother leaves a positive crystal.','Opposite polarity this or your next turn'],
  turret:['PER TURN','One shot at a valid target each of your turns.','Occupies one slot while active.'],
  howitzer:['PER MACHINE','One hit per active enemy machine.','Hits Mother even behind Support cover.']
 }
};

export function robotFrontFields(id,locale){
 if(hasTerrainFront(id))return terrainRobotFields(id,locale);
 if(hasSingleShotFront(id))return singleShotFields(id,locale);
 const {kind,tier}=variants.get(id);
 const fire=kind==='cannon',italian=locale==='it';
 const texts=fire?(italian?cannonIT:cannonEN):(italian?iceIT:iceEN);
 const {name,values:v}=texts[id];
 const [unit,first,last]=words[locale][kind];
 const primary='ATK '+v[10]+' HP';
 const cost=italian?'0 Energia':'0 Energy';
 const duration=v[7]+' '+v[8].toLowerCase();
 const lines=[first,last];
 if(kind==='ballista'){
  // The second hit uses the unscaled combo bonus in combat.js.
  // Verified against weapon-cryo-shot.comboNominalDamage for each rarity.
  const bonus=[16,24,34,44][tier];
  lines[1]+=': +'+bonus+' HP.';
 }
 return {locale,name,category:v[2],element:v[5],rarity:v[3],tier,
  accent:CARD_CATEGORY_COLORS.weapon,labelColor:'#ff9788',glyph:'robot',
  elementGlyph:fire?'fire':snow,elementColor:fire?'#ffc075':'#89e7ff',
  primary,unit,lines,cost,duration,description:[primary,unit,...lines,cost+' · '+duration].filter(Boolean).join(' ')};
}
