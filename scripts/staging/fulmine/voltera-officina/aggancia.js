/* Included by install.mjs in the approved native Officina controller, not in production. */
const useVolteraOfficina=()=>id==='fulmine'&&embeddedWorkshop&&window.__eclissiStageStorage===true&&!!window.VolteraOfficina;
let volteraRushButton=null,volteraStartButton=null;
const volteraService=window.VolteraOfficina?.create({
 active:useVolteraOfficina,storage:localStorage,now:()=>Date.now(),randomId:()=>crypto.randomUUID(),
 localWallet:()=>parent.CampagnaEconomia?.create?.('Fulmine',{register:false}),
 prismWallet:()=>parent.VolteraEconomia,
 lock:(name,fn)=>navigator.locks?.request?navigator.locks.request(name,fn):fn()
});
const officeClock=ms=>{
 const seconds=Math.max(0,Math.ceil(ms/1000)),minutes=Math.floor(seconds/60)%60,hours=Math.floor(seconds/3600);
 return hours+' h '+String(minutes).padStart(2,'0')+' min '+String(seconds%60).padStart(2,'0')+' s';
};
function noteOfficeProblem(reason){
 const s=String(reason||'');
 if(s==='busy')return;
 if(/credito|credit|fondi|saldo|energy|energia|prism|insuff/i.test(s))note('Risorse insufficienti. Controlla i depositi o il saldo Prismi.');
 else if(s==='copia')note('La copia di partenza non è più disponibile.');
 else if(s==='salvataggio')note('Impossibile salvare. Riprova: nessun secondo addebito.');
 else note('Caricamento delle risorse non disponibile. Riprova.');
}
function officeSave(){
 try{localStorage.setItem(key,JSON.stringify({id,cities:data}));return true;}catch{return false;}
}
function officeRefreshParent(){
 try{parent.dispatchEvent(new Event('eclissi-shop-changed'));parent.parent?.dispatchEvent(new Event('eclissi-shop-changed'));}catch{}
}
async function runVolteraEvolution(x){
 const k=active,t=clock(),d=D(),b=d[k],p=phase(b,t),s=evolutionSelected(k);
 if(x==='start'&&p==='docked'&&s){
  const n=evolutionOptions(k).find(o=>o.testChoice===s.testChoice&&o.instanceId===s.instanceId);
  if(!n&&!b.volteraTicket){noteOfficeProblem('copia');return;}
  unlockAudio();
  const result=await volteraService.start(k,s,b.volteraTicket,ticket=>{
   b.volteraTicket=ticket;return officeSave();
  });
  if(!result.ok){if(/^(?:credits|energy|prisms)$|fondi|saldo|insuff/i.test(String(result.reason))){delete b.volteraTicket;officeSave();}noteOfficeProblem(result.reason);return;}
  d[k]={...b,stage:'working',job:0,side:k,due:result.job.readyAt,revealSeen:false,
   voltera:true,volteraTicket:result.ticket,evolution:{...result.job,model:s.model,nativeReadyAt:result.job.readyAt}};
  officeSave();officeRefreshParent();note('Evoluzione avviata. La rarità di partenza resta utilizzabile.');draw(true);
 }else if(x==='rush'&&p==='working'&&b.voltera&&!b.volteraRushed&&s){
  const result=await volteraService.rush(k,s,b.evolution,b.volteraTicket,b.volteraRushCost,cost=>{b.volteraRushCost=cost;return officeSave();});
  if(!result.ok){noteOfficeProblem(result.reason);return;}
  // Give the already approved sliding wall its normal 1.86-second retreat.
  b.volteraRushed=true;b.due=Math.min(b.due,clock()+1860);
  officeSave();officeRefreshParent();note('Evoluzione completata.');draw(true);
 }else if(x==='collect'&&p==='ready'&&b.voltera&&b.revealSeen===true){
  if(!b.volteraRushed&&!volteraService.finish(k,s,b.evolution)){noteOfficeProblem('salvataggio');return;}
  d[k]=blank();expanded=false;officeSave();officeRefreshParent();note('Macchina evoluta e ritirata.');draw(true);
 }
}
