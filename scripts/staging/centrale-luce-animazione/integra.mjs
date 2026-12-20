import {readFile,copyFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(resolve(process.argv[2]||'.'))!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const pack=resolve(process.argv[2]),folder=join(pack,'campagna','centrali','luce');
const jsPath=join(folder,'luce.js'),cssPath=join(folder,'luce.css');
const source=file=>new URL('./'+file,import.meta.url);
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Centrale Luce animazione: '+a.slice(0,100));return s.replace(a,()=>b);};
let js=await readFile(jsPath,'utf8');
const layers=/  for\(const part of \['sorgente','condotti','raccolta'\]\)\{\n\s*const optics=el\('img','luce-optics luce-'\+part\);\n\s*optics\.src=new URL\(id\+'-luce\.webp',here\);optics\.alt='';optics\.draggable=false;\n\s*(\w+)\.append\(optics\);\n\s*\}/;
const match=js.match(layers);if(!match)throw Error('Layer Luce non trovato: applicare dopo il plugin Tre Lampade e inquadratura.');
js=one(js,match[0],`  const optics=el('img','luce-optics luce-flusso');
  optics.src=new URL(id+'-luce.webp',here);optics.alt='';optics.draggable=false;
  const stream=el('img','luce-optics luce-flusso-moto');
  stream.src=new URL('flusso-'+id+'.webp',here);stream.alt='';stream.draggable=false;
  ${match[1]}.append(optics,stream);`);
js=one(js,'let i=0,tick,gesture,lastState;',`let i=0,tick,gesture,lastState;
 const seenKey='eclissi-stage-luce-art-levels-v1';
 let seen={};try{seen=JSON.parse(localStorage.getItem(seenKey)||'{}')||{};}catch{}
 let finishTimer=0;
 function touchLevel(id,level,shown){
  const before=seen[id];if(!shown||!Number.isInteger(level)||level<1)return;
  if(before!==level){
   seen[id]=level;try{localStorage.setItem(seenKey,JSON.stringify(seen));}catch{}
  }
  if(!Number.isInteger(before)||before>=level)return;
  clearTimeout(finishTimer);dialog.dataset.luceCompletato=id;
  finishTimer=setTimeout(()=>{delete dialog.dataset.luceCompletato;},2300);
 }`);
const observe='  if(lastState&&lastState.id===id&&lastState.level>=1&&lastState.level<d.level){';
if(js.includes(observe))js=one(js,observe,'  touchLevel(id,d.level,true);\n'+observe);
else {
 const mark=js.match(/\n([ \t]*)dialog\.dataset\.phase\s*=\s*phase;[^\n]*\n/)?.[0]
   ||js.match(/\n[ \t]*dialog\.dataset\.chamber=id;dialog\.dataset\.phase=phase;[^\n]*\n/)?.[0];
 if(!mark)throw Error('Fase del deposito Luce non trovata.');
 js=one(js,mark,mark+'  touchLevel(id,d.level,true);\n');
}
js=one(js,'clearInterval(tick);','clearInterval(tick);clearTimeout(finishTimer);');
const css=await readFile(cssPath,'utf8');
await Promise.all([
 writeFile(jsPath,js),writeFile(cssPath,css+'\n'+await readFile(source('flusso.css'),'utf8')),
 ...['flusso-crediti.webp','flusso-energia.webp'].map(file=>copyFile(source(file),join(folder,file))),
]);
