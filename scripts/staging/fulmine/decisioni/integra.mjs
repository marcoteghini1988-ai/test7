import {readFile,mkdir,copyFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const fileNames=['index.html','prova.js','suono.js'];
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Stanza delle decisioni: aggancio mancante o duplicato '+from.slice(0,100));
 return source.replace(from,to);
};
const enter="buttons.push({kind:'enter',fire:()=>";
export function integrate(html,source,sound){
 if(!html.includes('data-stage="eclissi-officine"'))throw Error('Solo nel gioco di collaudo Fulmine');
 html=one(one(html,'</head>','<link rel="stylesheet" href="./decisioni/scene.css"></head>'),'</body>',
  '<script defer src="./decisioni/scene.js"></script></body>');
 source=one(source,"recupero:{nome:'Edificio da recuperare',","recupero:{nome:'Stanza delle decisioni',");
 source=one(source,'Il contenuto si scopre dopo il restauro. È ancora da definire.','L’interno è visitabile dopo il restauro.');
 source=one(source,'La facciata è ricostruita, ma il portone resta sigillato. Il contenuto non è ancora deciso.','L’ingresso è agibile.');
 source=one(source,enter,enter+"sel==='recupero'?window.FulmineDecisioni.open({onClose:()=>{scegli('recupero');jade.focus();},onError:()=>jade.notice('La stanza non si è caricata. Riprova.')}):");
 const audible="app.dataset.presente!=='false'&&!document.hidden&&app.dataset.scena!=='home'";
 sound=one(sound,audible,"app.dataset.decisioniInterno!=='aperto'&&"+audible);
 return {html,source,sound};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(pack)))throw Error('Solo staging');
 const town=join(pack,'fulmine'), room=join(town,'decisioni');
 const next=integrate(...await Promise.all(fileNames.map(name=>readFile(join(town,name),'utf8'))));
 await mkdir(room,{recursive:true});
 for(const name of ['scene.js','scene.css','arte/stanza.webp'])
  await copyFile(new URL('./'+name,import.meta.url),join(room,name.split('/').pop()));
 await Promise.all(fileNames.map((name,i)=>writeFile(join(town,name),[next.html,next.source,next.sound][i])));
 console.log('Fulmine stage: interno della Stanza delle decisioni, senza prove, premi o botola attiva.');
}
