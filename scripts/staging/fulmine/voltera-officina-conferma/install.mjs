import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Conferma Prismi: aggancio non univoco: '+a.slice(0,100));return s.replace(a,b);};
const dialog=`
let volteraPrismDialog=null;
function confirmVolteraPrisms(amount,description){
 if(!Number.isSafeInteger(amount)||amount<=0||volteraPrismDialog)return Promise.resolve(false);
 const origin=document.activeElement,el=document.createElement('dialog');
 const text=document.createElement('p'),heading=document.createElement('h1'),menu=document.createElement('nav');
 el.id='voltera-prism-confirm';el.setAttribute('aria-labelledby','voltera-prism-title');el.setAttribute('aria-describedby','voltera-prism-quote');
 heading.id='voltera-prism-title';heading.textContent='Confermi la spesa in Prismi?';
 text.id='voltera-prism-quote';text.textContent=description+' '+amount+' '+(amount===1?'Prisma':'Prismi')+'.';
 menu.setAttribute('aria-label','Conferma spesa');
 return new Promise(resolve=>{
  let finished=false;
  const finish=value=>{
   if(finished)return;finished=true;volteraPrismDialog=null;
   if(el.open)el.close();el.remove();
   if(origin?.isConnected)origin.focus({preventScroll:true});
   resolve(value);
  };
  const cancel=make('Annulla',()=>finish(false)),approve=make('Conferma',()=>finish(true));
  cancel.autofocus=true;menu.append(cancel,approve);el.append(heading,text,menu);document.body.append(el);
  volteraPrismDialog=el;
  el.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();finish(false);});
  el.addEventListener('close',()=>finish(false),{once:true});
  el.addEventListener('click',e=>{if(e.target===el){const box=el.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)finish(false);}});
  try{el.showModal();cancel.focus({preventScroll:true});}catch{finish(false);}
 });
}
`;
export function office(s){
 if(!s.includes('Mancante: ')||!s.includes('const useVolteraOfficina='))throw Error('Eseguire dopo prismi.mjs e il motore Officina');
 const css='<style id="voltera-prism-style">#voltera-prism-confirm{box-sizing:border-box;width:min(31rem,calc(100vw - 32px));margin:auto;padding:20px;max-height:calc(100dvh - 26px);border:1px solid #d5ae6a;border-radius:12px;background:linear-gradient(160deg,#203131,#131f22 55%,#111819);color:#fff3d4;box-shadow:0 12px 42px #000b;font:600 16px/1.35 system-ui}#voltera-prism-confirm::backdrop{background:#050a0bc0}#voltera-prism-confirm h1{font:700 clamp(20px,5vw,25px)/1.14 Georgia;margin:0 0 10px;color:#ffe4ad}#voltera-prism-confirm p{margin:0 0 14px}#voltera-prism-confirm nav{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:12px}#voltera-prism-confirm button.jade-key{min-height:44px;padding:7px 14px;border:2px solid #dab573;border-radius:24px;color:#fff5d6;background:radial-gradient(ellipse at top,#338e7a,#065b54 54%,#06242b);font:700 14px Georgia;box-shadow:0 3px 0 #84582b,0 5px 6px #0008}#voltera-prism-confirm button:focus-visible{outline:2px solid #fff2d6;outline-offset:3px}</style>';
 s=one(s,'</head>',css+'</head>');
 s=one(s,'async function runVolteraEvolution(x){',dialog+'\nasync function runVolteraEvolution(x){\n if(volteraPrismDialog)return;');
 s=one(s,"  unlockAudio();\n  const result=await volteraService.start(k,s,b.volteraTicket,ticket=>{","  const quote=volteraService.quote(s.from,s.to), prismQuote=quote?.prisms??0;\n  if(!quote?.ok&&!b.volteraTicket){noteOfficeProblem(quote?.reason);return;}\n  if(prismQuote>0&&!await confirmVolteraPrisms(prismQuote,'Quota di risorse mancanti per avviare l’evoluzione:'))return;\n  if(!useVolteraOfficina()||D()!==d||active!==k||d[k]!==b||phase(b,clock())!=='docked')return;\n  unlockAudio();\n  const result=await volteraService.start(k,s,b.volteraTicket,ticket=>{");
 s=one(s,"b.volteraTicket=ticket;return officeSave();\n  });","b.volteraTicket=ticket;return officeSave();\n  },prismQuote);");
 s=one(s,"  const result=await volteraService.rush(k,s,b.evolution,b.volteraTicket,b.volteraRushCost,cost=>{b.volteraRushCost=cost;return officeSave();});","  const prismQuote=b.volteraRushCost||volteraService.rushCost(b.evolution.readyAt-clock());\n  if(!prismQuote||!await confirmVolteraPrisms(prismQuote,'Costo per completare subito l’evoluzione:'))return;\n  if(!useVolteraOfficina()||D()!==d||active!==k||d[k]!==b||phase(b,clock())!=='working'||b.volteraRushed)return;\n  const result=await volteraService.rush(k,s,b.evolution,b.volteraTicket,b.volteraRushCost,cost=>{b.volteraRushCost=cost;return officeSave();},prismQuote);");
 s=one(s," if(s==='busy')return;"," if(s==='busy')return;\n if(s==='quote_changed'){note('Il costo in Prismi è cambiato. Controlla il costo aggiornato e conferma di nuovo.');draw(true);return;}");
 s=one(s,"if(!inside||chooser.open||e.target instanceof HTMLSelectElement)return;","if(!inside||chooser.open||volteraPrismDialog||e.target instanceof HTMLSelectElement)return;");
 return s;
}
export function service(s){
 s=one(s,'start(side,s,ticket,persistTicket){','start(side,s,ticket,persistTicket,approvedPrisms){');
 s=one(s,"    let t=ticket;","    const q=pool.quote?.(plan.credits,plan.energy);\n    if(q?.ok&&((q.prisms??0)>0||(approvedPrisms??0)>0)&&(q.prisms??0)!==approvedPrisms)return error('quote_changed');\n    let t=ticket;");
 s=one(s,'rush(side,s,job,ticket,agreedCost,persistRushCost){','rush(side,s,job,ticket,agreedCost,persistRushCost,approvedPrisms){');
 s=one(s,'    if(cost){','    if(cost&&cost!==approvedPrisms)return error(\'quote_changed\');\n    if(cost){');
 return s;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=resolve(process.argv[2]||'.');
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||!/stag|collaud/i.test(basename(root)))throw Error('Solo collaudo');
 const files=['index.html','voltera-evoluzione.js'].map(x=>join(root,'collaudo/officine',x));
 const input=await Promise.all(files.map(p=>readFile(p,'utf8')));
 const output=[office(input[0]),service(input[1])];
 await Promise.all(files.map((p,i)=>writeFile(p,output[i])));
}
