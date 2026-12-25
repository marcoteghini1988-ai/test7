import {scytheArt} from '../fleetNext/windShear.js';
import {arkArt} from '../fleetNext/capacitorArk.js';
import {titanArt} from '../fleetNext/stormTitan.js';
import {thornArt} from '../fleetNext/gravityThorn.js';
import {eclipseArt} from '../fleetNext/sacrificialEclipse.js';
import {phoenixArt} from '../fleetNext/energyPhoenix.js';
import {nebulaArt} from '../fleetNext/nebulaShield.js';
import {relayArt} from '../fleetNext/ionRelay.js';
import {binariaArt} from '../fleetNext/binaria.js';
import {cartasondaArt} from '../fleetNext/cartasonda.js';
import {silentPrismArt} from '../fleetNext/silentPrism.js';
import {eliovetroArt} from '../fleetNext/eliovetro.js';
import {risanestroArt} from '../fleetNext/risanestro.js';
const art=Object.freeze({C04:scytheArt,L04:arkArt,L03:titanArt,L02:thornArt,L01:eclipseArt,E03:phoenixArt,E01:nebulaArt,R02:relayArt,R01:binariaArt,C03:cartasondaArt,C02:silentPrismArt,C01:eliovetroArt,N00:risanestroArt});
export function officialSupportBattleArt(id,rarity,assetRoot='/assets'){
 const path=art[id]?.(rarity,'front');
 return typeof path==='string'?path.replace(/^\/assets/,assetRoot):null;
}
