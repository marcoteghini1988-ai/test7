from pathlib import Path
p=Path('dist-stage/fulmine/torre/scene.js');s=p.read_text()
a="const poses=['reader','tech','window','roof'].map((role,i)=>{const pose=(role==='reader'?'r191-':'r193-')+role+'-'+'activity'+'-poster';return [pose,pose]});"
b="const poses=['reader','tech','window','roof'].map((role,i)=>{const stem=(role==='reader'?'r191-':'r193-')+role+'-';return [stem+(i===3?'activity':'guard')+'-poster',stem+'-activity-poster']});"
assert a in s;s=s.replace(a,b)
# Keep all garden poses first frame physical guardian, no transient after-pose flash.
s=s.replace("const fallback=art(poses[i][i===0?0:1],'tf-presidio-posa');","const fallback=art(poses[i][0],'tf-presidio-posa');")
# Ledger is written only by authoritative parent real battle handler. Child may only acknowledge the
# one-shot visual resume; never manufacture a win or overwrite the parent's wins.
a="const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));"
b=a+'''
const towerGuardKey='eclissi.campagna.fulmine.torre-custodi.v1';
function readTowerGuards(){
 try{
  const saved=JSON.parse(localStorage.getItem(towerGuardKey)||'{}');
  const raw=Array.isArray(saved.wins)?saved.wins:[],wins=[];for(let g=1;g<=3&&raw.includes(g);g++)wins.push(g);
  const r=saved.resume,valid=r&&Number.isInteger(r.guard)&&r.guard>=1&&r.guard<=3&&typeof r.requestId==='string'&&r.requestId.length>0&&['win','loss','cancel'].includes(r.outcome)&&wins.length>=r.guard-1;
  return {wins,resume:valid&&(r.outcome!=='win'||wins.includes(r.guard))?{guard:r.guard,requestId:r.requestId,outcome:r.outcome}:null};
 }catch{return {wins:[],resume:null};}
}
function acknowledgeTowerResume(requestId){
 try{const saved=JSON.parse(localStorage.getItem(towerGuardKey)||'{}');if(saved.resume?.requestId!==requestId)return;delete saved.resume;localStorage.setItem(towerGuardKey,JSON.stringify(saved));}catch{}
}
'''
assert a in s;s=s.replace(a,b)
a=" // R73 TOWER TRIAL: temporary in-tower outcomes only; zero campaign battle writes.\n const trialState=['done','done','done','done'];"
b=""" // Each guarded floor is unlocked only by the parent's verified real duel receipt.
 const initial=readTowerGuards(),trialState=[1,2,3].map(guard=>initial.wins.includes(guard)?'done':'guard').concat('done');
 const initialResume=initial.resume;
 let pendingGuard=null,activeResume=null,guardNotice='';"""
assert a in s;s=s.replace(a,b)
# Fallback art on entrance uses current save (guard or already defeated activity).
# Existing syncCustode runs before first paint, but update state as soon as possible.
s=s.replace("if(room.portrait)portrait.src=src(room.portrait);","if(room.portrait)portrait.src=src(room.portrait);")
a="function challengeGuard(i=floor){\n   if(ended||walking||i>2||trialState[i]!=='guard')return;\n   setSpeech(false);stopActivity();walking=true;trialState[i]='victory';listen.hidden=true;syncCustode();settleGuard(i);\n   // Same stage-only victory; never write a campaign outcome or spend a card.\n   victoryTimer=setTimeout(()=>beginWalk(i),760);\n }"
b="""function settleVerifiedGuard(result){
   if(ended||!result)return;
   const i=result.guard-1,saved=readTowerGuards(),win=result.outcome==='win'&&saved.wins.includes(result.guard);
   if(result.outcome==='win'&&!win)return; // a message alone can never unlock a floor
   if(pendingGuard&&pendingGuard.requestId!==result.requestId)return;
   pendingGuard=null;clearTimeout(victoryTimer);guardNotice='';
   if(floor!==i){walking=false;render(i,false);}
   if(!win){walking=false;trialState[i]='guard';syncCustode();resumeActivity();acknowledgeTowerResume(result.requestId);
    guardNotice=result.outcome==='loss'?'Il custode presidia ancora la scala. Puoi sfidarlo di nuovo.':'Il custode attende ancora il duello.';setSpeech(true);return;}
   activeResume=result;setSpeech(false);stopActivity();walking=true;trialState[i]='victory';listen.hidden=true;syncCustode();
   // This pause follows the VERIFIED battle receipt; it is not a battle, nor a simulated victory.
   victoryTimer=setTimeout(()=>beginWalk(i),240);
 }
 function receiveGuardResult(e){
   if(ended||e.origin!==location.origin||e.source!==parent||e.data?.type!=='campagna2040:torre-esito')return;
   const x=e.data,guard=x.guard,requestId=x.requestId,outcome=x.outcome;
   if(!pendingGuard||pendingGuard.guard!==guard||pendingGuard.requestId!==requestId||!['win','loss','cancel'].includes(outcome))return;
   const durable=readTowerGuards().resume;
   if(outcome==='win'&&(!durable||durable.requestId!==requestId||durable.guard!==guard||durable.outcome!=='win'))return;
   settleVerifiedGuard({guard,requestId,outcome});
 }
 function challengeGuard(i=floor){
   if(ended||walking||i>2||trialState[i]!=='guard')return;
   if(parent===window||window.CampagnaPonte?.active!==true){guardNotice='Accedi alla Torre dalla mappa del gioco per affrontare il duello.';refreshSpeech();return;}
   const saved=readTowerGuards();
   if(saved.wins.includes(i+1)){trialState[i]='done';setSpeech(false);syncCustode();resumeActivity();return;}
   guardNotice='';const requestId=crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('-');
   pendingGuard={guard:i+1,requestId};setSpeech(false);stopActivity();walking=true;trialState[i]='pending';listen.hidden=true;syncCustode();
   try{parent.postMessage({type:'campagna2040:torre-sfida',guard:i+1,requestId},location.origin);}
   catch{pendingGuard=null;walking=false;trialState[i]='guard';syncCustode();resumeActivity();guardNotice='Il duello non è disponibile. Riprova.';setSpeech(true);}
 }"""
assert a in s;s=s.replace(a,b)
# On actual win, finish accepted route and acknowledge exact parent resume; if artwork unavailable,
# already-won guards stay won rather than demand duplicate battle.
s=s.replace("catch{if(!ended&&i===floor){walking=false;trialState[i]='guard';syncCustode();resumeActivity();}return;}","catch{if(!ended&&i===floor){walking=false;trialState[i]=readTowerGuards().wins.includes(i+1)?'done':'guard';syncCustode();resumeActivity();if(activeResume&&trialState[i]==='done'){acknowledgeTowerResume(activeResume.requestId);activeResume=null;}}return;}")
s=s.replace("else{walking=false;trialState[i]='done';positionActor(i,1);paintAt(i,'activity',job,0);syncCustode();resumeActivity();","else{walking=false;trialState[i]='done';if(activeResume){acknowledgeTowerResume(activeResume.requestId);activeResume=null;}positionActor(i,1);paintAt(i,'activity',job,0);syncCustode();resumeActivity();")
s=s.replace("quote.textContent=after?room.after:room.lines;","quote.textContent=guardNotice||(after?room.after:room.lines);")
s=s.replace("floor=clamp(next,0,rooms.length-1);","floor=clamp(next,0,rooms.length-1);guardNotice='';")
# Reentry via parent's actual battle return: stay exactly on the guard floor, show the verified
# route only after win. Without receipt, initial positions remain guard.
s=s.replace("document.removeEventListener('visibilitychange',syncGuard);","document.removeEventListener('visibilitychange',syncGuard);removeEventListener('message',receiveGuardResult);")
s=s.replace("render(0);\n return true;","addEventListener('message',receiveGuardResult);\n if(initialResume){const i=initialResume.guard-1;trialState[i]='guard';render(i);settleVerifiedGuard(initialResume);}else render(0);\n return true;")
s=s.replace("window.FulmineTorre=Object.freeze({open});","window.FulmineTorre=Object.freeze({open,hasPendingReturn:()=>!!readTowerGuards().resume});")
p.write_text(s)
