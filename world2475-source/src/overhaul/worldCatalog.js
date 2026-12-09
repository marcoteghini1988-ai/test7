// Read-only presentation catalogue. Historical IDs, boss identities and progression
// remain sourced from the actual campaign; no new level, reward or save key.
import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
import {PHASE16D_BOSS_PROFILES} from '../newCombat/phase16DBosses.js';
const details={
 1:['Bastione verde','forest','#92d7a8','#223f35','#637d67','#91ddb6','La resistenza sta riparando il bastione. Segui i fari fra le foreste e raggiungi il guaritore di flotta.'],
 2:['Forgia rossa','canyon','#ef8b55','#3f211f','#98614a','#ffd39b','Le gole di Tharsis nascondono avamposti della forgia. Raggiungi il colosso attraverso le terrazze rocciose.'],
 3:['Giardini tossici','toxic','#d2dd59','#3e4124','#8a9043','#fded84','Le serre della Matriarca sono invase da vapori sulfurei. Attraversa i passaggi ancora agibili.'],
 6:['Osservatorio degli anelli','clock','#e1bb8c','#403044','#9d85a3','#ffe2b9','Il tempo scandisce i varchi dell’osservatorio. Raggiungi la sala dello Stratega della Quarta Carta.'],
 7:['Cittadella ionica','ionic','#39ead7','#163944','#50878c','#a6fff4','Le torri della Sentinella raccolgono energia dalle tempeste. Segui i condensatori fino al nucleo.'],
 8:['Trincea abissale','ocean','#389fec','#132b51','#3c628c','#a8d5ff','Sotto le onde si intravedono le cupole della città sommersa. Scendi verso il Domatore del Generatore.'],
 9:['Necropoli della penombra','shadow','#bd81e6','#21172e','#554367','#e4acfd','La luce si attenua fra gli obelischi di cristallo scuro. Cerca i fari che conducono al Predone.'],
 11:['Labirinto criogenico','glacier','#8eeafd','#274b67','#83bad1','#e1faff','La superficie si apre in lunghe fratture gelate. Attraversa il ghiacciaio verso l’Idra.'],
 14:['Reattore crepuscolare','solar','#ff7f97','#39243a','#875879','#ffd3d7','L’orizzonte pulsa al ritmo della stella. Le stazioni del Sovvertitore scandiscono il cammino.'],
 17:['Cimitero orbitale','salvage','#d1af82','#342b2b','#877671','#ffe4ae','Frammenti di macchine galleggiano nei canyon. Raggiungi il Sacrificatore degli Scarti.'],
 19:['Caldera incandescente','lava','#ff7946','#3c1b16','#7e3d30','#ffec9c','Il magma attraversa la caldera: i passaggi sopraelevati portano alla camera del Divoratore.'],
 20:['Cripta dei quattro sigilli','prismatic','#b3b9fc','#27284b','#626e9d','#f0edff','Quattro colori illuminano l’ultima cripta. Segui i sigilli fino all’Interdittore d’Armi.']
};
export const WORLD_REGIONS=Object.freeze(PHASE16A_CAMPAIGN_PLANETS.map(p=>{
 const [title,biome,accent,sky,ground,light,story]=details[p.id];
 return Object.freeze({...p,title,biome,accent,sky,ground,light,story,boss:PHASE16D_BOSS_PROFILES[p.id].name});
}));
export const worldRegion=id=>WORLD_REGIONS.find(p=>p.id===Number(id))??null;
export const WORLD_BUILDINGS=Object.freeze([
 Object.freeze({id:'arena',title:'Arena',description:'Accedi alla sfida giornaliera e ai duelli.',x:11.5,z:-3,accent:'#ee9bf6'}),
 Object.freeze({id:'shop',title:'Shop',description:'Visita il mercato delle carte.',x:8,z:7,accent:'#78dff0'}),
 Object.freeze({id:'hangar',title:'Hangar',description:'Prepara le macchine e il mazzo.',x:-8,z:7,accent:'#fdc773'}),
 Object.freeze({id:'museum',title:'Cripta',description:'Dodici Guardiani custodiscono le antiche Macchine Madri. Scopri le loro leggende.',x:-11.5,z:-3,walkOffset:3.8,labelY:5,accent:'#e7c37b'}),
 Object.freeze({id:'challenges',title:'Centro sfide',description:'Consulta le sfide e i premi.',x:7.5,z:-11,labelY:5.9,accent:'#9fedb3'}),
 Object.freeze({id:'command',title:'Centro Comando',description:'Consulta gli obiettivi della campagna e le classifiche giornaliere e settimanali.',x:0,z:-5.8,walkOffset:3.3,labelY:6.0,accent:'#f4d78e'})
]);
// Twelve actual footpaths leave the settlement. They are not portals.
const TRAIL_LAYOUT=[
 ...[-13.5,-4.5,4.5,13.5].map(x=>({x,z:-30.5,walkX:x,walkZ:-28.7,branch:[[x*.42,-17],[x,-22.5],[x,-28.7],[x,-33.0]],signX:x+1.4,signZ:-29.7})),
 ...[-21,-11,-1,9].map(z=>({x:-19.5,z,walkX:-17.7,walkZ:z,branch:[[-13,z+1.2],[-15.4,z-.4],[-17.7,z],[-22,z]],signX:-18.6,signZ:z-1.4})),
 ...[-21,-11,-1,9].map(z=>({x:19.5,z,walkX:17.7,walkZ:z,branch:[[13,z+1.2],[15.4,z-.4],[17.7,z],[22,z]],signX:18.6,signZ:z-1.4}))
];
export const VILLAGE_TRAILS=Object.freeze(WORLD_REGIONS.map((p,i)=>Object.freeze({...p,...TRAIL_LAYOUT[i]})));
export const VILLAGE_PORTALS=VILLAGE_TRAILS; // legacy import compatibility, no portal geometry.
// Every domain has its own physical route. Sector identities are always
// sequential 1..10 and never derived from these visual coordinates.
const layouts={
 1:[[-4,9],[1,8],[5,5],[5,0],[0,-1],[-5,-2],[-5,-7],[0,-8],[5,-10],[0,-15]],
 2:[[-2,10],[-6,7],[-6,2],[-2,1],[4,3],[6,-1],[3,-5],[-3,-7],[-5,-11],[0,-15]],
 3:[[4,10],[6,6],[2,4],[-4,5],[-6,1],[-2,-3],[4,-2],[6,-6],[3,-10],[0,-15]],
 6:[[-4,10],[-6,6],[-6,1],[-3,-3],[2,-3],[6,-1],[6,-6],[3,-10],[-2,-10],[0,-15]],
 7:[[0,10],[5,8],[3,4],[-5,3],[-4,-1],[5,-3],[4,-7],[-4,-8],[-3,-12],[0,-15]],
 8:[[-5,10],[-7,6],[-4,3],[1,3],[4,0],[1,-4],[-4,-5],[-6,-9],[-1,-12],[0,-15]],
 9:[[0,10],[5,9],[5,5],[0,5],[-5,3],[-5,-2],[0,-4],[5,-5],[5,-10],[0,-15]],
 11:[[-3,9],[-6,6],[-2,3],[3,4],[6,0],[2,-3],[-4,-3],[-6,-8],[-2,-11],[0,-15]],
 14:[[4,10],[6,7],[6,2],[2,0],[-3,1],[-6,-2],[-6,-7],[-2,-10],[4,-11],[0,-15]],
 17:[[-6,9],[-2,6],[4,7],[6,3],[2,0],[-4,0],[-6,-4],[-2,-8],[4,-10],[0,-15]],
 19:[[0,10],[-5,8],[-7,4],[-4,0],[2,0],[6,-3],[6,-7],[2,-10],[-4,-11],[0,-15]],
 20:[[-5,10],[-5,5],[0,5],[5,5],[5,0],[0,0],[-5,-3],[-5,-8],[2,-10],[0,-15]]
};
const waypointLayouts=Object.freeze(Object.fromEntries(Object.entries(layouts).map(([id,points])=>[id,
 Object.freeze(points.map(([x,z],i)=>Object.freeze({x,z,sectorLevel:i+1,boss:i===9})))
])));
export const worldWaypoints=planetId=>waypointLayouts[planetId]??waypointLayouts[1];
export const REGION_WAYPOINTS=worldWaypoints(1);
export function worldSector(planetId,sectorLevel){
 const p=worldRegion(planetId),level=Number(sectorLevel);
 if(!p||!Number.isInteger(level)||level<1||level>10)return null;
 return Object.freeze({planetId:p.id,sectorLevel:level,globalSector:(p.order-1)*10+level,boss:level===10});
}
export function regionAccess(planetId,maxUnlockedPlanet=1,unlockedPlanetIds=null){
 const p=worldRegion(planetId);
 if(!p)return {unlocked:false,reason:'Regione sconosciuta'};
 // Explicit campaign unlocks win over a historical max-ID fallback. Terra
 // remains accessible, and XP does not grant access to any other portal.
 const unlocked=p.order===1||(Array.isArray(unlockedPlanetIds)?unlockedPlanetIds.includes(p.id):p.id<=Number(maxUnlockedPlanet));
 const previous=WORLD_REGIONS[p.order-2];
 return Object.freeze({unlocked,required:null,reason:unlocked?'':'Sconfiggi il boss di '+previous.name});
}
export function sectorAccess(level,unlockedLevel=1,stars={},planetId){
 const n=Math.max(1,Math.min(11,Number(unlockedLevel)||1)),key='P'+planetId+'_L'+level;
 const current=stars?.[key];
 const starStates=Object.freeze(Array.from({length:3},(_,i)=>Array.isArray(current)&&Boolean(current[i])));
 const earned=starStates.filter(Boolean).length;
 return Object.freeze({unlocked:level<=n,completed:level<n,earned,starStates,key});
}
