import {PHASE16A_CAMPAIGN_PLANETS} from './newCombat/phase16ACatalog.js';
import {APPROVED_TEN_GUARDIAN_ROSTER} from './officialBossMotherShips.js';

// A city and an old planet share an identity only where their approved boss
// shares it. Do not assign Gravity a placeholder planet or infer an ID from
// the order of the icons on the parchment.
const slugs=['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita'];
const nine=[1,2,3,4,5,6,7,8,9];
const voltillery=[9,8,7,5,3,6,4,2,1];
export const CITY_CAMPAIGN_ROUTES=Object.freeze(Object.fromEntries(slugs.map((city,i)=>{
 const guardian=APPROVED_TEN_GUARDIAN_ROSTER[i];
 if(!guardian||guardian.order!==i+1)throw Error('Missing canonical city encounter: '+city);
 const planet=PHASE16A_CAMPAIGN_PLANETS.find(p=>p.id===guardian.planetId);
 if((planet?.id??null)!==guardian.planetId)throw Error('Missing legacy planet: '+city);
 const visualOrder=city==='fulmine'?voltillery:nine;
 const encounters=visualOrder.map((opponent,index)=>Object.freeze({
  opponent,sector:index+1,
  // Stable visual actor identity; old level is the displayed route number.
  approvedId:'TEN-'+guardian.element.toUpperCase()+'-'+String(opponent).padStart(2,'0')
 }));
 return [city,Object.freeze({city,guardian,planet,encounters:Object.freeze(encounters)})];
})));

export const LEGACY_SIDE_ROUTES=Object.freeze(PHASE16A_CAMPAIGN_PLANETS.filter(planet=>
 !Object.values(CITY_CAMPAIGN_ROUTES).some(r=>r.planet?.id===planet.id)));

export function cityLegacyProgress(city,{maxPlanet,unlockedLevels,stars}={}){
 const route=Object.hasOwn(CITY_CAMPAIGN_ROUTES,city)?CITY_CAMPAIGN_ROUTES[city]:null;
 if(!route?.planet)return null;
 const planet=route.planet.id;
 const visiblePlanet=Number(maxPlanet);
 const prev=Object.values(CITY_CAMPAIGN_ROUTES)[route.guardian.order-2]?.planet?.id;
 // An existing profile parked on a now-hidden legacy planet may continue
 // to the next matched city; it is not awarded any stars or currency.
 const passedPrevious=prev!=null&&(unlockedLevels?.[prev]===11||
   (Array.isArray(stars?.['P'+prev+'_L10'])&&stars['P'+prev+'_L10'][0]===true)||
   (Number.isInteger(visiblePlanet)&&visiblePlanet>prev));
 const canEnter=Number.isInteger(visiblePlanet)&&(route.planet.id<=visiblePlanet||passedPrevious);
 const localMax=unlockedLevels?.[planet];
 const max=Number.isInteger(localMax)?Math.max(1,Math.min(11,localMax)):1;
 const exactWin=n=>Array.isArray(stars?.['P'+planet+'_L'+n])&&stars['P'+planet+'_L'+n][0]===true;
 const won=route.encounters.filter(({sector})=>sector<max||exactWin(sector)).map(({opponent})=>opponent);
 const bossDefeated=max===11||exactWin(10);
 const available=route.encounters.filter(({sector,opponent})=>canEnter&&(sector<=max||won.includes(opponent))).map(({opponent})=>opponent);
 return {available,won,bossAvailable:canEnter&&won.length===9,bossDefeated};
}

export function resolveCityLegacyBattle(city,opponent,history){
 if(typeof city!=='string'||!Object.hasOwn(CITY_CAMPAIGN_ROUTES,city))return null;
 const route=CITY_CAMPAIGN_ROUTES[city],progress=cityLegacyProgress(city,history);
 if(!route.planet||!progress)return null;
 if(opponent==='boss')return progress.bossAvailable?{planetNum:route.planet.id,levelNum:10}:null;
 const encounter=route.encounters.find(e=>e.opponent===opponent);
 return encounter&&progress.available.includes(opponent)?{planetNum:route.planet.id,levelNum:encounter.sector}:null;
}

export const nextLegacyCityPlanet=planetId=>{
 const route=Object.values(CITY_CAMPAIGN_ROUTES).find(r=>r.planet?.id===planetId);
 if(!route)return null;
 return Object.values(CITY_CAMPAIGN_ROUTES)[route.guardian.order]?.planet?.id??null;
};
export function gravityCityProgress(history,collection){
 const unlocked=cityLegacyProgress('terra',history)?.bossDefeated===true;
 const route=CITY_CAMPAIGN_ROUTES.gravita;
 const won=route.encounters.filter(e=>[1,2,3].includes(collection?.approvedEncounterBestStars?.[e.approvedId])).map(e=>e.opponent);
 const bossDefeated=(collection?.approvedGuardianClaims||[]).includes(route.guardian.bossEncounterId);
 return {available:unlocked?route.encounters.map(e=>e.opponent):[],won,bossAvailable:unlocked&&won.length===9&&!route.guardian.designPending,bossDefeated,bossPending:route.guardian.designPending===true};
}
export function resolveGravityCityBattle(opponent,history,collection){
 const route=CITY_CAMPAIGN_ROUTES.gravita,progress=gravityCityProgress(history,collection);
 if(opponent==='boss')return progress.bossAvailable?route.guardian.bossEncounterId:null;
 return progress.available.includes(opponent)?route.encounters.find(e=>e.opponent===opponent)?.approvedId??null:null;
}
export function readLegacyCityHistory(storage=globalThis.localStorage){
 const read=(key,fallback)=>{try{return JSON.parse(storage.getItem(key)??JSON.stringify(fallback));}catch{return fallback;}};
 return {maxPlanet:read('eclissi_max_planet',1),unlockedLevels:read('eclissi_unlocked_levels',{}),stars:read('eclissi_campaign_stars',{})};
}
