
import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Proporzioni Luce: aggancio non univoco '+a.slice(0,100));return s.replace(a,b);};
// Ground points are in the existing 1160×2290 portrait painting. Keeping
// width/height changes paired preserves the authored masonry, not just its hit area.
export const BUILDINGS=Object.freeze({
 landmark:[25.9,29.3,28.7,10.95],     // Casa degli Specchi · terrace near skyline
 production:[78.45,34.77,20.8,11.58], // Centrale · existing circular yard
 workshop:[19.9,41.9,27.7,8.66],      // blue lath floor of the workshop
 locks:[78.7,49.05,20.9,7.27],        // retaining wall / cave threshold
 shop:[15.85,54.35,22.95,6.82],       // merchant canopy has a deliberately low roof
 salvage:[81.4,66.55,28.7,8.59],     // put foot of lash-and-gear shed back on its lot
 arena:[25.10,81.89,48.65,19.04]     // foreground retaining platform below the rock lip
});
export const PEOPLE=Object.freeze({
 1:[43.4,90.23,.99],2:[57.9,83.15,.95],3:[58.1,76.1,.90],
 4:[57.8,69.78,.86],5:[42.0,61.49,.82],6:[53.0,53.35,.78],
 7:[43.1,46.0,.74],8:[57.2,38.17,.71],9:[48.45,30.23,.67]
});
export function patchCity(s){
 if(!s.includes('officinaStage?.staged'))throw Error('Solo controller della prova.');
 const a='     cfg=readConfig(await response.json(),response.url||request.href,slug);';
 s=one(s,a,a+`
     if(slug==='luce'&&window.__eclissiStageStorage===true){
       const geometry=${JSON.stringify(BUILDINGS)}, peopleLayout=${JSON.stringify(PEOPLE)};
       cfg={...cfg,background:new URL('./luce-terreno-valle.webp',location.href).href,landmarks:cfg.landmarks.map(item=>{
         const setting=geometry[item.id];if(!setting)return item;
         const [x,y,w,h]=setting;return {...item,x,y,w,h};
       }),opponents:cfg.opponents.map(item=>{
         const setting=peopleLayout[item.id];if(!setting)return item;
         const [x,y,depth]=setting;return {...item,x,y,depth};
       })};
     }`);
 const b="n.title=it.name;n.setAttribute('aria-label','Incontro '+it.id+': '+it.name);n.setAttribute('aria-pressed','false');place(n,it);";
 return one(s,b,b+"\n     if(slug==='luce'&&Number.isFinite(it.depth))n.style.setProperty('--luce-depth',String(it.depth));");
}
export function patchCss(s){return s+`
/* Luce exterior only. Entrance and encounter hit areas stay those of the native buttons. */
#app[data-citta=luce][data-scena=citta] #personaggi .persona{
 --luce-person-h:clamp(22px,7.1dvh,56px);
}
#app[data-citta=luce][data-scena=citta] #personaggi .persona-immagine{
 height:auto;max-height:calc(var(--luce-person-h)*var(--luce-depth,1));
 max-width:calc(var(--luce-person-h)*var(--luce-depth,1)*.72);
}
#app[data-citta=luce][data-scena=citta] #personaggi .persona .stemma{
 min-width:19px;height:clamp(17px,2.52dvh,21px);padding:1px 3px;gap:2px;
 font-size:clamp(8px,1.3dvh,10px);box-shadow:0 1px 3px #11181aa8;
}
#app[data-citta=luce][data-scena=citta] #personaggi .persona:has(.persona-immagine) .stemma{
 bottom:calc(4px + .65 * var(--luce-person-h) * var(--luce-depth,1));
}
#app[data-citta=luce][data-scena=citta] #personaggi .persona .stemma .icona{width:9px;height:9px}
`;}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=resolve(process.argv[2]||'.');
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||!/stag|collaud/i.test(basename(root)))throw Error('Solo pacchetto collaudo.');
 const files=[['campagna/territorio.js',patchCity],['campagna/territorio.css',patchCss]];
 const writes=await Promise.all(files.map(async([path,f])=>{const full=join(root,path);return [full,f(await readFile(full,'utf8'))];}));
 await copyFile(new URL('./valle.webp',import.meta.url),join(root,'campagna/luce-terreno-valle.webp'));
 await Promise.all(writes.map(([path,value])=>writeFile(path,value)));
}

