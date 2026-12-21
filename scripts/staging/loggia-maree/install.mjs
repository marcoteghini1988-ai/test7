import {readFile,mkdir,copyFile,writeFile,readdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('La Loggia è solo nel collaudo.');
const out=resolve(process.argv[2]||'dist-staging'),camp=join(out,'campagna'), dest=join(camp,'loggia');
const local=name=>new URL('./'+name,import.meta.url);
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Loggia: aggancio non univoco '+a.slice(0,100));return s.replace(a,()=>b);};
const htmlPath=join(camp,'territorio.html'),jsPath=join(camp,'territorio.js');
let html=await readFile(htmlPath,'utf8'),js=await readFile(jsPath,'utf8');
html=one(html,'</head>','<link rel="stylesheet" href="./loggia/loggia.css"></head>');
const tag=html.match(/<script[^>]*src="\.\/territorio\.js(?:\?[^"]*)?"[^>]*><\/script>/)?.[0];
if(!tag)throw Error('Manca bootstrap nativo territori');
html=one(html,tag,'<script defer src="./loggia/loggia.js"></script>'+tag);
js=one(js,' function inspect(it){',` function inspect(it){
   if(slug==='acqua'&&it.id==='landmark'&&window.LoggiaMaree?.open({
     onClose:()=>{sceneToMap();choose('building',it.id,true,false);}
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }`);
const shared=await readFile(new URL('../anello-cripta/registro.js',import.meta.url),'utf8');
await mkdir(join(dest,'arte'),{recursive:true});
await Promise.all([writeFile(jsPath,js),writeFile(htmlPath,html),
 copyFile(local('loggia.css'),join(dest,'loggia.css')),
 writeFile(join(dest,'loggia.js'),shared+'\n'+await readFile(local('loggia.js'),'utf8')),
 ...(await readdir(local('arte/'))).filter(x=>x.endsWith('.webp')).map(f=>copyFile(local('arte/'+f),join(dest,'arte',f)))
]);
