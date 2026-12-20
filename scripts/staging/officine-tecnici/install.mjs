import {readFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const file=join(root,'collaudo/officine/index.html');
let s=await readFile(file,'utf8');
if(s.includes('data-revisione-banchi'))throw Error('Rifinitura Officina già applicata.');
const one=(before,after)=>{if(s.split(before).length!==2)throw Error('Rifinitura Officina: aggancio non univoco '+before.slice(0,100));s=s.replace(before,()=>after);};
one('let soundContext=null, soundTrack=null, muted=false, unlockPending=false;',`let soundContext=null, soundTrack=null, muted=mutedInGame(), unlockPending=false;
function mutedInGame(){
 try{return localStorage.getItem('eclissi_muted_sfx')==='true';}catch{return true;}
}`);
one(" const payload=CITY[city].audio, soundKey=", " if(mutedInGame())return;\n const payload=CITY[city].audio, soundKey=");
one(" if(muted)return;\n try{"," muted=mutedInGame();\n if(muted)return;\n try{");
one(" const isActive=inside&&phase==='working'", " muted=mutedInGame();\n const isActive=inside&&phase==='working'");
one("  if(!inside||muted||document.hidden||id!==inCity||active!==inBay)return;", "  if(!inside||mutedInGame()||document.hidden||id!==inCity||active!==inBay)return;");
one(`speaker.onclick=()=>{
 if(unlockPending){muted=false;unlockAudio();return}
 muted=!muted;updateAudioButton();
 if(muted)audioLeave();else{unlockAudio();draw()}
};
updateAudioButton();`,`speaker.hidden=true;
speaker.disabled=true;
function checkGlobalWorkshopAudio(e){
 if(e.type==='storage'&&e.key!=='eclissi_muted_sfx'&&e.key!==null)return;
 muted=mutedInGame();
 if(muted)audioLeave();
 else if(inside&&e.isTrusted&&e.type==='pointerdown')unlockAudio();
}
addEventListener('storage',checkGlobalWorkshopAudio);
addEventListener('pointerdown',checkGlobalWorkshopAudio,{passive:true,capture:true});`);
one("side==='support'?'Tecnica: regola la lente sul banco':'Tecnico: legge il tester della macchina madre'","side==='support'?'Ottica dei Supporti: controlla la lente al banco di calibrazione':'Diagnostica delle Madri: legge il tester accanto al banco di misura'");
one('</head>',`<style data-revisione-banchi>
#inside #sound-toggle[hidden]{display:none!important}
:root[data-officina-immersiva] #inside>.approved-village-panel-head,
:root[data-officina-immersiva] #inside>.helios-tools{
 top:calc(var(--officina-hud,0px) + 7px)!important;
}
/* Work takes place off the lift, beside the wall benches. The two electrical
   sprites include the real console and the winding cart in every frame. */
#inside .bay-cell[data-element=fulmine] .vt-off-worker.support{
 left:24%;top:58.3%;width:13.6%;max-width:none;
}
#inside .bay-cell[data-element=fulmine] .vt-off-worker.mother{
 left:76%;top:58.7%;width:27%;max-width:none;
}
#inside .bay-cell[data-element=fulmine] .vt-off-worker img{filter:drop-shadow(0 2px 2px #1010158c)}
#inside .bay-cell[data-element=fulmine] .vt-off-worker::before{
 content:"";position:absolute;bottom:-1%;left:10%;width:80%;height:8%;
 background:radial-gradient(ellipse,#15101480,transparent 71%);pointer-events:none;
}
/* The Luce technicians work at opposite painted benches and keep their own
   lenses/meters in their hands. Three registered poses, only the upper-body
   action changes; the boot position and contact shadow are fixed. */
#inside #supportCell[data-element=luce] .luce-operatore-officina{
 left:20.9%;top:59.2%;width:12.7%;height:15.7%;
}
#inside #motherCell[data-element=luce] .luce-operatore-officina{
 left:73.3%;top:58.8%;width:12.7%;height:15.7%;
}
#inside .bay-cell[data-element=luce] .luce-operatore-officina{
 z-index:6;filter:brightness(.978) drop-shadow(0 2px 2px #1f120a89)
}
#inside .bay-cell[data-element=luce] .luce-operatore-officina::before{
 content:"";position:absolute;width:55%;height:5%;left:21%;bottom:-1.3%;
 background:radial-gradient(ellipse,#160f08ac,transparent 73%);pointer-events:none
}
#inside .bay-cell[data-element=luce][aria-hidden=false] .luce-operatore-officina>span:first-child{
 opacity:1;animation:none;
}
#inside .bay-cell[data-element=luce][aria-hidden=false] .luce-operatore-officina>span:nth-child(2){
 animation:ottica-controllo-uno 8.6s ease-in-out infinite;
}
#inside .bay-cell[data-element=luce][aria-hidden=false] .luce-operatore-officina>span:nth-child(3){
 animation:ottica-controllo-due 8.6s ease-in-out infinite;
}
@keyframes ottica-controllo-uno{0%,14%,89%,100%{opacity:0}29%,72%{opacity:1}}
@keyframes ottica-controllo-due{0%,36%,69%,100%{opacity:0}49%,59%{opacity:1}}
@media(prefers-reduced-motion:reduce){
 #inside .bay-cell[data-element=luce] .luce-operatore-officina>span:nth-child(n+2){animation:none!important;opacity:0}
}
</style><script>
addEventListener('DOMContentLoaded',()=>{
 const room=document.getElementById('inside');
 if(!room||new URLSearchParams(location.search).get('incorporata')!=='1')return;
 const frames=[];
 let w=window,hud=null,host=null,resize=null;
 try{
  while(w!==w.parent){
   const f=w.frameElement;
   if(!f)break;
   frames.push(f);
   w=w.parent;
   hud=w.document.querySelector('.pull-home-hud .helios-thread');
   if(hud){host=f;break}
  }
 }catch{return;}
 if(!host||!hud)return;
 const page=document.documentElement;
 const update=()=>{
  const top=frames.reduce((n,f)=>n+f.getBoundingClientRect().top+f.clientTop,0);
  page.style.setProperty('--officina-hud',Math.max(0,Math.ceil(hud.getBoundingClientRect().bottom-top))+'px');
 };
 const release=()=>{
  resize?.disconnect();resize=null;
  if(host.dataset.internoImmersivo==='officina')delete host.dataset.internoImmersivo;
  delete page.dataset.officinaImmersiva;
 };
 const sync=()=>{
  if(room.hidden){release();return;}
  if(!resize){
   host.dataset.internoImmersivo='officina';
   page.dataset.officinaImmersiva='1';
   resize=new ResizeObserver(update);
   resize.observe(hud);
   for(const f of frames)resize.observe(f);
  }
  update();w.requestAnimationFrame(update);
 };
 const viewSignal=new MutationObserver(sync);
 viewSignal.observe(room,{attributes:true,attributeFilter:['hidden']});
 addEventListener('pagehide',()=>{viewSignal.disconnect();release();},{once:true});
 document.getElementById('exit')?.addEventListener('click',release,{capture:true});
 sync();
});
</script></head>`);
await writeFile(file,s);
