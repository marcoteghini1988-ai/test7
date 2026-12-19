import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {join,resolve,basename} from 'node:path';
import {pathToFileURL} from 'node:url';

const ranks=['Comune','Rara','Epica','Leggendaria'];
const keyRanks=['common','rare','epic','legendary'];
const cityDefaults={
 fulmine:['N00','support-model-n00'],fuoco:['C01','support-model-c01'],acqua:['C02','support-model-c02'],
 ombra:['C03','support-model-c03'],metallo:['R01','support-model-r01'],ghiaccio:['E01','support-model-e01'],
 vento:['E02','support-model-c04'],luce:['L01','support-model-l01'],terra:['L03','support-model-l03'],
 gravita:['L-GRAVITY','support-model-l02']
};
const folders={
 mother:{N00:'voltillery',C01:'lince-solare',C02:'vespa-di-vetro',C03:'corvo-a-impulsi',R01:'falco-binario',R02:'manta-ionica',R04:'squalo-del-vuoto',E01:'nefelarca',E02:'vortiluce',L01:'eclisse-reale',L03:'titano-ossidiana',L04:'arca-astrale'},
 support:{'support-model-n00':'risanestro','support-model-c01':'eliovetro','support-model-c02':'prisma-silente','support-model-c03':'cartasonda','support-model-c04':'terrainbreaker-scythe','support-model-r01':'binaria','support-model-r02':'ion-relay','support-model-e01':'nebula-shield','support-model-e03':'energy-phoenix','support-model-l01':'sacrificial-eclipse','support-model-l02':'gravity-thorn','support-model-l03':'storm-titan','support-model-l04':'capacitor-ark'}
};
const exact=(s,old,next)=>{
 const i=s.indexOf(old);
 if(i<0||s.indexOf(old,i+old.length)>=0)throw Error('Missing/duplicate workshop marker: '+old);
 return s.slice(0,i)+next+s.slice(i+old.length);
};
export async function collectNative(repo){
 const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
 const revision=git('rev-parse','HEAD');
 const files=new Set(git('ls-tree','-r','--name-only','HEAD','public/assets/mother-machines','public/assets/support-machines').split('\n'));
 const native=await import(pathToFileURL(join(repo,'src/overhaul/progressionBalance.js')).href);
 const art={mother:{},support:{}};
 for(const side of ['mother','support'])for(const [id,folder] of Object.entries(folders[side])){
  art[side][id]={};
  for(let i=0;i<ranks.length;i++){
   const relative=side+'-machines/'+folder+'/'+keyRanks[i]+'-front.'+(side==='mother'?'png':'webp');
   if(files.has('public/assets/'+relative))art[side][id][ranks[i]]='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+revision+'/public/assets/'+relative;
  }
 }
 return {art,native};
}

function evolutionOptions(side){
 if(window.__eclissiStageStorage!==true)return [];
 const mother=side==='mother', field=mother?'shipId':'supportId', storageKey=mother?'eclissi_ship_collection':'eclissi_support_collection_v1';
 let rows=[];try{const state=JSON.parse(localStorage.getItem(storageKey));rows=state?.[mother?'cards':'owned'];}catch{}
 if(!Array.isArray(rows))return [];
 const options=[];
 for(const card of workshopChoices(side)){
  const model=card.modelKey==='original'?evolutionDefault[id]?.[mother?0:1]:card.modelKey;
  const fronts=evolutionArt[side]?.[model];
  if(!fronts)continue;
  for(const [from,to] of Object.entries(MACHINE_EVOLUTION_NEXT)){
   const owned=rows.find(x=>x?.[field]===model&&x.rarita===from&&!x.evolution);
   if(!owned||!fronts[from]||!fronts[to])continue;
   const originalNative=Object.keys(fronts)[0];
   options.push({...card,testChoice:card.modelKey+'|'+from,instanceId:owned.instanceId,model,from,to,fromArt:card.modelKey==='original'&&originalNative===from?card.art:fronts[from],toArt:fronts[to],officialAlternate:card.officialAlternate||from!==originalNative,price:approvedCosts[side][to],nativeMinutes:APPROVED_MACHINE_EVOLUTION_MINUTES[to],ms:({Rara:12000,Epica:16000,Leggendaria:20000})[to]});
  }
 }
 return options;
}
function evolutionSelected(side){
 const b=D()[side], choices=evolutionOptions(side);
 if(b.stage!=='empty'&&b.selection)return b.selection;
 return choices.find(c=>c.testChoice===D().models?.[side])||choices[0]||null;
}
function workshopEvolutionReveal(side,job){
 const e=job?.evolution, s=job?.selection;
 if(!e||!s||job.revealSeen||job.side!==side||phase(job,clock())!=='ready'||MACHINE_EVOLUTION_NEXT[e.from]!==e.to)return null;
 return {fromArt:s.fromArt,toArt:s.toArt,fromLabel:e.from,toLabel:e.to};
}
function rarityMachine(side){
 const current=C().machines[side], b=D()[side], s=evolutionSelected(side);
 if(!s)return current;
 const done=phase(b,clock())==='ready'&&b.revealSeen===true;
 return {...s,art:done?s.toArt:s.fromArt,name:s.name+' · '+(done?s.to:s.from),officialAlternate:done||s.officialAlternate};
}
function selectWorkshopEvolution(side){
 const opts=evolutionOptions(side);if(!opts.length)return null;
 const select=document.createElement('select');
 select.dataset.machineChoice=side;
 select.setAttribute('aria-label',side==='mother'?'Scegli una Madre e la rarità di partenza':'Scegli un Supporto e la rarità di partenza');
 for(const row of opts){
  const o=document.createElement('option');o.value=row.testChoice;o.textContent=row.name+' · '+row.from+' → '+row.to;select.append(o);
 }
 select.value=evolutionSelected(side)?.testChoice||'';
 select.onchange=()=>{
  if(D()[side].stage!=='empty'||!evolutionOptions(side).some(o=>o.testChoice===select.value))return;
  D().models={...D().models,[side]:select.value};save();draw(true);
  $('controls').querySelector?.('select')?.focus({preventScroll:true});
 };
 return select;
}
function evolutionJobs(k){
 const s=evolutionSelected(k);
 return [{label:'Evoluzione di rarità'+(s?' · '+s.from+' → '+s.to:''),price:s?.price??0,ms:s?.ms??12000}];
}
function evolutionAction(x){
 const k=active,t=clock(),d=D(),b=d[k],p=phase(b,t),s=evolutionSelected(k);
 if(x==='deposit'&&p==='empty'&&s){
  d[k]={...blank(),stage:'docked',model:s.modelKey,selection:s};note('Macchina sulla pedana.');
 }else if(x==='start'&&p==='docked'&&s){
  const live=evolutionOptions(k).find(o=>o.testChoice===s.testChoice&&o.instanceId===s.instanceId);
  if(!live){note('La copia di partenza non è più disponibile. Ritira la macchina e scegline un’altra.');return;}
  const official=startApprovedMachineEvolution(s.from,s.to,t);if(!official)return;
  d[k]={...b,stage:'working',job:0,side:k,due:t+s.ms,revealSeen:false,
   evolution:{model:s.model,from:s.from,to:s.to,startedAt:t,readyAt:t+s.ms,nativeReadyAt:official.readyAt}};
  unlockAudio();note('Evoluzione avviata.');
 }else if((x==='collect'&&p==='ready'&&b.revealSeen===true)||(x==='remove'&&p==='docked')){
  d[k]=blank();expanded=false;note(x==='collect'?'Evoluzione provata. La collezione di collaudo non è stata modificata.':'Macchina ritirata.');
 }else return;
 save();draw(true);
}

export async function integrate(html,sourceRepo){
 if(!html.includes('∞ crediti di collaudo')||!html.includes('const workshopAlternates='))throw Error('Requires stage-only shell with native machine selectors');
 const {art,native}=await collectNative(sourceRepo);
 const constants=[
  'const evolutionDefault='+JSON.stringify(cityDefaults)+';',
  'const evolutionArt='+JSON.stringify(art)+';',
  'const approvedCosts='+JSON.stringify(native.APPROVED_MINERAL_CONVERSION_COSTS)+';',
  'const APPROVED_MACHINE_EVOLUTION_MINUTES='+JSON.stringify(native.APPROVED_MACHINE_EVOLUTION_MINUTES)+';',
  'const MACHINE_EVOLUTION_NEXT={Comune:"Rara",Rara:"Epica",Epica:"Leggendaria"};'
 ].join('\n');
 const setup=[native.startApprovedMachineEvolution,evolutionOptions,evolutionSelected,workshopEvolutionReveal,rarityMachine,selectWorkshopEvolution,evolutionJobs,evolutionAction].map(fn=>fn.toString()).join('\n');
 html=exact(html,"eclissi.staging.officine-github.collaudo.v1","eclissi.staging.officine-evoluzione.v1");
 const jobs=html.match(/function jobs\(k\)\{[^\n]+?\}\n/);if(!jobs)throw Error('Original timer helper not found');
 html=exact(html,jobs[0],constants+'\n'+setup+'\nfunction jobs(k){return evolutionJobs(k);}\n');
 html=exact(html,"function machine(side){\n","function machine(side){return rarityMachine(side);}\nfunction previousWorkshopMachine(side){\n");
 const start=html.indexOf('function action(x){'),end=html.indexOf('function make(label,fn){',start);
 if(start<0||end<0)throw Error('Original workshop transaction adapter not found');
 html=html.slice(0,start)+'function action(x){return evolutionAction(x);}\n'+html.slice(end);
 html=exact(html,"'∞ crediti di collaudo'","'∞ minerale · collaudo'");
 html=exact(html,"description.textContent='Scegli la macchina da lasciare.';const modelChoice=workshopChooseMachine(active,main);if(modelChoice)c.append(modelChoice);c.append(make('Posiziona '+main.name,()=>action('deposit')));","const modelChoice=selectWorkshopEvolution(active);description.textContent=modelChoice?'Scegli la macchina e la rarità di partenza.':'Nessuna ulteriore evoluzione disponibile per le macchine di questa postazione.';if(modelChoice)c.append(modelChoice,make('Posiziona '+main.name,()=>action('deposit')));");
 const begin=html.indexOf("   const sel=document.createElement('select');sel.setAttribute('aria-label','Scegli il lavoro');");
 const endControls=html.indexOf("  }else if(p==='ready'){",begin);
 if(begin<0||endControls<0)throw Error('Original job chooser not found');
 html=html.slice(0,begin)+
  "   const s=evolutionSelected(active);if(s){const go=make('Avvia evoluzione',()=>action('start'));description.textContent=s.from+' → '+s.to+' · '+s.price+' minerale · '+s.nativeMinutes/60+' h (prova '+s.ms/1000+' s). La collezione completa resta invariata.';c.append(go);}c.append(make('Riprendi',()=>action('remove')));\n"+html.slice(endControls);
 html=exact(html,"description.textContent='Pronta per il ritiro';if(expanded)c.append(make('Ritira '+main.name,()=>action('collect')));","description.textContent=job.revealSeen?'Evoluta · pronta per il ritiro':'Evoluzione terminata';if(expanded&&job.revealSeen)c.append(make('Ritira '+main.name,()=>action('collect')));");
 return html;
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=resolve(process.argv[2]||'.'),repo=resolve(process.argv[3]||'.');
 if(!/stag|collaud/i.test(basename(root)))throw Error('Use staging output only');
 const target=join(root,'collaudo/officine/index.html');
 await writeFile(target,await integrate(await readFile(target,'utf8'),repo));
 console.log('Officina collaudo: conversioni native, unicamente evoluzioni, collezione invariata.');
}
