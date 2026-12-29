(function(root,factory){
 if(typeof module==='object'&&module.exports){module.exports=factory;return;}
 if(root.__eclissiStageStorage!==true)return;
 const api=factory({storage:root.localStorage,change:value=>root.dispatchEvent(new CustomEvent('voltera:economia',{detail:value}))});
 root.VolteraEconomia=api;
 api.initializeCommonFragments();
 const parent=root.parent,issued=new Set();
 function sendCards(){
  if(parent===root)return;
  for(const [opponent,requestId] of Object.entries(api.snapshot().cardPending)){
   if(issued.has(requestId))continue;issued.add(requestId);
   parent.postMessage({type:'campagna2040:voltera-reward-card',opponent:Number(opponent),requestId},root.location.origin);
  }
 }
 root.addEventListener('voltera:economia',sendCards);
 root.addEventListener('message',e=>{
  if(e.origin!==root.location.origin||e.source!==parent||e.data?.type!=='campagna2040:voltera-reward-card-result')return;
  const {requestId,ok,cardId,name}=e.data;if(!issued.has(requestId))return;issued.delete(requestId);
  if(ok)api.finishCard(requestId,{cardId,name});
 });
 root.addEventListener('DOMContentLoaded',sendCards,{once:true});
})(typeof window==='undefined'?globalThis:window,function({storage,clock=()=>Date.now(),change=()=>{},starterCommon=true}){
 const key='eclissi.collaudo.voltera.v1', min=60000;
 const builds=Object.freeze(Object.fromEntries(Object.entries({centrale:[80,0,30],shop:[70,15,45],hangar:[110,25,60],serrature:[60,10,45],recupero:[70,10,5],torre:[100,20,60],arena:[210,40,90]}).map(([k,[normal,energy,minutes]])=>[k,Object.freeze({normal,energy,minutes})])));
 const aliases={decisioni:'recupero',officina:'hangar'};
 const prismCost=({normal=0,credits=0,energy=0}={})=>Math.ceil((normal*2+credits*30+energy*45)/60);
 const idOf=id=>Object.hasOwn(aliases,id)?aliases[id]:id;
 const ok=extra=>({ok:true,...extra}), fail=reason=>({ok:false,reason});
 const int=n=>Number.isSafeInteger(n)&&n>=0, obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
 let sync=null,syncing=false;
 function read(){
  try{
   const s=JSON.parse(storage.getItem(key));
   if(s&&!s.restoredAt)s.restoredAt={};
   if(s&&!obj(s.locks))s.locks={};
   if(s&&!int(s.normalCapacity))s.normalCapacity=20000;
   if(s&&[s.normal,s.energy,s.prisms,s.offset].every(int)&&Array.isArray(s.restored)&&Array.isArray(s.fragments)&&[s.pending,s.wins,s.cardPending,s.cardReceipts,s.transactions].every(obj))return s;
   return {locks:{},normal:0,normalCapacity:20000,energy:0,prisms:0,offset:0,restored:[],restoredAt:{},fragments:[],pending:{},wins:{},cardPending:{},cardReceipts:{},transactions:{},boss:false};
  }catch{return null;}
 }
 const currentArenaPhase=s=>!starterCommon&&['prima','rovina','aperta'].includes(s.arenaTrialPhase)?s.arenaTrialPhase:null;
 const effectiveBoss=s=>starterCommon?s.confirmedBossDefeated===true:currentArenaPhase(s)?currentArenaPhase(s)!=='prima':s.boss===true;
 const effectiveArena=s=>currentArenaPhase(s)?currentArenaPhase(s)==='aperta':s.restored.includes('arena');
 function setArenaPhase(value){if(starterCommon&&value!==null)return fail('definitive');if(value!==null&&!['prima','rovina','aperta'].includes(value))return fail('invalid');return transact(s=>{if(value===null)delete s.arenaTrialPhase;else s.arenaTrialPhase=value;return ok();},false);}
 function confirmBossDefeated(){return transact(s=>{if(s.confirmedBossDefeated===true)return ok({already:true});s.confirmedBossDefeated=true;s.boss=true;return ok({boss:true});},false);}
 function now(s){return clock()+s.offset;}
 function settle(s){let updated=false;const at=now(s);for(const [id,job] of Object.entries(s.pending)){
  if(!Object.hasOwn(builds,id)||!job||!int(job.due)){delete s.pending[id];updated=true;continue;}
  if(job.due<=at){delete s.pending[id];if(!s.restored.includes(id))s.restored.push(id);s.restoredAt[id]=job.due;if(id==='arena'&&currentArenaPhase(s)==='rovina')s.arenaTrialPhase='aperta';updated=true;}
 }return updated;}
 function publish(s){try{storage.setItem(key,JSON.stringify(s));}catch{return false;}change(structuredClone(s));return true;}
 function syncPlant(){if(typeof sync!=='function'||syncing)return;syncing=true;try{sync();}catch{}finally{syncing=false;}}
 function state(doSync=false){if(doSync)syncPlant();const s=read();if(!s)return null;if(settle(s)&&!publish(s))return null;return s;}
 function snapshot(){const s=state();if(!s)return null;const p=structuredClone(s);
  p.boss=effectiveBoss(s);p.restored=p.restored.filter(x=>x!=='arena');if(effectiveArena(s))p.restored.push('arena');
  if(['prima','aperta'].includes(currentArenaPhase(s)))delete p.pending.arena;
  return {...p,prisms:Infinity,unlimitedPrisms:true,level:1,now:now(s)};}
 function transact(fn,doSync=true){const s=state(doSync);if(!s)return fail('storage');const value=fn(s);if(!value.ok||value.already)return value;return publish(s)?value:fail('storage');}
 function add(s,k,n){if(!int(n)||!int(s[k]+n))return false;s[k]+=n;return true;}
 function existing(s,id,what){return typeof id==='string'&&id.length>0&&id.length<=180&&Object.hasOwn(s.transactions,id)?s.transactions[id]===what?ok({already:true}):fail('invalid'):null;}
 function moveWallet(field,amount,transactionId,cap){
  if(!int(Math.abs(amount))||transactionId!==undefined&&(typeof transactionId!=='string'||!transactionId||transactionId.length>180)||cap!==undefined&&!int(cap))return fail('invalid');
  return transact(s=>{
   const signature=field+':'+amount,repeat=existing(s,transactionId,signature);if(repeat)return repeat;
   const wanted=s[field]+amount;if(!int(wanted))return fail(field);
   s[field]=cap===undefined?wanted:Math.max(s[field],Math.min(cap,wanted));
   if(transactionId)s.transactions[transactionId]=signature;
   return ok({balance:s[field]});
  },false);
 }
 function start(id,confirmedPrisms){id=idOf(id);const spec=Object.hasOwn(builds,id)&&builds[id];if(!spec)return fail('invalid');
  return transact(s=>{
   if((id==='arena'?effectiveArena(s):s.restored.includes(id))||Object.hasOwn(s.pending,id))return fail('already');
   if(id==='arena'&&!effectiveBoss(s))return fail('boss');
   if(Object.keys(s.pending).length>=2)return fail('slots');
   const missing={normal:Math.max(0,spec.normal-s.normal),energy:Math.max(0,spec.energy-s.energy)};
   const prisms=prismCost(missing);
   if(prisms>0&&confirmedPrisms===undefined)return {...fail('confirm-prisms'),prisms,missing};
   if(confirmedPrisms!==undefined&&confirmedPrisms!==prisms)return {...fail('quote'),prisms,missing};
   s.normal=Math.max(0,s.normal-spec.normal);s.energy=Math.max(0,s.energy-spec.energy);
   const started=now(s),due=started+spec.minutes*min;s.pending[id]={started,due};return ok({started,due,prisms});
  });
 }
 function quoteFrom(s,id){const job=Object.hasOwn(s.pending,id)&&s.pending[id];return job?ok({cost:Math.ceil((job.due-now(s))/(10*min)),due:job.due}):fail(s.restored.includes(id)?'already':'missing');}
 function quote(id){const s=state();return s?quoteFrom(s,idOf(id)):fail('storage');}
 function finish(id,expected){id=idOf(id);return transact(s=>{
  const q=quoteFrom(s,id);if(!q.ok)return q;
  if(expected===undefined)return {...fail('confirm-prisms'),prisms:q.cost};
  if(!int(expected)||expected<q.cost)return {...fail('quote'),cost:q.cost};
  // The collaudo supplies prisms; real currency balances remain untouched.
  delete s.pending[id];if(!s.restored.includes(id))s.restored.push(id);if(id==='arena'&&currentArenaPhase(s)==='rovina')s.arenaTrialPhase='aperta';s.restoredAt[id]=now(s);return ok({cost:q.cost});
 },false);}
 function simulate(who,stars=3){
  if(who==='boss')return transact(s=>{if(s.boss)return ok({already:true});if(Object.keys(s.wins).length<9)return fail('wins');s.boss=true;return ok({boss:true});},false);
  if(!Number.isInteger(who)||who<1||who>9||!Number.isInteger(stars)||stars<1||stars>3)return fail('invalid');
  return transact(s=>{
   const before=s.wins[who]?.stars||0;if(before>=stars)return ok({already:true});
   const reward={normal:before===0?90:0};
   s.normal=Math.min(s.normalCapacity,s.normal+reward.normal);s.wins[who]={stars};
   if(stars===3){
    if(who<=3){if(!s.fragments.includes(who))s.fragments.push(who);reward.fragment=who;}
    else if(who<=6){if(!add(s,'prisms',5))return fail('invalid');reward.prisms=5;}
    else{reward.card=s.cardPending[who]='voltera-card-v1:'+who;}
   }
   return ok({reward});
  },false);
 }
 function finishCard(requestId,record){return transact(s=>{
  const id=Object.keys(s.cardPending).find(k=>s.cardPending[k]===requestId);
  if(!id)return ok({already:true});if(typeof record?.cardId!=='string'||!record.cardId)return fail('invalid');
  delete s.cardPending[id];s.cardReceipts[id]={cardId:record.cardId,name:String(record.name||record.cardId)};return ok();
 },false);}
 const lockIds=['sinistra','centro','destra','quarta'];
 // Temporary campaign entitlement while exterior opponents are removed. Store the
 // actual fragments (without wins), so the inventory adapter sees the same wallet.
 // Keep provenance for the later return of the opponents; never replenish locks.
 function initializeCommonFragments(){return transact(s=>{
  if(starterCommon){
   const introduced=Array.isArray(s.starterCommonFragments)?[...s.starterCommonFragments]:[];
   let changed=false;
   for(const id of [1,2,3])if(!s.fragments.includes(id)){s.fragments.push(id);changed=true;if(!introduced.includes(id))introduced.push(id);}
   if(!changed)return ok({already:true});
   s.starterCommonFragments=introduced;
  }else if(Array.isArray(s.starterCommonFragments)){
   s.fragments=s.fragments.filter(id=>!s.starterCommonFragments.includes(id)||Number(s.wins[id]?.stars)>=3);
   delete s.starterCommonFragments;
  }else return ok({already:true});
  return ok({remaining:availableFragments(s)});
 },false);}

 const availableFragments=s=>{
  const earned=new Set(s.fragments.filter(id=>[1,2,3].includes(id))).size;
  const used=lockIds.slice(0,3).filter(id=>s.locks[id]==='comune').length;
  return Math.max(0,earned-used);
 };
 function commonFragments(){const s=read();return s?availableFragments(s):0;}
 function lockOpen(id){const s=read();return lockIds.includes(id)&&!!s?.locks[id];}
 function openLock(id,kind){
  if(!lockIds.includes(id)||kind!==(id==='quarta'?'speciale':'comune'))return fail('chiave-diversa');
  return transact(s=>{
   if(s.locks[id]===kind)return ok({already:true});
   // Only the reserve room depends on the Central: the special pack has its own fragment.
   if(id==='quarta'&&storage.getItem('eclissi.collaudo.fulmine.frammento-quarto.v1')!=='trovato')return fail('speciale');
   if(id==='destra'&&!s.restored.includes('centrale'))return fail('centrale');
   if(kind==='comune'&&availableFragments(s)<1)return fail('frammento');
   s.locks[id]=kind;return ok({remaining:availableFragments(s)});
  },false);
 }
 return Object.freeze({key,builds,snapshot,setArenaPhase,confirmBossDefeated,prismCost,initializeCommonFragments,commonFragments,lockOpen,openLock,now(){const s=read();return s?now(s):clock();},start,quote,finish,simulate,finishCard,
  advance(minutes){return transact(s=>{if(!int(minutes)||!int(s.offset+minutes*min))return fail('invalid');s.offset+=minutes*min;settle(s);return ok();},false);},
  spendPrisms(n,id){
   if(!int(n)||id!==undefined&&(typeof id!=='string'||!id||id.length>180))return fail('invalid');
   return transact(s=>{
    const signature='trial-prisms:'+n,repeat=existing(s,id,signature);if(repeat)return repeat;
    if(id)s.transactions[id]=signature;return ok({balance:Infinity});
   },false);
  },
  spendEnergy(n,id){return int(n)?moveWallet('energy',-n,id):fail('invalid');},
  creditNormal(n,{transactionId}={}){return int(n)?moveWallet('normal',n,transactionId,20000):fail('invalid');},
  creditPrisms(n,{transactionId}={}){return int(n)?moveWallet('prisms',n,transactionId):fail('invalid');},
  creditEnergy(n,{cap,transactionId}={}){return int(n)?moveWallet('energy',n,transactionId,cap):fail('invalid');},
  setCentralSync(fn){sync=fn;}
 });
});

