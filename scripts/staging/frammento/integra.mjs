import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const room='fulmine';
const jsEnter="sel==='hangar'?entraOfficina():entra(['torre','serrature'].includes(sel)?sel:'dettaglio')";
const newEnter="sel==='hangar'?entraOfficina():sel==='serrature'?window.FulmineFrammento.open({onClose:()=>{scegli('serrature');jade.focus();}}):entra(sel==='torre'?'torre':'dettaglio')";
const present="app.dataset.presente!=='false'&&!document.hidden&&app.dataset.scena!=='home'";
const muted="app.dataset.salaFrammento!=='aperta'&&"+present;
const signature='data-stage="eclissi-officine"';
const names=['sala','sala-sinistra','sala-destra','pacchetto','pozzo','frammento','alloggio','pedana','baule-chiuso','baule-aperto','scarica','bagliore'];
const clips=['incastro','scarica','pavimento','pedana','baule'];
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Missing or duplicated chamber hook: '+a.slice(0,90));return s.replace(a,b);};
export function integrate(html,source,sound){
 if(!html.includes(signature))throw Error('Can only add the chamber to staged native Fulmine');
 return {
  html:one(one(html,'</head>','<link rel="stylesheet" href="./frammento/scene.css"></head>'),'</body>','<script defer src="./frammento/scene.js"></script></body>'),
  source:one(source,jsEnter,newEnter),
  sound:one(sound,present,muted),
 };
}
// Applied only to dist-staging after the normal city staging patches. Never
// advance the market receipt revision: an old receipt must not be replayed.
export function patchStageEconomy(source){
 if(!source.includes('root.__eclissiStageStorage!==true'))throw Error('Missing isolated Centrale ledger');
 source=one(source,'  function marketView(s){','  const earned=s=>Number.isSafeInteger(s.stageTreasureCredits)&&s.stageTreasureCredits>=0?s.stageTreasureCredits:0;\n  function marketView(s){');
 source=one(source,'return {credits:STAGE_FUNDS,capacity:rates.creditCapacity,rate:rates.creditsPerMinute,revision:s.revision,receipt:copy(s.receipt??null),unlimited:true};',
    'return {credits:STAGE_FUNDS+earned(s),earnedCredits:earned(s),capacity:rates.creditCapacity,rate:rates.creditsPerMinute,revision:s.revision,receipt:copy(s.receipt??null),unlimited:true};');
 source=one(source,'const next={...s,revision:s.revision+1,receipt:saved};',
   'const next={...s,stageTreasureCredits:Math.max(0,earned(s)-cost),revision:s.revision+1,receipt:saved};');
 return one(source,"   snapshot(){return marketView(read());},", `   snapshot(){return marketView(read());},
   creditStageTreasure(id,amount){
    if(label!=='Fulmine'||id!=='stage-fulmine-tre-sale:sinistra:v1'||amount!==100)return null;
    const s=read(), claim=s.stageTreasureCreditClaim;
    if(claim===id)return {ok:true,already:true,earned:earned(s)};
    const stack=earned(s)+amount;
    if(!Number.isSafeInteger(stack)||!write({...s,stageTreasureCredits:stack,stageTreasureCreditClaim:id}))return null;
    return {ok:true,earned:stack};
   },`);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(pack)))throw Error('Only staging may be patched');
 const here=join(pack,room), scene=join(here,'frammento');
 const files=['index.html','prova.js','suono.js'];
 const [html,source,sound]=await Promise.all(files.map(p=>readFile(join(here,p),'utf8')));
 const next=integrate(html,source,sound);
 await mkdir(scene,{recursive:true});
 for(const name of ['scene.js','scene.css',...names.map(n=>n+'.webp'),...clips.map(n=>n+'.ogg')])
  await copyFile(new URL('./'+name,import.meta.url),join(scene,name));
 await Promise.all(files.map((p,i)=>writeFile(join(here,p),[next.html,next.source,next.sound][i])));
 const economy=join(pack,'campagna/economia.js');await writeFile(economy,patchStageEconomy(await readFile(economy,'utf8')));
 console.log('Fulmine stage: all three rooms, guarded real preview receipts, unchanged production.');
}
