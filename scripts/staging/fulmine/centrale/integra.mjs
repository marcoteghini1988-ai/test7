import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const room='fulmine';
const stageSignature='data-stage="eclissi-officine"';
const files=['index.html','prova.js','suono.js'];
const art=['scariche-centrali.webp','scariche-laterali.webp','crediti.webp','risorsa.webp','modulo-crediti.webp','modulo-risorsa.webp','crediti-reattore.webp','crediti-isolatori.webp','crediti-lampade.webp','crediti-contatti.webp','crediti-pavimento.webp','crediti-cavi.webp','crediti-condotto-0.webp','crediti-condotto-1.webp','crediti-condotto-2.webp','crediti-condotto-3.webp','crediti-carica.webp','risorsa-reattore.webp','risorsa-isolatori.webp','risorsa-lampade.webp','risorsa-contatti.webp','risorsa-pavimento.webp','risorsa-cavi.webp','risorsa-condotto-0.webp','risorsa-condotto-1.webp','risorsa-condotto-2.webp','risorsa-condotto-3.webp','risorsa-carica.webp','ronzio.ogg','incastro.ogg','scarica.ogg'];
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Missing or duplicated Centrale hook: '+a.slice(0,100));return s.replace(a,b);};
export function integrate(html,source,sound){
 if(!html.includes(stageSignature))throw Error('Centrale: expected staged native Fulmine');
 html=one(one(html,'</head>','<link rel="stylesheet" href="./centrale/scene.css"></head>'),'</body>','<script defer src="./centrale/scene.js"></script></body>');
 source=one(source,"scalaCentrale.hidden=scene!=='citta'||sel!=='centrale';","scalaCentrale.hidden=true; // Deposits have independent progression inside the staged Centrale.");
 source=one(source,"if(sel==='centrale'&&done)cat='PRODUZIONE · LIVELLO '+risorse.level+'/'+CampagnaEconomia.maxLevel;","if(sel==='centrale'&&done)cat='RICOSTRUITA';");
 source=one(source,"if(sel==='torre'||(sel==='arena'&&!locked)||(!central&&done&&!locked)","if(central||sel==='torre'||(sel==='arena'&&!locked)||(!central&&done&&!locked)");
 source=one(source,"fire:()=>sel==='shop'?entraMercato()","fire:()=>sel==='centrale'?window.FulmineCentrale.open({onClose:()=>{scegli('centrale');jade.focus();}}):sel==='shop'?entraMercato()");
 const legacy="  if(central&&done){\n   const run=action=>{const result=action();render();jade.notice(result.ok?words.complete:words.low);jade.focus();};\n   // Consumption remains an explicit action in the plant details, never an entrance.\n   azione(words.consume,()=>run(()=>eco.consume(5)));\n   if(risorse.nextUpgrade!==null)buttons.push({kind:'upgrade',cost:risorse.nextUpgrade,fire:()=>run(()=>eco.upgrade())});\n  }\n";
 source=one(source,legacy,'');
 source=one(source,"entryNote:central?Jade.words(CityJade.lang).noInterior:locked","entryNote:locked");
 source=one(source,"level:central?risorse.level:null","level:null");
 source=one(source,"central&&done?words.test:''","''");
 const present="app.dataset.presente!=='false'&&!document.hidden&&app.dataset.scena!=='home'";
 sound=one(sound,present,"app.dataset.centraleInterno!=='aperto'&&"+present);
 return {html,source,sound};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(pack)))throw Error('Centrale: staging only');
 const here=join(pack,room), scene=join(here,'centrale');
 const originals=await Promise.all(files.map(p=>readFile(join(here,p),'utf8')));
 const next=integrate(...originals);
 await mkdir(scene,{recursive:true});
 for(const name of ['scene.js','scene.css',...art])
  await copyFile(new URL('./'+name,import.meta.url),join(scene,name));
 await Promise.all(files.map((p,i)=>writeFile(join(here,p),[next.html,next.source,next.sound][i])));
 console.log('Fulmine stage: two independent power-plant deposits, three visual upgrades each; economy unchanged.');
}
