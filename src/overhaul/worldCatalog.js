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
// Warm artisan village: shared placement and physical footprints (half extents).
export const WORLD_BUILDINGS=Object.freeze([
 Object.freeze({id:'arena',title:'Arena',description:'Accedi alla sfida giornaliera e ai duelli.',x:12,z:-7,halfX:4.35,halfZ:4.10,walkOffset:4.65,labelY:4.0,accent:'#ee9bf6'}),
 Object.freeze({id:'shop',title:'Shop',description:'Visita il mercato delle carte.',x:9,z:7,halfX:4.25,halfZ:3.05,walkOffset:3.85,labelY:4.8,accent:'#78dff0'}),
 Object.freeze({id:'hangar',title:'Hangar',description:'Prepara le macchine e il mazzo.',x:-10,z:9,halfX:4.6,halfZ:3.65,walkOffset:4.45,labelY:5.2,accent:'#fdc773'}),
 Object.freeze({id:'challenges',title:'Centro sfide',description:'Consulta le sfide e i premi.',x:-12,z:-4,halfX:3.60,halfZ:3.05,walkOffset:3.90,labelY:5.1,accent:'#9fedb3'}),
 Object.freeze({id:'command',title:'Centro Comando',description:'Consulta gli obiettivi della campagna e le classifiche giornaliere e settimanali.',x:0,z:-9.5,halfX:3.5,halfZ:3.2,walkOffset:4.0,labelY:6.5,accent:'#f4d78e'})
]);
export const VILLAGE_PORTALS=Object.freeze(WORLD_REGIONS.map((p,i)=>{
 const col=i%4,row=Math.floor(i/4);return Object.freeze({...p,x:(col-1.5)*9,z:-18-row*6.0});
}));
// Scenic buildings/planters are not new game destinations. Their occupied
// geometry is still part of collision checks, not a walk-through decoration.
export const VILLAGE_COTTAGES=Object.freeze([
 {x:-20,z:13,halfX:2.55,halfZ:2.35,style:0},{x:19,z:14,halfX:2.9,halfZ:2.55,style:1},
 {x:-20,z:2,halfX:2.65,halfZ:2.25,style:2},{x:20,z:2,halfX:2.5,halfZ:2.35,style:0},
 {x:-21,z:-9,halfX:2.7,halfZ:2.4,style:1},{x:21,z:-14,halfX:2.6,halfZ:2.25,style:2},
 {x:-20,z:-17,halfX:2.8,halfZ:2.5,style:0},{x:20,z:-23,halfX:2.65,halfZ:2.3,style:1}
].map(Object.freeze));
export const VILLAGE_GARDENS=Object.freeze([
 ...[-1,1].flatMap(s=>[-12.5,-1.8,12.5].map(z=>({x:s*5.2,z,r:.82}))),
 {x:-16.9,z:4.5,r:.95},{x:16.2,z:3.7,r:.95},{x:17.5,z:-15.9,r:.95},
 {x:-18,z:-27.2,r:.90},{x:18,z:-31.1,r:.90},{x:-8.6,z:15.4,r:.85}
].map(Object.freeze));
export const VILLAGE_FURNITURE=Object.freeze([
 {x:-2.75,z:5.05,halfX:.95,halfZ:.47,style:'bench'}, {x:2.75,z:5.05,halfX:.95,halfZ:.47,style:'bench'},
 {x:-5.3,z:10.5,halfX:.8,halfZ:.7,style:'workbench'}, {x:5.9,z:10.7,halfX:.9,halfZ:.65,style:'cart'},
 {x:14.7,z:13.2,halfX:.8,halfZ:.8,style:'market'}, {x:-14.8,z:14.2,halfX:.85,halfZ:.65,style:'crates'},
 {x:-16.1,z:-1.0,halfX:.8,halfZ:.65,style:'workbench'}, {x:16.4,z:-2.8,halfX:.85,halfZ:.8,style:'cart'},
 {x:-4.8,z:-8.55,halfX:.5,halfZ:.52,style:'gear'}, {x:4.8,z:-8.55,halfX:.5,halfZ:.52,style:'gear'},
 {x:-8.5,z:-14.5,halfX:.75,halfZ:.5,style:'bench'}, {x:8.5,z:-14.5,halfX:.75,halfZ:.5,style:'bench'}
].map(Object.freeze));
export const VILLAGE_LAMPS=Object.freeze([-1,1].flatMap(s=>[-25,-19,-13,-5,2,8,14].map(z=>Object.freeze({x:s*3.0,z,r:.27}))));
export const VILLAGE_FOUNTAINS=Object.freeze([{x:0,z:3.3,r:1.95},{x:-15.7,z:6.6,r:1.18},{x:15.7,z:-11.7,r:1.18}].map(Object.freeze));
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
