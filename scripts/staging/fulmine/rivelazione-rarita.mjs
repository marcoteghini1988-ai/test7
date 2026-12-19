import {readFile,writeFile} from 'node:fs/promises';
import {join,basename} from 'node:path';
const [root,repo='.']=process.argv.slice(2);
if(!root||!/stag|collaud/i.test(basename(root)))throw Error('Solo nel gioco di collaudo.');
const io=join(root,'collaudo/officine/index.html');
let src=await readFile(io,'utf8');
if(!src.includes('eclissi.staging.officine-evoluzione.v1')||!src.includes('function workshopEvolutionReveal(')||src.includes('finishWorkshopEvolution'))throw Error('Motore evoluzioni del collaudo mancante o già elaborato.');
const home=await readFile(join(repo,'src/overhaul/arenaRestoration.js'),'utf8');
const effectStart=home.indexOf('function starVeil(');
if(effectStart<0||!home.includes('const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);')||!home.trimEnd().endsWith('}'))throw Error('Effetto Home non trovato.');
const ownCode=String.raw`
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
let revealJob=null;
const rarityImages=new Map(), rarityRetry=new WeakMap();
function loadEvolutionArt(url){
 if(!rarityImages.has(url)){
  const i=new Image();i.decoding='async';i.referrerPolicy='no-referrer';i.src=url;
  rarityImages.set(url,i.decode().then(()=>i).catch(error=>{rarityImages.delete(url);throw error;}));
 }
 return rarityImages.get(url);
}
const revealReduce=matchMedia('(prefers-reduced-motion: reduce)');
function cancelWorkshopEvolution(){
 if(!revealJob)return;
 const r=revealJob;revealJob=null;
 if(r.frame)cancelAnimationFrame(r.frame);
 r.canvas?.remove();
 for(const source of r.sound||[])try{source.stop()}catch{}
 $('inside').removeAttribute('data-reveal-working');
 $('controls').inert=false;
}
function finishWorkshopEvolution(side,job,state){
 if(state==='working'&&job.selection?.toArt)loadEvolutionArt(job.selection.toArt).catch(()=>{});
 if(state!=='ready'||job.revealSeen||!inside){
  if(revealJob)cancelWorkshopEvolution();
  return;
 }
 if(revealJob?.job===job||Date.now()<(rarityRetry.get(job)||0))return;
 const info=workshopEvolutionReveal(side,job);
 if(!info?.fromArt||!info?.toArt)return;
 cancelWorkshopEvolution();
 const button=$(side+'Machine'), original=button.querySelector('img'), cell=$(side+'Cell');
 const r={job,side,city:id,frame:0,canvas:null};
 revealJob=r;
 $('inside').setAttribute('data-reveal-working','');
 $('controls').inert=true;
 const now=()=>revealJob===r&&inside&&active===side&&id===r.city&&!document.hidden;
 const showEnd=()=>{
  if(!now()){if(revealJob===r)cancelWorkshopEvolution();return;}
  if(original.getAttribute('src')!==info.toArt)original.src=info.toArt;
  job.revealSeen=true;save();
  cell.dataset.evolved=String(job.due);
  cancelWorkshopEvolution();
  draw(true);
  const a=document.createElement('span');a.className='evo-rank-result';a.textContent=info.fromLabel+' → '+info.toLabel;
  const name=$('name');name.querySelector('.evo-rank-result')?.remove();name.append(a);
 };
 function prepare(img){
  const paint=document.createElement('canvas'),floor=document.createElement('canvas');
  paint.width=floor.width=512;paint.height=floor.height=512;
  const scale=Math.min(512/img.naturalWidth,392/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
  paint.getContext('2d').drawImage(img,(512-w)/2,384-h,w,h);
  return {original:paint,floor,height:h,width:w,arena:false};
 }
 if(revealReduce.matches){showEnd();return;}
 let timeout;
 Promise.race([
  Promise.all([loadEvolutionArt(info.fromArt),loadEvolutionArt(info.toArt)]).then(pair=>pair.map(prepare)),
  new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Immagine evoluzione non disponibile')),9000)})
 ]).then(([before,after])=>{
   if(!now()){if(revealJob===r)cancelWorkshopEvolution();return;}
   const cv=document.createElement('canvas');cv.className='evo-star-veil';cv.width=cv.height=768;
   cv.setAttribute('aria-hidden','true');button.append(cv);r.canvas=cv;
   const context=cv.getContext('2d');if(!context){showEnd();return;}
   context.translate(128,128);
   const fit=()=>{const box=original.getBoundingClientRect();const factor=Math.min(box.width/before.width,box.height/before.height);cv.style.setProperty('--veil-width',(768*factor)+'px');};
   fit();r.fit=fit;
   const render=starVeil(document,before,after);
   let first;
   const frame=(tick)=>{
    if(!now()){if(revealJob===r)cancelWorkshopEvolution();return;}
    first??=tick;
    const t=(tick-first)/3264;
    if(t>=1){showEnd();return;}
    if(t>=.50){
      if(original.getAttribute('src')!==info.toArt)original.src=info.toArt;
      if(cv.dataset.revealPhase!=='new'&&job.selection?.name)$('name').textContent=job.selection.name+' · '+info.toLabel;
      cv.dataset.revealPhase='new';
    }else{
      if(original.getAttribute('src')!==info.fromArt)original.src=info.fromArt;
      cv.dataset.revealPhase='old';
    }
    try{render(context,t);}catch{showEnd();return;}
    r.frame=requestAnimationFrame(frame);
   };
   if(!muted)r.sound=playRarityResonance();
   r.frame=requestAnimationFrame(frame);
 }).catch(()=>{
   if(!now())return;
   cancelWorkshopEvolution();
   rarityRetry.set(job,Date.now()+4500);
   $('description').textContent='Evoluzione completata. Caricamento della nuova rarità…';
 }).finally(()=>clearTimeout(timeout));
}
function playRarityResonance(){
 const ac=soundContext;if(!ac||ac.state!=='running')return;
 const t=ac.currentTime+1.408,sources=[];
 for(const [hz,amp,delay] of [[196,.056,0],[293.66,.038,.045],[440,.023,.10],[587.33,.012,.16]]){
  const o=ac.createOscillator(),g=ac.createGain(),s=t+delay;
  o.type='sine';o.frequency.value=hz;
  g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(amp,s+.052);g.gain.exponentialRampToValueAtTime(.0001,s+1.15);
  o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+1.2);
  o.onended=()=>{o.disconnect();g.disconnect();};sources.push(o);
 }
 return sources;
}
window.addEventListener('resize',()=>revealJob?.fit?.());
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelWorkshopEvolution();else if(inside)draw(true);});
`;
const css=`
/* Same golden dust reveal used by official Home upgrades, projected onto the machine. */
#inside .evo-star-veil{position:absolute;z-index:5;pointer-events:none;left:50%;bottom:0;
 width:var(--veil-width,150%);height:auto;transform:translate(-50%,33.333333%)}
#inside .bay-machine:has(.evo-star-veil)>img{visibility:hidden}
#inside[data-reveal-working] #controls{opacity:.55}
#inside[data-reveal-working] .bay-machine{pointer-events:none}
#inside .evo-rank-result{display:block;color:#ffdd91;font:700 12px/1.5 system-ui;letter-spacing:.025em}
`;
const setup='const $=id=>document.getElementById(id);';
const call=' syncAudio(p,job,t);';
const exit=' inside=false;expanded=false;gesture=null;';
for(const token of [setup,call,exit])if(src.split(token).length!==2)throw Error('Aggancio evoluzione cambiato: '+token);
src=src.replace('</style>',css+'</style>');
src=src.replace(setup,setup+'\n'+home.slice(effectStart)+'\n'+ownCode);
src=src.replace(call,' finishWorkshopEvolution(active,job,p);\n'+call);
src=src.replace(exit,exit+'cancelWorkshopEvolution();');
await writeFile(io,src);
