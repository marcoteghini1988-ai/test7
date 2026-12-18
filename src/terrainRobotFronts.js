// Full-scene fronts. Only exact catalog editions may opt into glyph-only contrast.
import {CARD_CATEGORY_COLORS} from './fleetNext/cardCategory.js';

const elements={
 void:["OMBRA","SHADOW","#c896ff","M49 5A29 29 0 1 0 59 45A24 24 0 0 1 49 5Z M44 14L47 23L56 26L47 29L44 38L41 29L32 26L41 23Z"],
 gravity:["GRAVITÀ","GRAVITY","#fca0dc","M32 22A10 10 0 1 0 32 42A10 10 0 1 0 32 22M2 35Q4 2 37 3Q58 5 62 27Q41 1 12 25ZM62 29Q60 62 27 61Q6 59 2 37Q23 63 52 39Z"],
 metallic:["METALLO","METAL","#dae8fa","M3 21L17 7H60L47 21ZM3 25H45V53H3ZM49 25L62 12V40L49 53Z"],
 refrigerant:["ACQUA","WATER","#4fe8ff","M32 1C26 14 8 28 8 40A24 24 0 1 0 56 40C56 28 38 14 32 1M16 36Q21 52 35 55Q13 58 16 36"],
 cryogenic:["GHIACCIO","ICE","#89e7ff","M29 3L35 3L35 13L42 8L45 12L35 20L35 34L29 34L29 20L19 12L22 8L29 13ZM56 15L59 20L50 25L58 29L56 33L44 29L32 36L29 30L41 23L43 11L48 11L47 20ZM59 44L56 49L47 44L48 53L43 53L41 41L29 34L32 28L44 35L56 31L58 35L50 39ZM35 61L29 61L29 51L22 56L19 52L29 44L29 30L35 30L35 44L45 52L42 56L35 51ZM8 49L5 44L14 39L6 35L8 31L20 35L32 28L35 34L23 41L21 53L16 53L17 44ZM5 20L8 15L17 20L16 11L21 11L23 23L35 30L32 36L20 29L8 33L6 29L14 25Z"]
};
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
 ["weapon-designed-cryogenic-ago-inverno-nero","Perforatore dell’Inverno Nero","Black Winter Piercer","cryogenic",[7,18,44,61]]
];
const editions=new Map(families.flatMap(([stem,itName,enName,element,hp])=>
 ['', '-rarity-r', '-rarity-e', '-rarity-l'].map((suffix,tier)=>
  [stem+suffix,{stem,itName,enName,element,tier,power:hp[tier]}])));
export const hasTerrainFront=id=>editions.has(id);

export function terrainRobotFields(id,locale){
 const {stem,itName,enName,element,tier,power}=editions.get(id);
 const it=locale==='it',name=it?itName:enName;
 const rarity=(it?['COMUNE','RARA','EPICA','LEGGENDARIA']:['COMMON','RARE','EPIC','LEGENDARY'])[tier];
 const [itElement,enElement,elementColor,elementGlyph]=elements[element];
 const primary='ATK '+power+' HP',cost=it?'0 Energia':'0 Energy',duration=it?'1 turno':'1 turn';
 let unit=it?'1 bersaglio':'1 target',lines=it?['Un colpo contro','un bersaglio nemico.']:['One shot against','one enemy target.'];
 let detail='';
 if(stem==='weapon-confirmed-metallic-slitta'){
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
 }
 return {name,locale,category:'ROBOT ATTACK',rarity,tier,element:it?itElement:enElement,glyph:'robot',elementGlyph,elementColor,
  accent:CARD_CATEGORY_COLORS.weapon,labelColor:'#ff9788',primary,unit,lines,cost,duration,
  description:[primary,unit,...lines,detail,cost+' · '+duration].filter(Boolean).join(' ')};
}
