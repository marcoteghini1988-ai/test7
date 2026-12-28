import {FullBleedFace} from './FullBleedCard.jsx';
import {hasReplacementFace,machineReplacementId} from './replacementFaces.js';
import {scytheArt,shearLines} from './fleetNext/windShear.js';
import {arkArt,arkLines} from './fleetNext/capacitorArk.js';
import {titanArt,titanLines} from './fleetNext/stormTitan.js';
import {thornArt,thornLines} from './fleetNext/gravityThorn.js';
import {eclipseArt,eclipseLines} from './fleetNext/sacrificialEclipse.js';
import {phoenixArt,phoenixLines} from './fleetNext/energyPhoenix.js';
import {nebulaArt,nebulaLines,nebulaRarity} from './fleetNext/nebulaShield.js';
import {relayArt,relayLines,relayRarity} from './fleetNext/ionRelay.js';
import {binariaArt,binariaLines,binariaRarity} from './fleetNext/binaria.js';
import {cartasondaArt,scoutingLines} from './fleetNext/cartasonda.js';
import {silentPrismArt,prismLines} from './fleetNext/silentPrism.js';
import React,{useSyncExternalStore} from 'react';
import {getCardTextLocale,subscribeCardTextLocale} from './cardTextLocale.js';
import {risanestroArt,risanestroGrade,risanestroRate} from './fleetNext/risanestro.js';
import {supportHpAtLevel} from './fleetNext/supportProgression.js';

import {lastGuard,eliovetroArt} from './fleetNext/eliovetro.js';

const root=(import.meta.env.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
export default function SupportMachineCard({model,rarity='Comune'}){
 const it=useSyncExternalStore(subscribeCardTextLocale,getCardTextLocale,getCardTextLocale)==='it';
 const eclipse=model==='L01';
 const thorn=model==='L02';
 const titan=model==='L03';
 const ark=model==='L04';
 if(eclipse||thorn||titan||ark)rarity='Leggendaria';
 const phoenix=model==='E03';
 if(phoenix&&rarity!=='Leggendaria')rarity='Epica';
 const nebula=model==='E01';
 if(nebula)rarity=nebulaRarity(rarity);
 const wolf=model==='R02';
 if(wolf)rarity=relayRarity(rarity);
 const bison=model==='R01';
 if(bison)rarity=binariaRarity(rarity);
 const grade=risanestroGrade(rarity);
 const level={common:1,rare:2,epic:3,legendary:5}[grade];
 const ink={common:'#e4eff6',rare:'#ffe4c7',epic:'#f0faff',legendary:'#fff'}[grade];
 const rate=risanestroRate(rarity).toFixed(2);
 const guard=lastGuard(rarity);
 const bulwark=model==='C01';
 const prism=model==='C02';
 const raven=model==='C03';
 const scythe=model==='C04';
 const art=scythe?scytheArt:ark?arkArt:titan?titanArt:thorn?thornArt:eclipse?eclipseArt:phoenix?phoenixArt:nebula?nebulaArt:wolf?relayArt:bison?binariaArt:raven?cartasondaArt:prism?silentPrismArt:bulwark?eliovetroArt:risanestroArt;
 const rows=scythe?[
  [451,113,it?'FALCE SPEZZATERRENI':'TERRAINBREAKER SCYTHE'],
  [731,82,it?'VENTO':'WIND','#a6ffe5'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(4,level)],
  [3443,92,it?'LAMA DI VENTO':'WIND SHEAR','#a6ffe5'],
  ...shearLines(rarity,it).map((line,i)=>[3578+113*i,96,line,i===2?'#ffe0a1':'#fff']),
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:ark?[
  [451,it?115:136,it?'ARCA CONDENSATRICE':'CAPACITOR ARK'],
  [731,82,it?'ACQUA':'WATER','#bcefff'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(5,level)],
  [3443,92,it?'SCARICA DI FULMINI':'LIGHTNING DISCHARGE','#bcefff'],
  ...arkLines(it).map((line,i)=>[3560+96*i,85,line,i>=3?'#ffd690':'#fff']),
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:titan?[
  [451,it?111:136,it?'MAMMUT DI BASALTO':'BASALT MAMMOTH'],
  [731,82,it?'TERRA':'EARTH','#bcefff'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(9,level)],
  [3443,92,it?'SCARICA ALLA DISTRUZIONE':'DESTRUCTION DISCHARGE','#bcefff'],
  ...titanLines(it).map((line,i)=>[3578+113*i,96,line,i===2?'#ffd690':'#fff']),
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:thorn?[
  [451,it?115:136,it?'SPINA GRAVITAZIONALE':'GRAVITY THORN'],
  [731,82,it?'GRAVITÀ':'GRAVITY','#bcefff'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(4,level)],
  [3443,92,it?'VELENO REATTIVO':'REACTIVE POISON','#bcefff'],
  ...thornLines(it).map((line,i)=>[3560+96*i,85,line,i>=3?'#ffd690':'#fff']),
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:eclipse?[
  [451,122,it?'ECLISSE SACRIFICALE':'SACRIFICIAL ECLIPSE'],
  [731,82,it?'LUCE':'LIGHT','#bcefff'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(5,level)],
  [3443,92,it?'SACRIFICIO VOLONTARIO':'VOLUNTARY SACRIFICE','#bcefff'],
  ...eclipseLines(it).map((line,i)=>[3578+113*i,93,line,i===3?'#ffd690':'#fff']),
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:phoenix?[
  [451,136,it?'FENICE ENERGETICA':'ENERGY PHOENIX'],
  [731,82,it?'FUOCO':'FIRE','#bcefff'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(5,level)],
  [3443,92,it?'CONVERSIONE ENERGETICA':'ENERGY CONVERSION','#bcefff'],
  ...phoenixLines(rarity,it).map((line,i)=>[3578+113*i,94,line,i===1?'#ffd690':'#fff']),
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:nebula?[
  [451,136,it?'SCUDO NEBULOSO':'NEBULA SHIELD'],
  [731,82,it?'GHIACCIO':'ICE','#bcefff'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(9,level)],
  [3443,92,grade==='epic'?(it?'IMMUNITÀ AL TERRENO':'TERRAIN IMMUNITY'):
   (it?'INVERSIONE DEL MALUS':'TERRAIN REVERSAL'),'#bcefff'],
  ...nebulaLines(rarity,it).map((line,i)=>grade==='epic'?
   [3600+139*i,103,line,'#fff']:[3578+112*i,91,line,'#fff']),
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:wolf?[
  [451,136,it?'RELÈ IONICO':'ION RELAY'],
  [731,82,it?'FULMINE':'LIGHTNING','#bcefff'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(4,level)],
  [3443,92,it?'RAFFREDDAMENTO RAPIDO':'RAPID COOLING','#bcefff'],
  ...relayLines(rarity,it).map((line,i)=>{
   const size=i===3?91:81;
   return [(grade==='rare'?3710:3605)+110*i-.34*size,size,line,i===3?'#ffdf92':'#fff'];
  }),
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:bison?[
  [451,132,it?'ARMERIA BINARIA':'BINARY ARMORY'],
  [731,82,it?'METALLO':'METAL','#bcefff'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(4,level)],
  [3443,92,it?'DOPPIA CARICA':'TWIN CHARGE','#bcefff'],
  ...binariaLines(rarity,it).map((line,i)=>[[3640,3760,3888][i],85,line,'#fff']),
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:raven?[
  [451,136,it?'CORVO CARTASONDA':'CARTASONDA RAVEN'],
  [731,82,it?'OMBRA':'SHADOW','#dfbdff'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(4,level)],
  [3443,92,it?'PESCATA MIRATA':'SCOUTING DRAW','#dfbdff'],
  ...scoutingLines(rarity,it).map((line,i)=>[[3640,3760,3888][i],i===2?83:85,line,'#fff']),
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:prism?[
  [451,136,it?'PRISMA SILENTE':'SILENT PRISM'],
  [731,82,it?'ACQUA':'WATER','#9beaff'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(4,level)],
  [3443,92,it?'BLOCCO TRAPPOLE':'TRAP SUPPRESSION','#9beaff'],
  ...prismLines(rarity,it).map((line,i)=>[[3640,3760,3888][i],i===2?90:88,line,'#fff']),
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:bulwark?[
  [451,126,it?'BALUARDO ELIOVETRO':'ELIOVETRO BULWARK'],
  [731,82,it?'FUOCO':'FIRE','#ffdca6'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(50,level)],
  [3443,92,it?'GUARDIA FINALE':'LAST GUARD','#ffdb9f'],
  [3640,88,it?'Quando questo supporto viene distrutto,':'When this support is destroyed,','#fff'],
  [3760,88,(it?'la tua Madre recupera '+(guard.rate===8?'l’':'il '):'your Mother Machine recovers ')+guard.rate+'%','#fff'],
  [3888,90,(it?'dei suoi HP massimi, fino a ':'of its max HP, up to ')+guard.cap+' HP.','#fff'],
  [4248,102,(it?rarity:grade).toUpperCase()]
 ]:[
  [451,136,it?'VELO RISANESTRO':'RISANESTRO VEIL'],
  [731,82,it?'FULMINE':'LIGHTNING','#a2f5ff'],
  [2925,it?62:81,it?'MACCHINA DI SUPPORTO':'SUPPORT MACHINE'],
  [3180,114,'HP '+supportHpAtLevel(6,level)],
  [3443,92,it?'RIGENERAZIONE CONTINUA':'CONTINUOUS REGENERATION','#a7fff2'],
  [3640,88,it?'Nel turno avversario, se il supporto è attivo,':'While active on your opponent’s turn,','#fff'],
  [3760,88,it?'la tua Madre recupera ogni secondo':'your Mother Machine recovers','#fff'],
  [3888,94,it?'lo '+rate.replace('.',',')+'% dei suoi HP massimi.':rate+'% of its max HP each second.','#fff'],
  [4248,102,(it?rarity:grade).toUpperCase()]
 ];
 const newId=machineReplacementId('support',model,rarity);
 const original = <svg className="support-machine-card-front" viewBox="0 0 3072 4608" role="img" aria-label={rows.map(r=>r[2]).join(' ')}
  style={{display:'block',width:'100%',maxWidth:340,margin:'auto'}}>
  <image width="3072" height="4608" href={art(rarity,'base',root)}/>
  <path stroke="#89e7eb" strokeWidth="5" opacity=".65" d="M530 3303H2542"/>
  <g textAnchor="middle" fontFamily="Liberation Sans, Arial, sans-serif" fontWeight="700">
   {rows.map(([y,size,title,fill=ink])=><text key={y} x="1536" y={y+.34*size} fontSize={size} fill={fill}>{title}</text>)}
  </g>

 </svg>;
 return hasReplacementFace(newId)?<span className="replacement-machine-face"><FullBleedFace cardId={newId} language={(it?'it':'en')} fallback={original}/></span>:original;
}
