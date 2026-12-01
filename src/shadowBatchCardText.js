import {shadowVariant} from './shadowBatchSpec.js';
import metrics from './fleetNext/cardTextFontMetrics.json' with {type:'json'};
const rarities={en:['COMMON','RARE','EPIC','LEGENDARY'],it:['COMUNE','RARA','EPICA','LEGGENDARIA']};
export function batchShadowWords(id,locale='en'){
 const v=shadowVariant(id);if(!v)return null;
 const it=locale==='it',p=v.profile,d=v.damage,title=it?v.it:v.en;
 let fields,description;
 if(v.key==='eclipse'){
  fields=it?['RITORNO','1–3 TURNI','SE INDOVINA',d+' HP','SE SBAGLIA',d+p.bonusDamage+' HP']:
   ['RETURNS IN','1–3 TURNS','RIGHT GUESS',d+' HP','WRONG GUESS',d+p.bonusDamage+' HP'];
  description=it?'Scegli in segreto uno dei prossimi tre turni tuoi. Il bersaglio si sceglie al ritorno.':'Secretly choose one of your next three turns. Choose a target when the eclipse returns.';
 }else if(v.key==='inversion'){
  fields=it?['DURATA','1 TURNO','DANNO BASE',d+' HP','BONUS 20%','MAX +'+p.maxExtraDamage]:
   ['DURATION','1 TURN','BASE DAMAGE',d+' HP','20% OF GAP','MAX +'+p.maxExtraDamage];
  description=it?'Se la tua Madre ha meno HP, aggiungi il 20% del divario, arrotondato per difetto, fino al limite.':'If your Mother has fewer HP, add 20% of the difference, rounded down, up to the cap.';
 }else if(v.key==='drone'){
  fields=it?['DURATA','3 TURNI','PER TURNO',d+' HP','1 BERSAGLIO','ACCUMULA HP']:['DURATION','3 TURNS','PER TURN',d+' HP','1 TARGET','STORES HP'];
  description=it?'Si aggancia allo stesso bersaglio per tre turni tuoi. Conserva solo gli HP effettivamente sottratti.':'Latch onto the same target for three of your turns. Store only HP actually drained.';
 }else if(v.key==='extractor'){
  fields=it?['DURATA','1 TURNO','DA SOLO',d+' HP','CON DRONE','CURA HP']:['DURATION','1 TURN','SOLO DAMAGE',d+' HP','WITH DRONE','HEALS HP'];
  description=it?'Con Drone di pari rarità usa gli HP accumulati per curare l’alleato vivo con la percentuale HP più bassa.':'With a Drone of matching rarity, spend stored HP to heal the living ally with the lowest HP percentage instead of attacking.';
 }else{
  fields=it?['DURATA','1 TURNO','DANNO BASE',d+' HP','DIFESA','BLOCCABILE']:['DURATION','1 TURN','BASE DAMAGE',d+' HP','DEFENSE','CAN BLOCK'];
  description=it?'Un colpo a un bersaglio per '+d+' HP.':'Hit one target for '+d+' HP.';
 }
 return {title,name:title.join(' '),category:it?'ARMA':'WEAPON',element:it?'OMBRA':'SHADOW',rarity:rarities[it?'it':'en'][v.tier],fields,description};
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
export function batchShadowTextFields(id,locale){
 const t=batchShadowWords(id,locale),it=locale==='it',v=shadowVariant(id),f=t.fields;
 const labels=[[1536,415,112,1700,t.title[0]],[1536,507,112,1700,t.title[1]],[1536,2925,94,820,t.category],[1536,4250,92,820,t.rarity],
 [1065,3208,84,890,it?'ELEMENTO':'ELEMENT'],[1160,3352,105,840,t.element],[2034,3208,83,870,f[0]],[2034,3352,120,930,f[1]],
 [1052,3545,81,930,f[2]],[1105,3696,140,960,f[3]],[2040,3545,81,900,f[4]],[2040,3696,128,940,f[5]]];
 const foot={ash:['1 TARGET · 1 SHOT','1 BERSAGLIO · 1 COLPO'],blade:['1 TARGET · 1 SLASH','1 BERSAGLIO · 1 FENDENTE'],rifle:['1 TARGET · 1 PULSE','1 BERSAGLIO · 1 IMPULSO'],eclipse:['CHOOSE TARGET ON RETURN','SCEGLI IL BERSAGLIO AL RITORNO'],inversion:['IF YOUR MOTHER HAS FEWER HP','SE LA TUA MADRE HA MENO HP'],drone:['SAME TARGET EACH TURN','STESSO BERSAGLIO OGNI TURNO'],extractor:['MATCH THE DRONE’S RARITY','DRONE DELLA STESSA RARITÀ']};
 labels.push([1536,3933,111,1750,foot[v.key][Number(it)]]);
 return labels.map(([x,y,size,max,s])=>{s=s.toUpperCase();const units=[...s].reduce((n,c)=>n+(metrics.advances[c]??metrics.advances.M),0)/metrics.unitsPerEm;
  const printed=s.replaceAll('1–3','1-3').replaceAll(' · ',' / ').replaceAll('20% OF GAP','1/5 OF GAP').replaceAll('BONUS 20%','BONUS 1/5').replaceAll('MAX +','MAX ');
  if([...printed].some(ch=>metrics.advances[ch]===undefined))throw Error('Missing official card glyph in '+printed);
  return {x,y,text:printed,size:Number(Math.min(size,(max-14-2*s.length)/units).toFixed(2)),maxWidth:max,spacing:2,stroke:7};
 });
}
export function batchShadowSvg(id,locale='en',unique='shadow'){
 const v=shadowVariant(id),material='card-text-'+String(unique).replace(/[^a-zA-Z0-9_-]/g,'')+'-material';
 const stops=[['#c4cbd7','#f9fdff'],['#dcaa7c','#fff2dd'],['#c7d9e8','#ffffff'],['#b2dcfa','#ffdeff']][v.tier];
 const lines=batchShadowTextFields(id,locale).map(f=>'<text x="'+f.x+'" y="'+f.y+'" font-size="'+f.size+'">'+esc(f.text)+'</text>').join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="3072" height="4608"><defs><linearGradient id="'+material+'" x2=".45" y2="1"><stop stop-color="'+stops[1]+'"/><stop offset=".50" stop-color="'+stops[0]+'"/><stop offset="1" stop-color="'+stops[1]+'"/></linearGradient></defs><path d="M655 3482H2417M660 3817H2412" fill="none" stroke="'+stops[1]+'" stroke-width="5" opacity=".57"/><g fill="url(#'+material+')" stroke="#141925" stroke-width="7" paint-order="stroke fill" font-family="Eclissi Vettore" text-anchor="middle" dominant-baseline="middle" letter-spacing="2">'+lines+'</g></svg>';
}
