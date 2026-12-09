// Presentation only: never translate IDs, coordinates, or progression data.
import {useSyncExternalStore} from 'react';
import {getCardTextLocale,subscribeCardTextLocale,normalizeCardTextLocale} from '../cardTextLocale.js';
export function worldT(it,en,locale=getCardTextLocale()){return normalizeCardTextLocale(locale)==='it'?it:en;}
export function useWorldLocale(){
 const locale=useSyncExternalStore(subscribeCardTextLocale,getCardTextLocale,getCardTextLocale);
 return {locale,t:(it,en)=>worldT(it,en,locale)};
}
const regions={
 1:['Earth','Green Bastion','The resistance is repairing the bastion. Follow the beacons through the forests and reach the fleet healer.','Soreno Nerqavol, Fleet Healer'],
 2:['Mars','Red Forge','The canyons of Tharsis conceal forge outposts. Reach the colossus across the rocky terraces.','Colossus of Tharsis'],
 3:['Venus','Toxic Gardens','Sulfurous vapors fill the Matriarch’s greenhouses. Cross the passages that remain open.','Toxic Matriarch'],
 6:['Saturn','Ring Observatory','Time governs the observatory gates. Reach the chamber of the Fourth Card Strategist.','Tavren Qordelis, Fourth Card Strategist'],
 7:['Uranus','Ionic Citadel','The Sentinel’s towers harvest energy from the storms. Follow the capacitors to the core.','Ionic Sentinel'],
 8:['Neptune','Abyssal Trench','The domes of the submerged city are visible beneath the waves. Descend toward the Generator Tamer.','Narevo Taqrenis, Generator Tamer'],
 9:['Pluto','Twilight Necropolis','Light fades among the dark crystal obelisks. Find the beacons leading to the Raider.','Talviro Merqasin, Twilight Raider'],
 11:['Europa','Cryogenic Labyrinth','Long frozen fractures split the surface. Cross the glacier toward the Hydra.','Cryogenic Hydra'],
 14:['Proxima b','Twilight Reactor','The horizon pulses to the star’s rhythm. The Subverter’s stations mark the route.','Averin Qarvenoth, Turn Subverter'],
 17:['Haumea','Orbital Graveyard','Machine fragments float through the canyons. Reach the Scrap Sacrificer.','Vamor Vemarquil, Scrap Sacrificer'],
 19:['Io','Incandescent Caldera','Magma flows through the caldera: elevated passages lead to the Devourer’s chamber.','Odelio Vencaril, Slag Devourer'],
 20:['Enceladus','Crypt of the Four Seals','Four colors illuminate the final crypt. Follow the seals to the Weapon Interdictor.','Irelvo Gernavul, Weapon Interdictor']
};
const buildings={
 arena:['Arena','Enter the daily challenge and duels.'],shop:['Shop','Visit the card market.'],hangar:['Hangar','Prepare your machines and deck.'],museum:['Crypt','Twelve Guardians protect the ancient Mother Machines. Discover their legends.'],challenges:['Challenge Center','View challenges and rewards.'],command:['Command Center','View campaign objectives and daily and weekly leaderboards.']
};
const objectives={'Vittoria':'Victory','Vittoria con tutti i componenti della Madre integri':'Victory with all Mother Machine components intact','Vittoria con almeno il 50% HP della Madre':'Victory with at least 50% Mother Machine HP'};
export function worldRegionCopy(region,locale=getCardTextLocale()){
 const copy=regions[region?.id];
 if(!region||locale==='it'||!copy)return region;
 return {...region,name:copy[0],title:copy[1],story:copy[2],boss:copy[3]};
}
export function worldBuildingCopy(building,locale=getCardTextLocale()){
 const copy=buildings[building?.id];
 return locale==='it'||!copy?building:{...building,title:copy[0],description:copy[1]};
}
export function worldAccessReason(reason,locale=getCardTextLocale()){
 if(locale==='it'||!reason)return reason;
 if(reason==='Regione sconosciuta')return 'Unknown region';
 const [prefix,planet]=reason.split('Sconfiggi il boss di ');
 if(prefix===''&&planet){
  const known={'Terra':'Earth','Marte':'Mars','Venere':'Venus','Saturno':'Saturn','Urano':'Uranus','Nettuno':'Neptune','Plutone':'Pluto','Encelado':'Enceladus'};
  return 'Defeat the boss of '+(known[planet]||planet);
 }
 return reason;
}
export function worldObjectiveCopy(value,locale=getCardTextLocale()){
 return locale==='it'?value:objectives[value]||value;
}

const supportNames={N00:'Risanestro Veil',C01:'Eliovetro Bulwark',C02:'Silent Prism',C03:'Cartasonda Raven',C04:'Terrainbreaker Scythe',R01:'Binary Armory',R02:'Ion Relay',E01:'Nebula Shield',E03:'Energy Phoenix',L01:'Sacrificial Eclipse',L02:'Gravity Thorn',L03:'Storm Titan',L04:'Capacitor Ark'};
// Canonical Mother titles translated only when the card itself uses an English title.
const motherNames={L01:'Royal Eclipse',L03:'Obsidian Titan',L04:'Astral Ark'};
export function worldMachineName(kind,id,rarity,name,locale=getCardTextLocale()){
 return locale==='it'?name:(kind==='support'?supportNames[id]:motherNames[id])||name;
}
