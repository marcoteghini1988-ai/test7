import {APPROVED_TEN_GUARDIAN_ROSTER,APPROVED_TEN_CAMPAIGN_ENCOUNTERS,approvedTerritoryVictoryStatus,approvedCryptProgress,approvedCampaignEncounterForBattle} from '../officialBossMotherShips.js';

// Approved distinct touch interactions. The physical authored scene and
// animations will dispatch encounter IDs from this graph; no walking avatar.
// Graph placements are candidate layouts, not final art or a second campaign.
const chain=(n)=>Array.from({length:n},(_,i)=>i?[i]:[]);
const open=()=>Array.from({length:9},()=>[]);
const twoPaths=()=>[[],[],[1],[2],[3],[4],[5],[6],[7]];
const layouts=[
 {element:'ionic',title:'Fulmine',scene:'Generatore circolare',touch:'rotate',action:'Ruota il generatore',reveal:'Il cilindro si illumina e si apre',prerequisites:chain(9)},
 {element:'plasma',title:'Fuoco',scene:'Interno del vulcano',touch:'branch',action:'Esplora i tunnel e i ponti di lava',reveal:'Si apre la parete del vulcano',prerequisites:twoPaths()},
 {element:'refrigerant',title:'Acqua',scene:'Arcipelago',touch:'branch',action:'Scegli un sentiero tra le isole',reveal:'Si illumina il percorso verso l’arena',prerequisites:twoPaths()},
 {element:'void',title:'Ombra',scene:'Castello',touch:'rooms',action:'Esplora guardie, stanze e passaggi segreti',reveal:'Si apre la sala del trono',prerequisites:[[],[],[1,2],[1,2],[1,2],[3],[4],[5],[6,7,8]]},
 {element:'metallic',title:'Metallo',scene:'Fabbrica meccanica',touch:'mechanism',action:'Aziona leve e ingranaggi',reveal:'La pressa solleva il pavimento dell’arena',prerequisites:[[],[],[],[1],[2],[3],[4],[5],[6]]},
 {element:'cryogenic',title:'Ghiaccio',scene:'Lago cristallino',touch:'fracture',action:'Tocca i cristalli di ghiaccio',reveal:'Il ghiaccio si apre e appare l’arena',prerequisites:open()},
 {element:'aerial',title:'Vento',scene:'Valle dei tornado',touch:'vortex',action:'Tocca un tornado per esplorarlo',reveal:'Il tornado centrale rivela l’arena',prerequisites:open()},
 {element:'radiant',title:'Luce',scene:'Casa degli specchi',touch:'mirror',action:'Tocca uno specchio per aprire la stanza',reveal:'Gli specchi mostrano il passaggio luminoso',prerequisites:open()},
 {element:'mineral',title:'Terra',scene:'Miniera stratificata',touch:'drag-break',action:'Trascina o rompi i blocchi',reveal:'Appare il tempio sepolto',prerequisites:[[],[],[],[1],[2],[3],[4],[5],[6]]},
 {element:'gravity',title:'Gravità',scene:'Città capovolta',touch:'invert',action:'Capovolgi gli ambienti',reveal:'La gravità riallinea l’arena',prerequisites:open()}
];
export const APPROVED_TERRITORY_LAYOUTS=Object.freeze(layouts.map((layout,i)=>{
 const guardian=APPROVED_TEN_GUARDIAN_ROSTER[i];
 if(guardian.element!==layout.element)throw Error('Territory layout roster mismatch '+layout.element);
 const encounters=APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(e=>e.order===guardian.order);
 if(encounters.length!==9||layout.prerequisites.length!==9)throw Error('Nine encounters required per territory');
 const nodes=encounters.map((e,j)=>Object.freeze({...e,requires:Object.freeze(layout.prerequisites[j].map(n=>encounters[n-1].id))}));
 return Object.freeze({order:guardian.order,element:layout.element,title:layout.title,scene:layout.scene,touch:layout.touch,action:layout.action,reveal:layout.reveal,nodes:Object.freeze(nodes),bossEncounterId:guardian.bossEncounterId});
}));
export function approvedCampaignAtlas(collection,inventory){
 const claims=new Set(collection?.approvedGuardianClaims||[]),crypt=inventory?.village?.cryptStations||{};
 const progress=Object.fromEntries(APPROVED_TEN_GUARDIAN_ROSTER.map(g=>[g.element,{
  bossDefeated:claims.has(g.bossEncounterId),restored:crypt[g.element]?.restored===true,motherPlaced:crypt[g.element]?.motherPlaced===true
 }]));
 const stations=approvedCryptProgress(progress).stations,stars=collection?.approvedEncounterBestStars||{};
 return APPROVED_TERRITORY_LAYOUTS.map(layout=>{
  const station=stations[layout.order-1],status=approvedTerritoryVictoryStatus(layout.order,stars),guardian=APPROVED_TEN_GUARDIAN_ROSTER[layout.order-1];
  const wins=new Set(status.wins);
  const nodes=layout.nodes.map(node=>({...node,stars:stars[node.id]||0,available:station.territoryUnlocked&&node.requires.every(id=>wins.has(id))}));
  return {...layout,nodes,unlocked:station.territoryUnlocked,won:status.won,total:9,bossVisible:status.bossRevealed&&station.territoryUnlocked,bossPlayable:status.bossRevealed&&station.territoryUnlocked&&!guardian.designPending,guardianDefeated:claims.has(layout.bossEncounterId)};
 });
}
export function canStartApprovedCampaignEncounter(collection,inventory,encounterId){
 const atlas=approvedCampaignAtlas(collection,inventory);
 for(const territory of atlas){
  const node=territory.nodes.find(n=>n.id===encounterId);
  if(node)return node.available?approvedCampaignEncounterForBattle(encounterId,collection.approvedEncounterBestStars):null;
  if(territory.bossEncounterId===encounterId)return territory.bossPlayable?approvedCampaignEncounterForBattle(encounterId,collection.approvedEncounterBestStars):null;
 }
 return null;
}
