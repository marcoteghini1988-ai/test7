import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const stage=process.argv[2]||'dist-stage';
const path=join(stage,'campagna','territorio.js');
let js=readFileSync(path,'utf8');
function exact(old,now){if(js.includes(now))return;if(js.split(old).length!==2)throw new Error('Missing unique R160 Luce anchor: '+old);js=js.replace(old,now)}
exact("cfg={...cfg,background:new URL('./luce-terreno-valle-finale.webp',location.href).href,landmarks:cfg.landmarks.map(item=>{", "cfg={...cfg,background:new URL('./luce-terreno-valle-finale.webp',location.href).href,wideBackground:new URL('./luce-terreno-crinale-r160.webp',location.href).href,landmarks:cfg.landmarks.map(item=>{");
exact("await imageReady(img,new URL('./arena-luce/'+name+'.webp',location.href).href);return img;", "// R160 stage: the arena steps are authored into the same unified terrain.\n           await imageReady(img,name==='letto-naturale'&&window.__eclissiStageStorage===true?cfg.background:new URL('./arena-luce/'+name+'.webp',location.href).href);return img;");
writeFileSync(path,js);
const mapPath=join(stage,'asset-map.json');const map=JSON.parse(readFileSync(mapPath,'utf8'));map.paths['campagna/luce-terreno-crinale-r160.webp']='image/webp';writeFileSync(mapPath,JSON.stringify(map));
