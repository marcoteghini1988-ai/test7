import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const files=['index.html','prova.js','suono.js'];
const art=['piano-terra.webp','piano-primo-scale.webp','piano-secondo-scale.webp','vetta-scala-sinistra.webp','cripta-retro.webp'];
const portraitsArt=['ritratto-1.webp','ritratto-2.webp','ritratto-3.webp'];
const guardians=['custode-1.webp','custode-2.webp','custode-3.webp'];
const signature='data-stage="eclissi-officine"';
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Torre: aggancio mancante o duplicato '+from.slice(0,100));
 return source.replace(from,to);
};
export function integrate(html,source,sound,figures=false){
 if(!html.includes(signature))throw Error('Torre: destinazione non di collaudo Fulmine');
 html=one(one(html,'</head>','<link rel="stylesheet" href="./torre/scene.css"></head>'),'</body>',
  '<script defer src="./torre/scene.js"'+(figures?' data-figures="1"':'')+'></script></body>');
 const next="sel==='torre'?window.FulmineTorre.open({onClose:()=>{scegli('torre');jade.focus();}}):entra('dettaglio')";
 const hook="entra(sel==='torre'?'torre':'dettaglio')";
 const original="entra(['torre','serrature'].includes(sel)?sel:'dettaglio')";
 source=source.includes(hook)?one(source,hook,next):one(source,original,"sel==='torre'?window.FulmineTorre.open({onClose:()=>{scegli('torre');jade.focus();}}):entra(sel==='serrature'?'serrature':'dettaglio')");
 const audible="app.dataset.presente!=='false'&&!document.hidden&&app.dataset.scena!=='home'";
 sound=one(sound,audible,"app.dataset.torreInterno!=='aperto'&&"+audible);
 return {html,source,sound};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'.');
 if(!/stag|collaud/i.test(basename(pack)))throw Error('Torre: applicare solo in staging');
 const town=join(pack,'fulmine'), room=join(town,'torre');
 const path=(name)=>new URL('./'+name,import.meta.url);
 const artwork=process.env.FULMINE_TORRE_ARTE?resolve(process.env.FULMINE_TORRE_ARTE):null;
 const artPath=(name)=>artwork?join(artwork,name):path('arte/'+name);
 const portraits=(await Promise.all(guardians.map(n=>readFile(artPath(n)).then(()=>true).catch(e=>{if(e.code!=='ENOENT')throw e;return false;})))).filter(Boolean);
 if(portraits.length!==0&&portraits.length!==3)throw Error('Torre: restano ritratti mancanti');
 const output=integrate(...await Promise.all(files.map(name=>readFile(join(town,name),'utf8'))),portraits.length===3);
 await mkdir(room,{recursive:true});
 for(const name of [...art,...portraitsArt,...(portraits.length===3?guardians:[])])await copyFile(artPath(name),join(room,name));
 for(const name of ['scene.js','scene.css'])await copyFile(path(name),join(room,name));
 await Promise.all(files.map((name,i)=>writeFile(join(town,name),[output.html,output.source,output.sound][i])));
 console.log('Fulmine stage: Torre, 3 custodi con vignette e ottica funzionante; nessuna sfida o premio.');
}
