import {antilightVariant} from './antilightPiercerSpec.js';
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import metrics from './fleetNext/cardTextFontMetrics.json' with {type:'json'};

const localeWords={
  en:{name:'Antilight Piercer',title:['ANTILIGHT','PIERCER'],category:'ROBOT ATTACK',element:'SHADOW',
    rarities:['COMMON','RARE','EPIC','LEGENDARY'],elementLabel:'ELEMENT',durationLabel:'DURATION',
    duration:'1 TURN',damageLabel:'BASE DAMAGE',defenseLabel:'DEFENSE',defense:'CAN BLOCK',target:'1 TARGET',shot:'1 SHOT'},
  it:{name:"Perforatore dell’Antiluce",title:['PERFORATORE', "DELL’ANTILUCE"],category:'ROBOT ATTACK',element:'OMBRA',
    rarities:['COMUNE','RARA','EPICA','LEGGENDARIA'],elementLabel:'ELEMENTO',durationLabel:'DURATA',
    duration:'1 TURNO',damageLabel:'DANNO BASE',defenseLabel:'DIFESA',defense:'PUÒ BLOCCARE',target:'1 BERSAGLIO',shot:'1 COLPO'}
};
export function shadowCardText(id,locale='en'){
  const v=antilightVariant(id);
  if(!v)return null;
  const t=localeWords[locale]||localeWords.en, damage=WEAPON_NEAR_FINAL_BY_ID[id].effectSpec.baseDamage;
  return {...t,rarity:t.rarities[v.tier],damage,description:locale==='it'?
    'Un ago d’ombra colpisce un bersaglio per '+damage+' HP. Una Difesa può intercettarlo.':
    'Fire one shadow needle at a single target for '+damage+' HP. A Defense can intercept it.'};
}
const colors=[['#edf4f8','#bdc8d3'],['#fff1d2','#e1aa7a'],['#ffffff','#c3d6e5'],['#ffffff','#acd6f7']];
export function antilightTextFields(id,locale='en'){
  const t=shadowCardText(id,locale);
  const fields=[
    [1536,415,108,1700,t.title[0]],[1536,504,108,1700,t.title[1]],
    [1536,2925,92,800,t.category],[1536,4250,92,790,t.rarity],
    [1060,3202,84,890,t.elementLabel],[1160,3355,105,880,t.element],
    [2024,3202,86,880,t.durationLabel],[2010,3355,127,900,t.duration],
    [1042,3547,82,900,t.damageLabel],[1130,3700,155,1000,t.damage+' HP'],
    [2056,3547,82,970,t.defenseLabel],[2056,3700,113,970,t.defense],
    [1115,3933,111,990,t.target],[2056,3933,109,900,t.shot]
  ];
  return fields.map(([x,y,size,width,words])=>{
    const length=[...words].reduce((sum,c)=>sum+(metrics.advances[c]??metrics.advances.M),0)/metrics.unitsPerEm;
    const fitted=Math.min(size,(width-16-2*words.length)/Math.max(.01,length));
    return {x,y,text:words,size:Number(fitted.toFixed(2)),maxWidth:width,spacing:2,stroke:7};
  });
}
export function shadowTextSvg(id,locale='en',unique='antilight'){
  const v=antilightVariant(id),[light,dark]=colors[v.tier];
  const material='card-text-'+String(unique).replace(/[^a-zA-Z0-9_-]/g,'')+'-material';
  const labels=antilightTextFields(id,locale).map(f=>'<text x="'+f.x+'" y="'+f.y+'" font-size="'+f.size+'">'+f.text+'</text>');
  const gradient=v.tier===3?'<stop stop-color="#f8ffff"/><stop offset=".25" stop-color="#a8d7f0"/><stop offset=".57" stop-color="#fff"/><stop offset=".82" stop-color="#ecc8f3"/><stop offset="1" stop-color="#fff"/>':
    '<stop stop-color="'+light+'"/><stop offset=".56" stop-color="'+dark+'"/><stop offset="1" stop-color="'+light+'"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="3072" height="4608"><defs><linearGradient id="'+material+'" x2="'+(v.tier===3?'1':'.35')+'" y2="1">'+gradient+'</linearGradient></defs>'+
    '<path d="M655 3482H2417M660 3817H2412" fill="none" stroke="'+light+'" stroke-width="5" opacity=".57"/>'+
    '<g fill="url(#'+material+')" stroke="#141925" stroke-width="7" paint-order="stroke fill" font-family="Eclissi Vettore" text-anchor="middle" dominant-baseline="middle" letter-spacing="2">'+labels.join('')+'</g></svg>';
}
