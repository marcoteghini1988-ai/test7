import {readFile,mkdir,copyFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const out=resolve(process.argv[2]||'.'),city=join(out,'campagna'), dest=join(city,'specchi');
const local=name=>new URL('./'+name,import.meta.url);
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Casa: '+a.slice(0,100));return s.replace(a,b);};
const htmlPath=join(city,'territorio.html'),jsPath=join(city,'territorio.js');
let html=await readFile(htmlPath,'utf8'),js=await readFile(jsPath,'utf8');
html=one(html,'</head>','<link rel="stylesheet" href="./specchi/scena.css"></head>');
const tag=html.match(/<script[^>]*src="\.\/territorio\.js(?:\?[^"]*)?"[^>]*><\/script>/)?.[0];
if(!tag)throw Error('Manca bootstrap nativo territori');
html=one(html,tag,'<script defer src="./specchi/scena.js"></script>'+tag);
js=one(js,' function inspect(it){',` function inspect(it){
   if(slug==='luce'&&it.id==='landmark'&&window.CasaSpecchiLuce&&it.interior){
     if(window.CasaSpecchiLuce.open({background:it.interior,opponents:[0,4,8].map(n=>cfg.opponents[n]?.art),onClose:()=>choose('building',it.id,true,false)})){
       jade.hide();stage.hidden=true;plate.hidden=true;return;
     }
   }`);
js=one(js,"onClose:()=>choose('building',it.id,true,false)})){","onClose:()=>{sceneToMap();choose('building',it.id,true,false);}})){");
await mkdir(dest,{recursive:true});
await Promise.all([writeFile(jsPath,js),writeFile(htmlPath,html),...['scena.css','scena.js','specchio.webp','indizio.webp'].map(f=>copyFile(local(f),join(dest,f)))]);
