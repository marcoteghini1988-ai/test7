from pathlib import Path
base=Path('dist-stage/campagna')
def patch(f, pairs):
 p=base/f;s=p.read_text()
 for a,b in pairs:
  assert a in s,(f,a)
  s=s.replace(a,b,1)
 p.write_text(s)
# Light: optical mechanism begins as soon as the real room is loaded; no guardian interactions.
patch('specchi/casa.js',[
 ("const trial=()=>window.__eclissiStageStorage===true&&window.__eclissiProgressionTrial!==true;","const trial=()=>false;"),
 ("function beamVictory(){\n  if(done||phase!=='dialogo')return;","function beamVictory(){\n  if(done||phase!=='attesa')return;"),
 ("x.actor.disabled=i!==index||!['attesa','dialogo'].includes(phase);","x.actor.disabled=true;"),
 ("phase='attesa';write();render();exit.focus({preventScroll:true});","phase='attesa';write();render();beamVictory();exit.focus({preventScroll:true});"),
 ("r.actor.onclick=()=>{if(done||i!==index||phase!=='attesa')return;phase='dialogo';note='';render();fight.focus({preventScroll:true});};","r.actor.onclick=null;"),
 ("fight.onclick=()=>{if(done||phase!=='dialogo'||state.cleared!==index)return;beamVictory();};","fight.onclick=null;"),
 ("d.showModal();misura(d);restoreRoom();render();exit.focus({preventScroll:true});","d.showModal();misura(d);restoreRoom();render();if(phase==='attesa'){const image=actorNodes[index].stage.querySelector('.r133-background');image.decode().then(beamVictory).catch(()=>{if(!done){note='La sala non è pronta. Rientra.';render();}});}exit.focus({preventScroll:true});")
])
# Water: start physical cascade when entering each not-yet opened room.
patch('loggia/loggia.js',[
 ("const trial=()=>window.__eclissiStageStorage===true&&window.__eclissiProgressionTrial!==true;","const trial=()=>false;"),
 ("actor.hidden=openDoor||story||pending;","actor.hidden=true;actor.disabled=true;"),
 ("openDoor?'Attraversa l’arco':'Tocca il custode'","openDoor?'Attraversa l’arco':'Il passaggio si libera…'"),
 ("fall.reset(cleared>index);render();syncAudio();","fall.reset(cleared>index);render();syncAudio();if(cleared===index){const activeIndex=index;base.decode().then(()=>{if(!closed&&activeIndex===index)openPassage();}).catch(()=>{if(!closed){note='La sala non è pronta. Rientra.';render();}});}"),
 ("proceed.onclick=()=>{\n  if(!story||pending||cleared!==index)return;","function openPassage(){\n  if(pending||cleared!==index)return;"),
 ("},reduce.matches?65:FLOW_DUR);\n };","},reduce.matches?65:FLOW_DUR);\n }")
])
# Metal: identical physical crane/door action, triggered on actual room arrival.
patch('terminale-metallo/terminal.js',[
 ("retry.hidden=busy||story||opening||cleared===0||(index===2&&held&&!both);","retry.hidden=true;"),
 ("actor.disabled=busy||done||story||opening;","actor.disabled=true;"),
 ("caption.textContent=!done?'Tocca il custode'","caption.textContent=!done?'Il passaggio si libera…'"),
 ("function load(i){index=i;story=false;held=false;busy=false;opening=false;render();}","function load(i){index=i;story=false;held=false;busy=false;opening=false;render();if(cleared===i)Promise.all([base.decode(),rig.whenReady()]).then(()=>{if(!closed&&index===i)openPassage();}).catch(()=>{if(!closed)caption.textContent='La sala non è pronta. Rientra.';});}"),
 ("challenge.onclick=()=>{\n  if(!story||busy||cleared!==index)return;","function openPassage(){\n  if(busy||cleared!==index)return;"),
 ("},reduce.matches?80:durations[index]);\n };","},reduce.matches?80:durations[index]);\n }")
])
# Ice: automatically trigger physical gate sequence as background becomes ready.
p=base/'ghiaccio-interni/landmark/scene.js';s=p.read_text()
s=s.replace("const active=sceneReady&&!reduced.matches&&!done&&!moving&&!talking;","const active=sceneReady&&!reduced.matches&&!moving&&!talking;")
s=s.replace("actor.hidden=!sceneReady||done||talking||moving;","actor.hidden=!sceneReady||done||talking||moving;actor.disabled=true;")
s=s.replace("!done?'Tocca il custode'","!done?'Il passaggio si libera…'")
s=s.replace("challenge.onclick=()=>{if(!talking||moving||cleared!==i)return;","function openPassage(){if(moving||cleared!==i||dead)return;")
# function already semicolon after curly legal
s=s.replace("render();actor.focus({preventScroll:true})};\n  await EclissiTravelR7","render();openPassage();actor.focus({preventScroll:true})};\n  await EclissiTravelR7")
s=s.replace("background.addEventListener('load',()=>{if(!dead)render()});","background.addEventListener('load',()=>{if(!dead){render();openPassage();}});")
s=s.replace("d.showModal();render();exit.focus({preventScroll:true});","d.showModal();render();if(background.complete&&background.naturalWidth)openPassage();exit.focus({preventScroll:true});")
p.write_text(s)
# Shadow: shadows remain gone as in post-state; open gate visibly, retain secret-room entry.
patch('castello/castello.js',[
 ("const trial=()=>window.__eclissiStageStorage===true&&window.__eclissiProgressionTrial!==true;","const trial=()=>false;"),
 ("const won=read();","const won=new Set([0,1,2]);const firstOpen=read().size!==3;"),
 ("review:true","review:false"),
 ("d.showModal();render();exit.focus({preventScroll:true});","d.showModal();if(firstOpen){busy=true;render();base.decode().then(()=>{if(closed)return;window.__eclissiR82Local.play(d,'gate',reduce.matches?.12:1.8);gate.classList.add('apertura');wait=setTimeout(()=>{if(closed)return;busy=false;persist(won);render();entry.focus({preventScroll:true});},reduce.matches?60:1800);}).catch(()=>{if(!closed){busy=false;render();}});}else render();exit.focus({preventScroll:true});")
])
# Regional all-in-one rooms: all residents in their normal post-challenge positions, physical hatch/capsule/canopy animations.
patch('braciere/braciere.js',[
 ("let won=read(),replay=false;","const firstOpen=read().size!==3;let won=new Set([0,1,2]),replay=false;"),
 ("phase=won.size===3?'secret':'hall'","phase=firstOpen?'hall':'secret'"),
 ("retry.hidden=busy||dialogue||held||won.size===0;","retry.hidden=true;"),
 ("won.has(i)?', prova superata':i===won.size?', Sfida':', custode in attesa'","', custode del braciere'"),
 ("d.showModal();render();exit.focus({preventScroll:true});","d.showModal();render();if(firstOpen){busy=true;const token=++serial;artPrepared.then(async()=>{if(closed||token!==serial)return;await openHatch(token);if(!closed&&token===serial)persist(won);});}exit.focus({preventScroll:true});")
])
patch('pendolo-due-cieli/scene.js',[
 ("let won=read(), replay=false,","const firstOpen=read().size!==3;let won=new Set([0,1,2]), replay=false,"),
 ("phase=won.size===3?'open':'raised'","phase=firstOpen?'raised':'open'"),
 ("won.has(i)?guardians[i].name+', prova superata':'Sfida '+guardians[i].name","guardians[i].name+', '+guardians[i].role"),
 ("replayBtn.hidden=won.size===0||busy||dialogue||held;","replayBtn.hidden=true;"),
 ("r175Decoded.then(ok=>{if(closed)return;","r175Decoded.then(ok=>{if(closed)return;"),
 ("d.dataset.r175Ready='true';render();});","d.dataset.r175Ready='true';render();if(firstOpen){busy=true;phase='descending';window.__eclissiR82Local.play(d,'pendulum',reduce.matches?.12:1.96);render();wait=setTimeout(()=>{if(closed)return;phase='opening';window.__eclissiR82Local.play(d,'brake',.35,.43);window.__eclissiR82Local.play(d,'gate',reduce.matches?.12:1.56,.45);render();wait=setTimeout(()=>{if(closed)return;phase='open';busy=false;persist(won);render();pair.reveal();pair.focus();},reduce.matches?65:1560);},reduce.matches?65:1960);}});")
])
patch('vento-interni/landmark.js',[
 ("wins=[...new Set(wins)].filter(i=>Number.isInteger(i)&&i>=0&&i<3);","wins=[...new Set(wins)].filter(i=>Number.isInteger(i)&&i>=0&&i<3);const firstOpen=wins.length!==3;wins=[0,1,2];"),
 ("deliveryReady=wins.length===3","deliveryReady=!firstOpen"),
 ("retry.hidden=busy||dialogue||held||wins.length===0;","retry.hidden=true;"),
 ("${wins.includes(i)?' — già sconfitto':i===wins.length?' — Sfida':' — affronta il custode precedente'}",""),
 ("d.showModal();paint();exit.focus({preventScroll:true});return true","d.showModal();if(firstOpen){busy=true;const land=()=>{if(dead)return;deliveryReady=true;busy=false;prize.dataset.r8WindDelivery='landed';localStorage.setItem(key,JSON.stringify(wins));paint();onUpdate?.();};if(reduce.matches)land();else{prize.dataset.r8WindDelivery='descending';window.__eclissiR82Local.play(d,'canopy',4.4);deliveryTimer=setTimeout(land,4400);}}paint();exit.focus({preventScroll:true});return true")
])
