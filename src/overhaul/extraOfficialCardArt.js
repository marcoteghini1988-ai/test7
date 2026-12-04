// Art-only registry for the three playable definitions with missing faces.
import {SIPHON_ATTACKS} from '../fleetNext/siphonAttacks.js';
import {FUSION_DENIAL_TRAP} from '../fleetNext/fusionDenialTrap.js';
const root=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'')+'/extra-official-cards';
function siphon(def){
 const each=def.effectSpec.distribution==='each',pct=def.effectSpec.sacrificePercent;
 return Object.freeze({id:def.id,rarity:def.rarita,
  en:Object.freeze({name:each?'Omega Siphon Discharge':'Siphon Discharge',category:'STRATEGY',rarity:each?'LEGENDARY':'EPIC',
   description:'Immediate Strategy: removes '+pct+'% of the current HP of each of your operational Supports (round up, minimum 1 HP). Requires at least one Support, and none may fall below 1 HP. '+(each?'Deals the entire generated damage to every enemy machine present, including the Mother.':'Distributes total damage nearly equally among all enemy machines present, including the Mother.')+' Targets are automatic; Defenses can block hits. Uses a Strategy slot this turn, then is discarded.',
   faceDescription:'Immediate. Sacrifice '+pct+'% of each own active Support’s current HP (round up, min. 1). Need at least 1 Support; each retains at least 1 HP. '+(each?'Deal full generated damage to every enemy, Mother included.':'Split total damage nearly equally among all enemies, Mother included.')+' Auto-targets; Defenses may block. Uses Strategy slot this turn, then discard.'}),
  it:Object.freeze({name:def.name,category:'STRATEGIA',rarity:def.rarita.toUpperCase(),description:def.effectProposed,
   faceDescription:'Immediata. Sacrifica il '+pct+'% degli HP attuali di ogni supporto operativo (arrotonda in eccesso, min. 1). Serve almeno 1 supporto; ciascuno conserva almeno 1 HP. '+(each?'Infligge l’intero danno a ogni nemico, madre inclusa.':'Divide il danno totale quasi equamente fra tutti i nemici, madre inclusa.')+' Bersagli automatici; le Difese possono bloccare. Usa slot Strategia nel turno, poi scarti.'})
 });
}
const trap=Object.freeze({id:FUSION_DENIAL_TRAP.id,rarity:FUSION_DENIAL_TRAP.rarita,
 en:Object.freeze({name:'Fusion Denial',category:'COUNTER',rarity:'LEGENDARY',description:'Covered Trap. Cancels the next opposing Support Fusion card: the card is discarded and the Support remains unchanged.',faceDescription:'Covered. Cancel the next opposing Support Fusion card: discard that card and leave the Support unchanged. 1 per deck.'}),
 it:Object.freeze({name:FUSION_DENIAL_TRAP.name,category:'COUNTER',rarity:'LEGGENDARIA',description:FUSION_DENIAL_TRAP.effectProposed,faceDescription:'Coperta. Annulla la prossima Carta Navicella Fusione avversaria: scarta la carta e lascia il supporto invariato. 1 per mazzo.'})
});
export const EXTRA_OFFICIAL_CARD_ART=Object.freeze([...SIPHON_ATTACKS.map(siphon),trap]);
export const EXTRA_OFFICIAL_CARD_ART_IDS=Object.freeze(EXTRA_OFFICIAL_CARD_ART.map(c=>c.id));
const index=Object.freeze(Object.fromEntries(EXTRA_OFFICIAL_CARD_ART.map(c=>[c.id,c])));
const lang=locale=>locale==='it'?'it':'en';
export const extraOfficialFacePath=(id,locale='en')=>index[id]?root+'/'+lang(locale)+'/'+id+'.webp':null;
export const extraOfficialPreviewPath=(id,locale='en')=>index[id]?root+'/preview/'+lang(locale)+'/'+id+'.webp':null;
export const extraOfficialBasePath=id=>index[id]?root+'/base/'+id+'.webp':null;
export const extraOfficialTextlessArtPath=id=>index[id]?root+'/art/'+id+'.webp':null;
export const extraOfficialText=(id,locale='en')=>index[id]?.[lang(locale)]??null;
