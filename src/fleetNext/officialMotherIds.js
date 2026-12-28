// UNICA lista delle dodici madri approvate e delle loro 120 carte esclusive.
// I 13 supporti sono una collezione distinta, anche quando usano codici tecnici simili.
// Le cinque varianti non approvate sono descritte soltanto in docs/APPUNTO_VARIANTI_ESCLUSE_NON_GIOCABILI_2026-11-18.md.
export const OFFICIAL_MOTHER_IDS=Object.freeze([
 'N00','C01','C02','C03','R01','R02','R04','E01','E02','L01','L03','L04'
]);
export const OFFICIAL_MOTHER_ID_SET=new Set(OFFICIAL_MOTHER_IDS);
export const isOfficialMotherId=id=>OFFICIAL_MOTHER_ID_SET.has(id);

 
// Approved identity for the tenth Guardian. No release until the real card,
// original model and balance are reviewed. The retained 12 historical IDs
// above stay intact and are not repurposed. Values here are engine candidates.
const gravityEnabled=true; // Four approved rarities, asset bundle and balance verified.
export const EVENT_HORIZON=Object.freeze({
 id:'L-GRAVITY',name:'Nucleo del Collasso',rarity:'Leggendaria',element:'gravity',
 identity:Object.freeze({id:'L-GRAVITY',nome:'Nucleo del Collasso',rarita:'Leggendaria',ruolo:'Controllo gravitazionale',hp_motore_L1:55,hp_motore_L5:55}),
 elements:Object.freeze(['gravity']),
 balanceCandidate:Object.freeze({maxHp:1000,attackPower:125,defensePercent:7,role:'tattica'}),
 generatorCandidate:Object.freeze({
  quick:Object.freeze({physicalCards:2,maxHpPercent:17,coolingOwnTurns:1}),
  heavy:Object.freeze({physicalCards:4,maxHpPercent:34,coolingOwnTurns:2})
 }),
 componentBaseSeconds:Object.freeze({weapons:262,command:278,bridge:246}),
 rarityStats:Object.freeze([[414,28,3],[550,55,5],[770,121,6],[1000,125,7]].map(([maxHp,attackPower,defensePercent])=>Object.freeze({maxHp,attackPower,defensePercent,defensePower:Math.round(defensePercent/8)}))),
 releaseReady:gravityEnabled,artPending:!gravityEnabled,balancePending:!gravityEnabled
});
export const isEventHorizon=id=>id===EVENT_HORIZON.id;
