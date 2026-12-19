import {fifthBatch,sixthBatch,seventhBatch,eighthBatch,ninthBatch,tenthBatch,eleventhBatch} from './partialRobotFronts.js';
// Full-scene fronts. Only exact catalog editions may opt into glyph-only contrast.
import {CARD_CATEGORY_COLORS} from './fleetNext/cardCategory.js';

const elements={
 radiant:["LUCE","LIGHT","#ffe095","M32 1L39 20L55 9L44 25L63 32L44 39L55 55L39 44L32 63L25 44L9 55L20 39L1 32L20 25L9 9L25 20Z M32 21L42 32L32 43L22 32Z"],
 aerial:["VENTO","WIND","#b1f6e0","M4 24H36C49 24 49 5 37 5Q26 5 26 17H32Q32 11 37 11C42 11 42 18 36 18H4Z M6 33H51C64 33 65 15 52 15V21C56 21 57 27 51 27H6Z M4 37H39C55 37 55 58 39 58Q28 58 28 47H34Q34 52 39 52C46 52 46 43 39 43H4Z"],
 plasma:['FUOCO','FIRE',null,'fire'],
 ionic:["FULMINE","LIGHTNING","#91d5ff","M31 3H53L36 25H53L14 62L26 35H10Z"],
 mineral:["TERRA","EARTH","#ffc280","M3 52L22 15L29 26L38 6L62 52Z M27 36L38 17L49 37L38 30Z"],
 void:["OMBRA","SHADOW","#c896ff","M49 5A29 29 0 1 0 59 45A24 24 0 0 1 49 5Z M44 14L47 23L56 26L47 29L44 38L41 29L32 26L41 23Z"],
 gravity:["GRAVITÀ","GRAVITY","#fca0dc","M32 22A10 10 0 1 0 32 42A10 10 0 1 0 32 22M2 35Q4 2 37 3Q58 5 62 27Q41 1 12 25ZM62 29Q60 62 27 61Q6 59 2 37Q23 63 52 39Z"],
 metallic:["METALLO","METAL","#dae8fa","M3 21L17 7H60L47 21ZM3 25H45V53H3ZM49 25L62 12V40L49 53Z"],
 refrigerant:["ACQUA","WATER","#4fe8ff","M32 1C26 14 8 28 8 40A24 24 0 1 0 56 40C56 28 38 14 32 1M16 36Q21 52 35 55Q13 58 16 36"],
 cryogenic:["GHIACCIO","ICE","#89e7ff","M29 3L35 3L35 13L42 8L45 12L35 20L35 34L29 34L29 20L19 12L22 8L29 13ZM56 15L59 20L50 25L58 29L56 33L44 29L32 36L29 30L41 23L43 11L48 11L47 20ZM59 44L56 49L47 44L48 53L43 53L41 41L29 34L32 28L44 35L56 31L58 35L50 39ZM35 61L29 61L29 51L22 56L19 52L29 44L29 30L35 30L35 44L45 52L42 56L35 51ZM8 49L5 44L14 39L6 35L8 31L20 35L32 28L35 34L23 41L21 53L16 53L17 44ZM5 20L8 15L17 20L16 11L21 11L23 23L35 30L32 36L20 29L8 33L6 29L14 25Z"]
};
export const robotElementGlyph=element=>elements[element]?.[3]?.startsWith('M')?elements[element][3]:null;
const families=[
 ["weapon-base-void-01","Perforatore dell’Antiluce","Antilight Piercer","void",[11,28,66,93]],
 ["weapon-base-void-02","Cannone di Cenere Nera","Black Ash Cannon","void",[14,35,83,118]],
 ["weapon-base-void-03","Lama d’Eclisse Franta","Fractured Eclipse Blade","void",[17,44,105,150]],
 ["weapon-base-gravity-01","Martello a Massa Piegata","Folded-Mass Hammer","gravity",[13,34,80,113]],
 ["weapon-base-gravity-02","Cannone Fusore a Orbite Gemelle","Twin-Orbit Fusion Cannon","gravity",[16,40,95,133]],
 ["weapon-base-gravity-03","Emettitore a Catenaria di Distorsione","Distortion Catenary Emitter","gravity",[19,47,112,159]],
 ["weapon-confirmed-metallic-maglio","Maglio Ferrogravitazionale","Ferrogravitational Maul","metallic",[18,46,109,154]],
 ["weapon-confirmed-metallic-slitta","Cannone a Slitta d'Acciaio","Steel Sled Cannon","metallic",[14,37,87,124]],
 ["weapon-confirmed-refrigerant-compression","Cannone a Compressione Abissale","Abyssal Compression Cannon","refrigerant",[16,40,95,133]],
 ["weapon-designed-cryogenic-ago-inverno-nero","Perforatore dell’Inverno Nero","Black Winter Piercer","cryogenic",[7,18,44,61]],
 ["weapon-designed-ionic-sonda-ionica","Sonda Ionica d’Assalto","Ionic Assault Probe","ionic",[8,21,51,72]],
 ["weapon-designed-cryogenic-cannone-condensazione","Cannone a Condensazione Glaciale","Glacial Condensation Cannon","cryogenic",[12,31,73,104]],
 ["weapon-designed-cryogenic-batteria-dardi-polari","Batteria di Dardi Polari","Polar Dart Battery","cryogenic",[6,15,36,52]],
 ["weapon-transferred-mineral-sirio","Sputacristalli di Sirio","Sirio Crystal Spitter","mineral",[6,15,36,52]],
 ["weapon-sequence-1","Cannone Acceleratore Trifase I","Three-Phase Accelerator Cannon I","ionic",[6,15,36,52]],
 ["weapon-designed-metallic-rivetti-magnetici","Batteria di Rivetti Magnetici","Magnetic Rivet Battery","metallic",[6,15,36,52]],
 ["weapon-designed-metallic-obice-pioggia-schegge","Obice a Pioggia di Schegge","Shrapnel Rain Howitzer","metallic",[16,41,99,139]]
];
const editions=new Map(families.flatMap(([stem,itName,enName,element,hp])=>
 ['', '-rarity-r', '-rarity-e', '-rarity-l'].map((suffix,tier)=>
  [stem+suffix,{stem,itName,enName,element,tier,power:hp[tier]}])));
for(const row of [...fifthBatch,...sixthBatch,...seventhBatch,...eighthBatch,...ninthBatch,...tenthBatch,...eleventhBatch])editions.set(row.id,{
 itName:row.it.name,enName:row.en.name,element:row.element,tier:row.tier,copy:row
});
const streamed=new Map(Object.entries({sixth:sixthBatch,seventh:seventhBatch,eighth:eighthBatch,ninth:ninthBatch,tenth:tenthBatch,eleventh:eleventhBatch})
 .flatMap(([dir,rows])=>rows.map(({id})=>[id,dir])));
export const remoteRobotFolder=id=>streamed.get(id);
export const hasTerrainFront=id=>editions.has(id);

export function terrainRobotFields(id,locale){
 const {stem,itName,enName,element,tier,power,copy}=editions.get(id);
 const it=locale==='it',name=it?itName:enName;
 const rarity=(it?['COMUNE','RARA','EPICA','LEGGENDARIA']:['COMMON','RARE','EPIC','LEGENDARY'])[tier];
 const [itElement,enElement,elementColor,elementGlyph]=elements[element];
 const words=copy?.[locale];
 const primary=words?.primary||copy?.primary||'ATK '+power+' HP';
 let cost=it?'0 Energia':'0 Energy';
 let duration=it?'1 turno':'1 turn';
 let unit=it?'1 bersaglio':'1 target',lines=it?['Un colpo contro','un bersaglio nemico.']:['One shot against','one enemy target.'];
 let detail='';
 if(copy){
  unit=words.unit;
  detail=words.detail||'';
  lines=[...words.lines];
  cost=words.cost;
  duration=words.duration||copy.turns+(it?(copy.turns===1?' turno':' turni'):(copy.turns===1?' turn':' turns'));
 }else if(stem==='weapon-confirmed-metallic-slitta'){
  lines=it?['Spara una sfera d’acciaio','contro un bersaglio nemico.']:['Fires one steel ball','at one enemy target.'];
 }else if(stem==='weapon-confirmed-refrigerant-compression'){
  lines=it?['Un getto d’acqua compressa','colpisce un bersaglio.']:['One compressed water jet','hits a single target.'];
 }else if(stem==='weapon-confirmed-metallic-maglio'){
  const n=[2,3,5,7][tier];
  unit=it?'totale salva':'salvo total';
  lines=it?[n+' martelli su un bersaglio. Danno totale.','Difesa e copertura una sola volta.']:
   [n+' hammers on one target. Total damage.','Defense and cover apply once.'];
 }else if(stem==='weapon-designed-cryogenic-ago-inverno-nero'){
  // Combat rounds the two attacks independently.
  const boost=[9,23,54,78][tier],mother=[18,46,109,155][tier];
  unit=it?'per Supporto':'per Support';
  lines=it?['Per Supporto. Su Ghiaccio: '+boost+' HP ciascuno.','Ghiaccio + 2 vivi: '+mother+' HP alla Madre, ignora Difese ordinarie.']:
   ['Per Support. On Ice: '+boost+' HP each.','Both alive on Ice: '+mother+' piercing HP to Mother.'];
  detail=it?'Il colpo alla Madre ignora copertura e Difese ordinarie.':'The Mother hit bypasses cover and ordinary defenses.';
 } else if(stem==='weapon-designed-ionic-sonda-ionica'){
  unit='';
  lines=it?["Se infligge danni, marca per l’Impattatore","fino al tuo prossimo turno incluso."]:
   ["On damage, marks for the Impactor","through your next turn."];
 } else if(stem==='weapon-designed-cryogenic-cannone-condensazione'){
  unit='';
  lines=it?["Un colpo singolo","su un bersaglio valido."]:
   ["Fires one shot","at a valid target."];
 } else if(stem==='weapon-designed-cryogenic-batteria-dardi-polari'){
  unit=it?'per dardo':'per dart';
  lines=it?["3 dardi da "+power+" HP ciascuno,","distribuiti tra Supporti e Madre."]:
   ["3 darts at "+power+" HP each,","spread across Supports and Mother."];
 } else if(stem==='weapon-transferred-mineral-sirio'){
  unit='';
  lines=it?["Se infligge danni, congela uno slot","Robot Attack nemico per 1 turno."]:
   ["On damage, freezes one enemy","Robot Attack slot for 1 turn."];
 } else if(stem==='weapon-sequence-1'){
  duration=it?'2 turni':'2 turns';
  unit=it?'per turno':'per turn';
  lines=it?["Un colpo per tuo turno. Al prossimo","puoi giocare il II nello stesso slot."]:
   ["One shot each of your turns. Next turn,","you can play II in the same slot."];
 } else if(stem==='weapon-designed-metallic-rivetti-magnetici'){
  unit=it?'per rivetto':'per rivet';
  lines=it?["3 rivetti da "+power+" HP ciascuno,","distribuiti tra Supporti e Madre."]:
   ["3 rivets at "+power+" HP each,","spread across Supports and Mother."];
 } else if(stem==='weapon-designed-metallic-obice-pioggia-schegge'){
  unit='';
  lines=it?["Un colpo singolo","su un bersaglio valido."]:
   ["Fires one shot","at a valid target."];
 }
 return {name,locale,category:'ROBOT ATTACK',rarity,tier,element:it?itElement:enElement,glyph:'robot',elementGlyph,...(elementColor?{elementColor}:{}),
  accent:CARD_CATEGORY_COLORS.weapon,labelColor:'#ff9788',primary,unit,lines,cost,duration,
  ...(words?.context?{context:words.context,miniPrimary:copy.primary}:{}),
  description:copy?.[locale].description||[words?.context,primary,words?.context?null:unit,...lines,detail,cost+' · '+duration].filter(Boolean).join(' ')};
}
