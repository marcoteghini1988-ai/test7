import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const here=fileURLToPath(new URL('.',import.meta.url));
const build=resolve(process.argv[2]||'dist-staging');
const camp=join(build,'campagna');
const out=join(camp,'anello-cripta');
const loc=(...parts)=>join(build,...parts);
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Frammenti: punto di innesto non univoco: '+from);
 return source.replace(from,()=>to);
};
const specchi=loc('campagna','specchi','casa.js');
const torre=loc('fulmine','torre','scene.js');
const lib=await readFile(join(here,'registro.js'),'utf8');
// Inline the shared runtime into both independently mounted rooms. Each uses the
// existing staging Storage namespace, so neither needs a parent-frame mutation.
let s=await readFile(specchi,'utf8');
s=one(s," const object=aImg(src('sigillo.webp'),'specchi-indizio');object.hidden=true;"," const object=aImg(new URL('../anello-cripta/luce.webp',art).href,'specchi-indizio');object.alt='Frammento di Luce';object.hidden=true;");
s=one(s," d.append(scenic,heading,exit,out,card);document.body.append(d);",` const prizes=node('section','specchi-premio');prizes.hidden=true;prizes.setAttribute('aria-label','Reperti dello specchio');
 const claim=button('specchi-key','Raccogli il frammento di Luce e l’indizio','Raccogli');
 const receipt=node('p','specchi-ricevuta');receipt.setAttribute('role','status');
 claim.onclick=()=>{
  if(done||turning||!state.reward)return;
  window.EclissiAnelloCripta.collect('luce');render();
 };
 prizes.append(node('h3','','Frammento di Luce'),node('p','','Indizio sull’anello'),claim,receipt);
 d.append(scenic,heading,exit,out,card,prizes);document.body.append(d);`);
s=one(s,"  out.hidden=!!person||turning;\n  out.textContent=state.reward?'Lo specchio ti ha lasciato un indizio.':note||(state.cleared?'Ruota di nuovo lo specchio.':'Tocca lo specchio.');",`  prizes.hidden=turning||!state.reward;
  const collected=window.EclissiAnelloCripta.read().fragments.luce;
  claim.hidden=collected;receipt.textContent=collected?'Frammento e indizio raccolti.':'';
  out.hidden=!!person||turning||state.reward;
  out.textContent=note||(state.cleared?'Ruota di nuovo lo specchio.':'Tocca lo specchio.');`);
let t=await readFile(torre,'utf8');
t=one(t," // Physical rooftop chest, deliberately closed with no inventory or payout."," // Physical rooftop chest: a separate story collectible (not a lock-house key).");
t=one(t,"const chest=button('tf-baule-vetta','Esamina il forziere dei protettori');","const chest=button('tf-baule-vetta','Apri il forziere dei protettori');");
t=one(t," const chestPreview=art('baule-vetta','fa-speech-portrait tf-baule-anteprima');",` const chestPreview=create('img','fa-speech-portrait tf-baule-anteprima tf-frammento');
 chestPreview.src=new URL('../../campagna/anello-cripta/fulmine.webp',base).href;
 chestPreview.alt='Frammento di Fulmine';`);
t=one(t,` details.append(create('h3','','Forziere dei protettori'),
  create('p','fa-quote','Il forziere è custodito dagli addetti della torre. Il sigillo è ancora intatto.'),endInspect);`,` const fragmentReceipt=create('p','fa-quote tf-frammento-ricevuta');
 fragmentReceipt.setAttribute('role','status');
 details.append(create('h3','','Frammento di Fulmine'),
  create('p','fa-quote','Indizio sull’anello'),fragmentReceipt,endInspect);`);
t=one(t,"  setSpeech(false);inspect.hidden=false;listen.hidden=true;chest.setAttribute('aria-expanded','true');",`  setSpeech(false);inspect.hidden=false;listen.hidden=true;chest.setAttribute('aria-expanded','true');
  const loot=window.EclissiAnelloCripta?.collect('fulmine');
  fragmentReceipt.textContent=loot?.first?'Hai raccolto il frammento e l’indizio.':'Frammento e indizio già raccolti.';`);
await mkdir(out,{recursive:true});
for(const id of ['luce','fulmine'])await copyFile(join(here,id+'.webp'),join(out,id+'.webp'));
await Promise.all([writeFile(specchi,lib+'\n'+s),writeFile(torre,lib+'\n'+t)]);
async function append(file,css){
 await writeFile(file,(await readFile(file,'utf8'))+css);
}
await append(loc('campagna','specchi','casa.css'),`
.luce-specchi-2040 .specchi-indizio{height:12%;width:17%;filter:drop-shadow(0 3px 6px #52422e9c) drop-shadow(0 0 12px #fff1b171)}
.luce-specchi-2040 .specchi-premio{z-index:5;position:absolute;left:50%;bottom:max(15px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(calc(100% - 24px),390px);box-sizing:border-box;padding:12px 14px;color:#fff4db;border:1px solid #bd9f66;border-radius:12px;background:#172a38;box-shadow:0 8px 26px #000a}
.luce-specchi-2040 .specchi-premio h3{margin:0;color:#ffe1a3;font-size:clamp(1rem,3.8vw,1.3rem)}
.luce-specchi-2040 .specchi-premio p{margin:5px 0;color:#fff4db;font-size:.95rem}
.luce-specchi-2040 .specchi-premio .specchi-ricevuta:empty{display:none}
`);
await append(loc('fulmine','torre','scene.css'),`
.tf-room .tf-baule-vignetta{position:absolute;z-index:9;left:50%;bottom:max(15px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(calc(100% - 24px),520px);box-sizing:border-box;display:grid;grid-template-columns:clamp(74px,25%,112px) 1fr;overflow:hidden;border:1px solid #bd9f66;border-radius:12px;background:#172a38;color:#fff4db;box-shadow:0 8px 26px #000a}
.tf-room .tf-baule-vignetta[hidden]{display:none}
.tf-room .tf-baule-vignetta .tf-frammento{display:block;width:100%;height:auto;max-height:122px;aspect-ratio:1/1;align-self:center;object-fit:contain;object-position:center;background:radial-gradient(ellipse,#16394e 0%,#11232f 72%);padding:8px;box-sizing:border-box;filter:drop-shadow(0 0 7px #3da2ec6e)}
.tf-room .tf-frammento-ricevuta{color:#d8edff}
`);
