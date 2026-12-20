import {readFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';

const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const path=(...parts)=>join(root,...parts);
const one=(source,oldText,newText,label)=>{
 if(source.split(oldText).length!==2)throw Error('Rilievo: aggancio non univoco: '+label);
 return source.replace(oldText,()=>newText);
};
const cssPath=path('campagna','territorio.css'), cityPath=path('campagna','territorio.js'), fulminePath=path('fulmine','prova.js');
let [css,city,fulmine]=await Promise.all([cssPath,cityPath,fulminePath].map(file=>readFile(file,'utf8')));
fulmine=one(fulmine,`function toccaEdificio(id){
 if(id&&dialoghi?.deny(id))return;
 scegli(id);
}`,`function toccaEdificio(id){
 if(id===sel){scegli(null);return;}
 if(id&&dialoghi?.deny(id))return;
 scegli(id);
}`,'deselezione in Voltèra');
city=one(city,'const fondazioni={locks:[81.4,49.55,19.45,8.95],salvage:[84.15,67.3,22.8,8.2]};',
 'const fondazioni={locks:[80.2,50.55,21.9,8.4],salvage:[83.4,69.15,23.1,8.45]};','fondazioni di Luce');
// Lift the art as one object and leave its contact shadow and interaction point
// on the ground, matching the native Voltèra artwork. The 3D plane order is
// unchanged: no rotation/camera axes or layer-by-layer parallax changes.
css+=`
#app[data-scena=citta] #strutture .edificio :is(.edificio-foto,.volume-corpo){
 transform-origin:50% 93%;
 transition:transform 220ms ease,filter 220ms ease;
}
#app[data-scena=citta] #strutture .edificio[aria-pressed=true] :is(.edificio-foto,.volume-corpo){
 transform:translateY(-8%) scale(1.085);
 filter:brightness(1.085) saturate(.98) drop-shadow(1px 5px 5px #101318e8);
}
#app[data-scena=citta] #strutture .edificio .volume-corpo img{transform:none;transition:none}
#app[data-citta=luce][data-scena=citta] .arena-luce-facciata{
 transform-origin:27.5% 77%;transition:transform 220ms ease,filter 220ms ease;
}
#app[data-citta=luce][data-scena=citta] #strutture:has([data-edificio=arena][aria-pressed=true]) .arena-luce-facciata{
 transform:translateY(-1.25%) scale(1.065);
 filter:brightness(1.04) drop-shadow(1px 5px 5px #101318c9);
}
#app[data-citta=luce][data-scena=citta] :is([data-edificio=locks],[data-edificio=salvage]).edificio::before{
 bottom:-2.3%;--ombra-larga:88%;--ombra-profonda:13%;
 transform:translateX(calc(-50% + var(--ombra-lato))) rotate(-4deg);
 background:radial-gradient(ellipse at 47% 50%,#251c10c4 0%,#33261386 35%,#3f2a1839 59%,transparent 77%);
 opacity:.92;
}
@media(prefers-reduced-motion:reduce){
 #app[data-scena=citta] #strutture .edificio :is(.edificio-foto,.volume-corpo),
 #app[data-citta=luce][data-scena=citta] .arena-luce-facciata{transition:none}
}
`;
await Promise.all([[cssPath,css],[cityPath,city],[fulminePath,fulmine]].map(([f,s])=>writeFile(f,s)));
