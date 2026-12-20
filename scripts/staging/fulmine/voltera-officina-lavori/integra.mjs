import {basename} from 'node:path';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
const dir=new URL('./',import.meta.url);
const preview=process.argv[2];if(!preview)throw Error('Specificare la cartella dist-staging');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(preview)!=='dist-staging')throw Error('Solo dist-staging con ECLISSI_STAGE_ONLY=1');
const residents=preview+'/fulmine/residenti/scene.js';
const former=await readFile(residents,'utf8');
const filtered=former.replace(/^ *\['officina',.*?^ *[^\n]*?\],\r?\n/ms,'');
if(former!==filtered)await writeFile(residents,filtered);
const room=preview+'/collaudo/officine';
const page=room+'/index.html';
let html=await readFile(page,'utf8');
if(!html.includes('id="supportCell"')||!html.includes('id="motherCell"'))throw Error('Postazioni mancanti');
if(!html.includes('data-vt-officina-lavori')){
 html=html.replace('</head>','<link data-vt-officina-lavori rel="stylesheet" href="./workers/scene.css"><script defer src="./voltera-officina-lavori.js"></script></head>');
 await writeFile(page,html);
}
await mkdir(room+'/workers',{recursive:true});
await copyFile(new URL('scene.js',dir),room+'/voltera-officina-lavori.js');
for(const f of ['scene.css','support.webp','support-idle.webp','mother.webp','mother-idle.webp'])await copyFile(new URL(f,dir),room+'/workers/'+f);
