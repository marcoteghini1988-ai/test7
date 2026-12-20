import {readFile,writeFile,access} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo build di collaudo.');
const mode=process.argv[2], root=resolve(process.argv[3]||'.');
const css=await readFile(new URL('./ritorno-home.css',import.meta.url),'utf8');
const read=p=>readFile(join(root,p),'utf8'), write=(p,s)=>writeFile(join(root,p),s);
const one=(body,from,to)=>{if(body.split(from).length!==2)throw Error('Ritorno Home: '+from.slice(0,100));return body.replace(from,to);};
const iconPath='M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4';
if(mode==='source'){
 const  dir='src/overhaul/';
 let home=await read(dir+'ApprovedVillageHome.jsx');
 const icon=home.match(/<svg width="29" height="29"[^]*?<\/svg>/)?.[0];
 if(!icon?.includes(iconPath))throw Error('Disegno di ritorno ufficiale non trovato');
 const imp="import {HomeReturnIcon} from './HomeReturnIcon.jsx';\n";
 let library=await read(dir+'LibraryRoom.jsx'), crypt=await read(dir+'CryptLab.jsx'), market=await read(dir+'TerritoryMarketScreen.jsx');
 home=imp+one(home,'onClick={exitWorkshop} aria-label={words.returnVillage}','className="eclissi-room-return" onClick={exitWorkshop} aria-label={words.returnVillage}');
 home=one(home,'<><b>{heading}</b><button onClick={close} aria-label={arenaPanel?words.returnVillage:"Torna al villaggio"}>{arenaPanel?words.close:"Chiudi"}</button></>',`<><button type="button" className="eclissi-room-return" onClick={close} aria-label={words.returnVillage} title={words.returnVillage}><HomeReturnIcon/></button><b>{heading}</b></>`);
 // Biblioteca's own exit remains the sole visible exit. History steps for leaf/image stay unchanged.
 library=imp+one(library,'function LibraryReturn({kind,label}){\n const doorway=kind===\'door\';',`function LibraryReturn({kind,label}){
 const doorway=kind==='door';
 if(doorway)return <button type="button" className="library-return return-door eclissi-room-return eclissi-room-return-corner" aria-label={label} title={label} onClick={()=>history.back()}><HomeReturnIcon/></button>;`);
 crypt=imp+one(crypt,'<header><TrialButton aria-label={words.returnVillage} directTouch={noScene} onClick={()=>{zoom(false);close()}}>‹ {words.returnVillage}</TrialButton></header>',`<header><TrialButton className="eclissi-room-return eclissi-room-return-corner" aria-label={words.returnVillage} title={words.returnVillage} directTouch={noScene} onClick={()=>{zoom(false);close()}}><HomeReturnIcon/></TrialButton></header>`);
 market=imp+one(market,'className="territory-market-back" onClick={close} aria-label="Torna in città">‹</button>','className="territory-market-back eclissi-room-return" onClick={close} aria-label="Torna in città" title="Torna in città"><HomeReturnIcon/></button>');
 await Promise.all([write(dir+'ApprovedVillageHome.jsx',home),write(dir+'LibraryRoom.jsx',library),write(dir+'CryptLab.jsx',crypt),write(dir+'TerritoryMarketScreen.jsx',market),write(dir+'ritorno-home.css',css), write(dir+'HomeReturnIcon.jsx',`import React from 'react';\nimport './ritorno-home.css';\nexport const HomeReturnIcon=()=> (${icon});\n`)]);
}else if(mode==='stage'){
 const city='fulmine/comandi-home', old=await read(city+'.js');
 const cls='eclissi-room-return';
 const icon=`<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPath}"/></svg>`;
 const selector='#apri-home,.f1-room .f1-return,.fc-room .fc-return,.tf-room .tf-exit,.fa-room .fa-exit,.fd-room .fd-exit';
 const js=`\n(()=>{const selector=${JSON.stringify(selector)}, icon=${JSON.stringify(icon)};
 const style=el=>{if(el.classList.contains('${cls}'))return;
 el.classList.add('${cls}'); if(!el.getAttribute('aria-label'))el.setAttribute('aria-label','Torna alla città');
 if(!el.title)el.title=el.getAttribute('aria-label'); el.innerHTML=icon;};
 const visit=root=>{if(root.matches?.(selector))style(root);root.querySelectorAll?.(selector).forEach(style);};
 visit(document); new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)visit(n);}).observe(document.body,{childList:true,subtree:true});
 })();\n`;
 const office='collaudo/officine/index.html';
 let off;
 try{await access(join(root,office));off=await read(office);}catch(e){if(e.code!=='ENOENT')throw e;}
 const writes=[write(city+'.css',(await read(city+'.css'))+'\n'+css),write(city+'.js',old+js)];
 if(off){
  const needle=/<button\b[^>]*\bid="exit"[^>]*>/;
  if(!needle.test(off))throw Error('Manca uscita nativa Officina');
  off=off.replace(needle,m=>m.includes('class="')?m.replace('class="','class="'+cls+' '):m.replace('<button','<button class="'+cls+'"'));
  off=one(off,'</head>','<style>'+css+'</style></head>');
  writes.push(write(office,off));
 }
 await Promise.all(writes);
 console.log('Grafica sincronizzata: accesso Voltèra, cinque interni nel canvas e'+(off?' Officina incorporata.':' Officina non presente in questo pacchetto.'));
}else throw Error('Utilizzo: integra.mjs source <checkout> | stage <dist>');
