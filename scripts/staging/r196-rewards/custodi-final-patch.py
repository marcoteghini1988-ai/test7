from pathlib import Path
base=Path('dist-stage')
def changes(f,pairs):
 p=base/f;s=p.read_text()
 for a,b in pairs:
  assert a in s,(f,a)
  s=s.replace(a,b,1)
 p.write_text(s)
# Permanent rooftop open state and exact shared inventory flight.
p=base/'fulmine/torre/scene.js';s=p.read_text()
a=s.index(' function targetInventory(){');b=s.index(' function showRewards(){',a)
s=s[:a]+''' const chestOpenKey='eclissi.collaudo.fulmine.torre-forziere-v1';
 function readChestOpened(){
  try{return localStorage.getItem(chestOpenKey)==='true'||rewardSpecs.some(v=>hasReward(v.kind));}catch{return rewardSpecs.some(v=>hasReward(v.kind));}
 }
 function markChestOpened(){try{localStorage.setItem(chestOpenKey,'true');}catch{}}
 function restoreOpenedChest(){
  if(!chestOpened||chestPainted||chestBusy||floor!==3||ended||inOptic)return;
  chestBusy=true;chestReady.then(()=>{
   chestBusy=false;if(ended||inOptic||floor!==3)return;
   chest.querySelector('img').hidden=true;chestCanvas.hidden=false;R74Chest.draw(chestCanvas,chestParts,1);chestPainted=true;
   chest.setAttribute('aria-expanded','true');showRewards();
  }).catch(()=>{chestBusy=false;});
 }
'''+s[b:]
s=s.replace("window.EclissiRewardFx?.towerFlight();flyInventory(icon,spec);gift.remove();","if(!window.EclissiRewardFx?.pickup(icon,'inventory'))window.EclissiRewardFx?.towerFlight();gift.remove();")
s=s.replace("chest.setAttribute('aria-label','Forziere dei protettori · svuotato');","chest.setAttribute('aria-label','Forziere dei protettori · svuotato');chest.disabled=true;",1)
s=s.replace("if(rewardSpecs.every(v=>hasReward(v.kind)))chest.setAttribute('aria-label','Forziere dei protettori · svuotato');","if(rewardSpecs.every(v=>hasReward(v.kind))){chest.setAttribute('aria-label','Forziere dei protettori · svuotato');chest.disabled=true;}")
s=s.replace("if(chestOpened){showRewards();return;}","if(chestOpened){if(chestPainted)showRewards();else restoreOpenedChest();return;}")
s=s.replace("else{chestOpened=true;chestBusy=false;showRewards();}","else{chestOpened=true;chestPainted=true;markChestOpened();chestBusy=false;showRewards();}")
s=s.replace("let chestRAF=0,chestOpened=false,chestBusy=false;","let chestRAF=0,chestOpened=readChestOpened(),chestBusy=false,chestPainted=false;")
s=s.replace("syncCustode();setSpeech(false);resumeActivity();title.textContent=room.floor;","syncCustode();setSpeech(false);resumeActivity();if(floor===3)restoreOpenedChest();title.textContent=room.floor;")
p.write_text(s)
# No replay controls are attached to production landmark dialogs. Existing preview variables
# kept only for backwards-compatible internal component shape, never callable from DOM.
changes('campagna/specchi/casa.js',[("prizes.append(receipt,review,repeat);","prizes.append(receipt);")])
changes('campagna/loggia/loggia.js',[("d.append(world,top,caption,card,review);","d.append(world,top,caption,card);")])
changes('campagna/terminale-metallo/terminal.js',[
 ("d.append(world,top,caption,retry,speechBox);","d.append(world,top,caption,speechBox);"),
 ("container.disabled=busy||!done||openedChest;","container.disabled=busy||!done||openedChest;container.setAttribute('aria-label',openedChest?(both?'Contenitore vuoto':'Contenitore aperto'):'Apri il contenitore');")
])
changes('campagna/vento-interni/landmark.js',[
 ("prize.hidden=wins.length!==3||shownCollected;","prize.hidden=wins.length!==3;prize.dataset.collected=String(shownCollected);"),
 ("d.append(world,top,aria,retry,speech,loot);","d.append(world,top,aria,speech,loot);"),
 ("!clueButton.hidden?clueButton:retry","!clueButton.hidden?clueButton:exit")
])
changes('campagna/braciere/braciere.js',[
 ("const trial=()=>window.__eclissiStageStorage===true&&window.__eclissiProgressionTrial!==true;","const trial=()=>false;"),
 ("top.append(exit,heading,retry);","top.append(exit,heading);")
])
changes('campagna/pendolo-due-cieli/scene.js',[
 ("const trial=()=>window.__eclissiStageStorage===true&&window.__eclissiProgressionTrial!==true;","const trial=()=>false;"),
 ("d.append(world,top,replayBtn,dialogueBox,status);","d.append(world,top,dialogueBox,status);")
])
# Terra shared source: edit only standalone landmark helper/scene, not salvage.
p=base/'campagna/terra-interiors/other.js';s=p.read_text()
a=s.index('function r170Pair(');b=s.index('let r163SalvageOpening',a);old=s[a:b];new=old.replace("const trial=()=>window.__eclissiStageStorage===true&&window.__eclissiProgressionTrial!==true;","const trial=()=>false;").replace("if(review)dialog.append(repeat);","")
assert old!=new;p.write_text(s[:a]+new+s[b:])
Path('terra-before.txt').write_text(old);Path('terra-after.txt').write_text(new)
