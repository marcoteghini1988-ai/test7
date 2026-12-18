import ionic from './fleetNext/lightningCardTexts.json' with {type:'json'};
import mineral from './fleetNext/earthCardTexts.json' with {type:'json'};
import aerial from './fleetNext/windCardTexts.json' with {type:'json'};
import radiant from './fleetNext/lightCardTexts.json' with {type:'json'};
import {CARD_CATEGORY_COLORS} from './fleetNext/cardCategory.js';

// Approved single-shot fronts. Only these stems and their four exact editions opt in.
const elements={
 ionic:{texts:ionic,it:'FULMINE',en:'LIGHTNING',
  color:'#91d5ff',glyph:'M31 3H53L36 25H53L14 62L26 35H10Z'},
 mineral:{texts:mineral,it:'TERRA',en:'EARTH',
  color:'#ffc280',glyph:'M3 52L22 15L29 26L38 6L62 52Z M27 36L38 17L49 37L38 30Z'},
 aerial:{texts:aerial,it:'VENTO',en:'WIND',
  color:'#b1f6e0',glyph:'M4 24H36C49 24 49 5 37 5Q26 5 26 17H32Q32 11 37 11C42 11 42 18 36 18H4Z M6 33H51C64 33 65 15 52 15V21C56 21 57 27 51 27H6Z M4 37H39C55 37 55 58 39 58Q28 58 28 47H34Q34 52 39 52C46 52 46 43 39 43H4Z'},
 radiant:{texts:radiant,it:'LUCE',en:'LIGHT',
  color:'#ffe095',glyph:'M32 1L39 20L55 9L44 25L63 32L44 39L55 55L39 44L32 63L25 44L9 55L20 39L1 32L20 25L9 9L25 20Z M32 21L42 32L32 43L22 32Z'},
};

// Printed HP by rarity, checked against the strategic print and combat events.
const families=[
 ['weapon-base-ionic-01',elements.ionic,[12,31,73,104]],
 ['weapon-base-ionic-02',elements.ionic,[14,37,87,124]],
 ['weapon-base-ionic-03',elements.ionic,[17,43,102,144]],
 ['weapon-base-mineral-01',elements.mineral,[13,32,77,107]],
 ['weapon-base-mineral-02',elements.mineral,[16,40,95,133]],
 ['weapon-base-aerial-01',elements.aerial,[11,29,70,98]],
 ['weapon-base-aerial-02',elements.aerial,[15,38,90,128]],
 ['weapon-base-radiant-01',elements.radiant,[13,34,80,113]],
 ['weapon-base-radiant-02',elements.radiant,[16,41,99,139]],
 ['weapon-base-radiant-03',elements.radiant,[18,46,109,154]],
];
const editions=new Map(families.flatMap(([stem,element,hp])=>
 ['', '-rarity-r', '-rarity-e', '-rarity-l'].map((suffix,tier)=>
  [stem+suffix,{element,tier,damage:hp[tier]}])));
export const hasSingleShotFront=id=>editions.has(id);

export function singleShotFields(id,locale){
 const {element,tier,damage}=editions.get(id);
 const text=element.texts[id][locale],it=locale==='it';
 const primary='ATK '+damage+' HP';
 const cost=it?'0 Energia':'0 Energy',duration=it?'1 turno':'1 turn';
 const lines=it?['Un colpo autonomo','su un bersaglio valido.']:['One autonomous shot','at a valid target.'];
 return {
  name:text.name||text.title.join(' '),locale,category:'ROBOT ATTACK',rarity:text.rarity.toUpperCase(),
  tier,element:element[locale],glyph:'robot',elementGlyph:element.glyph,elementColor:element.color,
  accent:CARD_CATEGORY_COLORS.weapon,labelColor:'#ff9788',primary,lines,cost,duration,
  description:[primary,...lines,cost+' · '+duration].join(' ')
 };
}
