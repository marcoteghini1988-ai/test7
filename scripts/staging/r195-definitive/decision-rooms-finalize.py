from pathlib import Path
p=Path('patched/campagna/terra-interiors/other.js')
s=p.read_text();q=Path('../r195-custodi-final')
before=(q/'terra-landmark-replace-before.txt').read_text();after=(q/'terra-landmark-replace-after.txt').read_text()
assert s.count(before)==1
p.write_text(s.replace(before,after))
# receipt reads check parent ledger, not local UI status.
p=Path('patched/campagna/r156-fragment-rewards.mjs');s=Path('original/campagna/r156-fragment-rewards.mjs').read_text()
s=s.replace("const busy=()=>working||receiving||!!overlay;","const busy=()=>working||receiving||!!overlay;\n const claimed=i=>{try{return window.frameElement?.fragmentWallet?.isClaimed?.(i===0?'prisms':'pack')===true}catch{return false}};")
s=s.replace("chests.forEach((b,i)=>{b.dataset.open=String(opened[i]);b.disabled=!current||!ready||busy();});","chests.forEach((b,i)=>{const taken=claimed(i);if(taken&&!opened[i]){opened[i]=true;if(decoded[i])paint(canvases[i],decoded[i],1);}b.dataset.open=String(opened[i]);b.dataset.claimed=String(taken);b.disabled=!current||!ready||busy()||taken;});")
s=s.replace("if(!isActive()||!packReady||busy()||!opened[1])return;","if(!isActive()||!packReady||busy()||!opened[1]||claimed(1))return;")
s=s.replace("if(!isActive()||busy()||!ready)return;lastSource=chests[i]","if(!isActive()||busy()||!ready||claimed(i))return;lastSource=chests[i]")
s=s.replace("pack.hidden=!show||!packReady||!!overlay||working||receiving;","pack.hidden=!show||!packReady||!!overlay||working||receiving||claimed(1);")
p.write_text(s)
p=Path('patched/campagna/rimessa-acqua/rimessa.mjs');s=p.read_text()
s=s.replace(" function update(){\n  const moving=mode==='aboard'"," const rewardClaimed=i=>{try{return window.frameElement?.rimessaWallet?.isClaimed?.(i===0?'prisms':'pack')===true}catch{return false}};\n function update(){\n  const moving=mode==='aboard'")
s=s.replace("b.disabled=!canInteract||!island;b.dataset.aperto=String(state.islandChests[i]===true);paintChest(b,state.islandChests[i]===true);","const taken=rewardClaimed(i);if(taken)state.islandChests[i]=true;b.disabled=!canInteract||!island||taken;b.dataset.claimed=String(taken);b.dataset.aperto=String(state.islandChests[i]===true);paintChest(b,state.islandChests[i]===true);")
s=s.replace("if(mode!=='island'||panelMode||!state.unlocked)return;\n  const first=", "if(mode!=='island'||panelMode||!state.unlocked||rewardClaimed(i))return;\n  const first=")
s=s.replace("if(mode!=='island'||panelMode||!packReady||!state.islandChests[1])return;","if(mode!=='island'||panelMode||!packReady||!state.islandChests[1]||rewardClaimed(1))return;")
p.write_text(s)
# Acqua renderer prevents completion before all faces are turned (same shared fragment policy).
p=Path('patched/campagna/rimessa-acqua/rewards-r155.mjs');s=Path('original/campagna/rimessa-acqua/rewards-r155.mjs').read_text()
s=s.replace("let host=null,inspect=null,receiving=false,release=[];","let host=null,inspect=null,receiving=false,release=[];").replace("export function createIslandPrizes(dialog,{claim,closed,replay})","export function createIslandPrizes(dialog,{claim,closed})").replace("result.already?(replay?.()?'preview':'replay'):'earned'","result.already?'replay':'earned'")
# Validate exact rarity and official card descriptor; canonical wallet already checks these.
s=s.replace("if(!result?.ok||result.cards?.length!==5){", "if(!result?.ok||result.cards?.length!==5||new Set(result.cards.map(c=>c.id)).size!==5||result.cards.map(c=>c.rarity).join(',')!=='Comune,Comune,Rara,Rara,Epica'){")
p.write_text(s)
