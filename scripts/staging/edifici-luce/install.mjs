import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';

const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const jsPath=join(root,'campagna','territorio.js'),cssPath=join(root,'campagna','territorio.css');
let js=await readFile(jsPath,'utf8');
const anchor='const setting=rev[item.id]||geometry[item.id];if(!setting)return item;';
if(js.split(anchor).length!==2)throw Error('Manca la geometria di collaudo della città di Luce');

// Foot of the entrance, not the midpoint of the bitmap; normalized coordinates
// on the approved valley art. The second facade is closer and wider.
js=js.replace(anchor,`const fondazioni={locks:[83.1,49.05,21.5,10.05],salvage:[86.55,67.1,25.9,9.15]};
         const setting=fondazioni[item.id]||rev[item.id]||geometry[item.id];if(!setting)return item;`);
const marker='const [x,y,w,h]=setting;return {...item,x,y,w,h};';
if(js.split(marker).length!==2)throw Error('Geometria edifici non univoca');
js=js.replace(marker,`const [x,y,w,h]=setting;
         if(fondazioni[item.id]&&item.volume){
           const states=Object.fromEntries(Object.entries(item.volume.states).map(([key,parts])=>[key,parts.map((p,i)=>({...p,z:i===0?.34:.12}))]));
           return {...item,x,y,w,h,volume:{...item.volume,states}};
         }
         return {...item,x,y,w,h};`);

const css=`
/* Stationary contact on the existing path terraces. No panel or tap target
   outside the facade; the photographic ground and building remain independent. */
#app[data-citta="luce"] :is([data-edificio="locks"],[data-edificio="salvage"]).edificio{
 --ombra-lato:1.2%;--ombra-larga:90%;--ombra-profonda:16%;isolation:isolate;
}
#app[data-citta="luce"] [data-edificio="salvage"].edificio{
 --ombra-lato:2.4%;--ombra-larga:97%;--ombra-profonda:18%;
}
#app[data-citta="luce"] :is([data-edificio="locks"],[data-edificio="salvage"]).edificio::before{
 content:"";position:absolute;z-index:-1;pointer-events:none;
 width:var(--ombra-larga);height:var(--ombra-profonda);
 left:50%;bottom:-3.2%;transform:translateX(calc(-50% + var(--ombra-lato))) rotate(-4deg);
 background:radial-gradient(ellipse at 48% 46%,#221e11e0 0%,#282312a8 28%,#382d1670 47%,#34291924 65%,transparent 77%);
 mix-blend-mode:multiply;
}
#app[data-citta="luce"] [data-edificio="locks"] :is(.edificio-foto,.volume-corpo){
 filter:brightness(.91) saturate(.9);
}
#app[data-citta="luce"] [data-edificio="salvage"] :is(.edificio-foto,.volume-corpo){
 filter:brightness(.96) saturate(.92);
}
#app[data-citta="luce"] :is([data-edificio="locks"],[data-edificio="salvage"])[aria-pressed=true] :is(.edificio-foto,.volume-corpo){
 filter:brightness(1.02) saturate(.95);
}
`;
const existing=await readFile(cssPath,'utf8');
if(existing.includes('--ombra-profonda'))throw Error('Fondazioni già installate');
await Promise.all([writeFile(jsPath,js),writeFile(cssPath,existing+css)]);
