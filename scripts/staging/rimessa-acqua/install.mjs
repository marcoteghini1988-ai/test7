import {readFile,mkdir,copyFile,writeFile,readdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('La Rimessa è solo nel collaudo.');
const out=resolve(process.argv[2]||'dist-staging'),camp=join(out,'campagna'), dest=join(camp,'rimessa-acqua');
const local=name=>new URL('./'+name,import.meta.url);
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Rimessa: aggancio non univoco '+a.slice(0,100));return s.replace(a,()=>b);};
const htmlPath=join(camp,'territorio.html'),jsPath=join(camp,'territorio.js');
let html=await readFile(htmlPath,'utf8'),js=await readFile(jsPath,'utf8');
if(html.includes('rimessa-acqua/rimessa.mjs')||js.includes('window.RimessaAcqua?.open'))throw Error('Rimessa già installata.');
html=one(html,'</head>','<link rel="stylesheet" href="./rimessa-acqua/rimessa.css"></head>');
html=one(html,'</body>','<script type="module" src="./rimessa-acqua/rimessa.mjs"></script>\n</body>');
js=one(js,' function inspect(it){',` function inspect(it){
   if(slug==='acqua'&&it.id==='salvage'&&window.RimessaAcqua?.open({
     onClose:()=>{sceneToMap();choose('building',it.id,true,false);}
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }`);
await mkdir(join(dest,'arte'),{recursive:true});
await Promise.all([writeFile(jsPath,js),writeFile(htmlPath,html),
 ...['rimessa.css','rimessa.mjs','model.mjs'].map(f=>copyFile(local(f),join(dest,f))),
 ...(await readdir(local('arte/'))).filter(x=>x.endsWith('.webp')).map(f=>copyFile(local('arte/'+f),join(dest,'arte',f)))
]);
