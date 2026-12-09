import {OFFICIAL_BOSS_MOTHER_SHIPS} from '../officialBossMotherShips.js';
import {fleetElements} from '../fleetNext/elementalAffinities.js';
import {getShipDefinition} from '../fleetNext/shipCore.js';

// Each relic introduces a distinct, non-combat traversal action. All requirements
// are based on canonical campaign order, not a player's equip/rarity choices.
const entries=[
 ['ionic','relay','Riaccensione','Relay awakening','Riattiva i vecchi fari e le porte senza energia.','Reawaken dormant beacons and unpowered doors.','Il primo Guardiano custodiva il faro che guidava i viaggiatori attraverso le foreste. Voltillery ne conservò la scintilla quando tutte le luci si spensero.','The first Guardian kept the beacon that guided travellers through the forest. Voltillery preserved its spark when every light went out.','fari spenti'],
 ['plasma','thaw','Calore solare','Solar warmth','Scioglie il ghiaccio e libera le valvole congelate.','Melts ice and frees frozen valves.','Nelle gole rosse la Lince Solare custodiva il calore delle forge durante le lunghe notti; salvò così i sentieri dal gelo.','In the red ravines, Lince Solare kept the forges warm through the long nights, saving the paths from frost.','valvole ghiacciate'],
 ['refrigerant','dive','Immersione','Dive','Trasporta il giocatore attraverso passaggi sommersi.','Carries the player through submerged passages.','La Vespa di Vetro seguiva i corsi d’acqua invisibili sotto le serre di Venere, riportando alla superficie le memorie delle sorgenti.','Vespa di Vetro followed invisible waterways beneath the gardens of Venus, bringing the memories of the springs back to the surface.','galleria sommersa'],
 ['void','reflection','Passaggio d’ombra','Shadow passage','Rende percorribili i varchi speculari segnati dalla penombra.','Opens mirrored crossings marked by shadow.','Il Corvo a Impulsi leggeva il silenzio fra gli anelli di Saturno. Le sue ombre rivelavano i riflessi perduti dell’antico osservatorio.','Corvo a Impulsi read the silence between Saturn’s rings. Its shadows revealed the lost reflections of the observatory.','varco speculare'],
 ['metallic','magnet','Richiamo magnetico','Magnetic recall','Ricomponi passerelle e chiudi circuiti mobili.','Reassemble walkways and reconnect movable circuits.','Falco Binario riportava al loro posto i ponti della cittadella, raccogliendo le parti disperse dalle tempeste.','Falco Binario restored the bridges of the citadel, gathering parts scattered by storms.','passerella disallineata'],
 ['refrigerant','current','Corrente profonda','Deep current','Attraversa correnti sottomarine troppo intense per l’immersione normale.','Traverse underwater currents too strong for ordinary diving.','Manta Ionica imparò a seguire le correnti dell’abisso di Nettuno senza disturbarne la quiete, collegando le città sommerse.','Manta Ionica learned to follow Neptune’s deep currents without disturbing their stillness, connecting the submerged cities.','corrente abissale'],
 ['mineral','stone','Memoria della pietra','Stone memory','Rivela e ricompone antichi sentieri di roccia.','Reveal and restore ancient stone paths.','Squalo del Vuoto riportò alla luce le vie sepolte della necropoli, interpretando i segni rimasti nella pietra.','Squalo del Vuoto uncovered the buried paths of the necropolis by reading marks left in the stone.','sentiero sepolto'],
 ['cryogenic','freeze','Ponte di brina','Frost crossing','Congela superfici d’acqua per creare un passaggio temporaneo.','Freezes water surfaces to create a temporary crossing.','Nefelarca attraversò le fratture di Europa lasciando dietro di sé ponti di brina che salvarono gli esploratori.','Nefelarca crossed the fractures of Europa, leaving frost bridges that saved explorers.','bacino liquido'],
 ['aerial','flight','Volo','Flight','Trasporta il giocatore sopra ponti interrotti e canyon.','Carries the player over broken bridges and canyons.','Vortiluce seguì i venti crepuscolari e unì le stazioni isolate di Proxima b quando i ponti crollarono.','Vortiluce followed the twilight winds and reunited the isolated stations of Proxima b when their bridges fell.','ponte interrotto'],
 ['radiant','light','Luce guida','Guiding light','Illumina le zone buie e rende visibili i segni nascosti.','Lights dark places and reveals hidden markings.','Eclisse Reale mostrò la via fra i relitti di Haumea, accendendo una luce che non cancellava le ombre ma ne rivelava i segreti.','Eclisse Reale guided travellers through Haumea’s wrecks, kindling a light that revealed the secrets of shadows rather than erasing them.','zona buia'],
 ['mineral','ground','Fondamenta','Foundations','Stabilizza terreni instabili e consente di attraversarli.','Stabilizes unstable ground so it can be crossed.','Titano Ossidiana sostenne le vie della caldera di Io mentre la terra tremava, diventando simbolo di protezione per i suoi abitanti.','Titano Ossidiana supported the roads of Io’s caldera while the ground trembled, becoming a symbol of protection for its inhabitants.','terreno instabile'],
 ['radiant','prism','Concordanza','Concordance','Allinea i sigilli luminosi della cripta e rivela l’ultimo frammento.','Aligns the crypt’s luminous seals and reveals the final fragment.','Arca Astrale raccolse i riflessi dei dodici santuari nelle acque di Encelado, conservando la promessa della riunione.','Arca Astrale gathered reflections of the twelve sanctuaries in the waters of Enceladus, preserving the promise of reunification.','sigilli disallineati']
];
export const EXPLORATION_RELICS=Object.freeze(Object.entries(OFFICIAL_BOSS_MOTHER_SHIPS).map(([id,shipId],i)=>{
 const [element,power,it,en,descriptionIt,descriptionEn,legendIt,legendEn,obstacle]=entries[i];
 if(!fleetElements(shipId).includes(element))throw Error('Exploration affinity mismatch '+shipId);
 return Object.freeze({planetId:Number(id),shipId,name:getShipDefinition(shipId).nome,element,power,it,en,descriptionIt,descriptionEn,legendIt,legendEn,obstacle,order:i+1});
}));
export const explorationRelic=shipId=>EXPLORATION_RELICS.find(x=>x.shipId===shipId)||null;
export function regionExplorationRequirements(planetId){
 const i=EXPLORATION_RELICS.findIndex(x=>x.planetId===Number(planetId));
 if(i<0)return [];
 return i===11?EXPLORATION_RELICS.slice(0,i):i===0?[]:[EXPLORATION_RELICS[i-1]];
}
export function recoveredRelics(campaignWins={},campaignStars={}){
 return EXPLORATION_RELICS.filter(x=>campaignWins[x.planetId+':10']||campaignStars['P'+x.planetId+'_L10']?.[0]);
}
export function explorationAccess(planetId,progression={}){
 const recovered=new Set(recoveredRelics(progression.campaignWins,progression.campaignStars).map(x=>x.shipId));
 const requirements=regionExplorationRequirements(planetId),missing=requirements.filter(r=>!recovered.has(r.shipId));
 return {unlocked:missing.length===0,requirements,missing};
}
export const cryptSecretUnlocked=progression=>recoveredRelics(progression?.campaignWins,progression?.campaignStars).length===12;
export const MYSTERY_ALBUM_ENTRY=Object.freeze({id:'secret-mythic',number:null,concealed:true}); // no actual card or power defined.
