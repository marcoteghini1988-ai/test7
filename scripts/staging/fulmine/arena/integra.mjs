import {readFile,mkdir,copyFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const fileNames=['index.html','prova.js','suono.js'];
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Arena di Fulmine: aggancio mancante o duplicato '+from.slice(0,100));
 return source.replace(from,to);
};
const cityEntry="buttons.push({kind:'enter',fire:()=>";
const opening=`function entraArenaFulmine(){
 const progress=()=>({
  crossCity:ponte?.active===true,
  tryout:window.__eclissiStageStorage===true,
  won:stato.wins.size,
  bossDefeated:stato.boss===true,
  bossAvailable:R.arenaAperta(stato)&&ponte?.available('boss')===true,
  tryBoss:ponte?.available('boss')===true,
  available:[9,3,1].filter(id=>ponte?.available(id)===true)
 });
 return window.FulmineArena.open({progress,challenge:id=>ponte?.challenge(id),trial:id=>parent.postMessage({type:'campagna2040:prova-arena-fulmine',opponent:id},location.origin),onClose:()=>{scegli('arena');jade.focus();}});
}
`;
export function integrate(html,source,sound){
 if(!html.includes('data-stage="eclissi-officine"'))throw Error('Solo nel gioco di collaudo Fulmine');
 html=one(one(html,'</head>','<link rel="stylesheet" href="./arena/scene.css"></head>'),'</body>',
  '<script defer src="./arena/scene.js"></script></body>');
 source=one(source,'function entraMercato(){',opening+'function entraMercato(){');
 source=one(source,"(sel==='arena'&&!locked)","(sel==='arena'&&(!locked||window.__eclissiStageStorage===true))");
 source=one(source,cityEntry,cityEntry+"sel==='arena'?entraArenaFulmine():");
 const current='  stato.boss=snapshot.bossDefeated;';
 source=one(source,current,current+"\n  app.dispatchEvent(new Event('fulmine:arena-progress'));");
 // An independent scene must not restart the town layer under the battle.
 const audible="app.dataset.presente!=='false'&&!document.hidden&&app.dataset.scena!=='home'";
 sound=one(sound,audible,"app.dataset.arenaInterno!=='aperto'&&"+audible);
 return {html,source,sound};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(pack)))throw Error('Solo staging');
 const town=join(pack,'fulmine'), room=join(town,'arena');
 const next=integrate(...await Promise.all(fileNames.map(name=>readFile(join(town,name),'utf8'))));
 await mkdir(room,{recursive:true});
 for(const name of ['scene.js','scene.css'])await copyFile(new URL('./'+name,import.meta.url),join(room,name));
 await Promise.all(fileNames.map((name,i)=>writeFile(join(town,name),[next.html,next.source,next.sound][i])));
 console.log('Fulmine stage: Arena di Voltillery con ingresso, briefing canonico, 9 vittorie per il boss e tre rivincite esistenti dopo la prima vittoria. Nessuna nuova ricompensa.');
}
