import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
const root=path.resolve(process.argv[2]||''),here=path.dirname(fileURLToPath(import.meta.url));
if(process.env.ECLISSI_STAGE_ONLY!=='1'||!/stag|collaud/i.test(path.basename(root)))throw Error('R114 audio rewards solo collaudo');
const read=f=>fs.readFileSync(path.join(root,f),'utf8'),write=(f,s)=>fs.writeFileSync(path.join(root,f),s);
function one(s,a,b){assert.equal(s.split(a).length,2,'R114 common reward audio anchor '+a.slice(0,120));return s.replace(a,b)}
const canonical=fs.readFileSync(path.join(here,'common-chest-original.ogg'));
assert.equal(canonical.subarray(0,4).toString(),'OggS');
const rf='r80-rewards/reward-fx.js';let s=read(rf);assert(!s.includes('R114 common reward sounds'));
s=one(s,"const names=['seal-pull','seal','tray-pull','tray','deal','flip','reveal','takeoff','arrival'];","const names=['seal-pull','seal','tray-pull','tray','deal','flip','reveal','takeoff','arrival','chest-open'];");
s=one(s,';let r112Epoch=0;',";/* R114 common reward sounds: byte-identical existing Tower lid, no elemental variation */r112OriginalPack['chest-open']='"+canonical.toString('base64')+"';let r112Epoch=0;");
s=one(s,"const key=name+':'+(name==='chest-open'?kind:'');if(synth.has(key))return synth.get(key);","const key=name+':common';if(synth.has(key))return synth.get(key);");
s=one(s,"const material={fulmine:138,ghiaccio:205,vento:82,gravita:103,fuoco:94,terra:67,metallo:171,acqua:90,ombra:62,luce:115}[kind]||112;","const material=112; // Same legacy emergency fallback PCM for each city.");
s=one(s,"const instant=buffers.get(name)||(name==='chest-open'?physicalBuffer(name,meta.kind):null);void (instant?Promise.resolve(instant):buffer(name).then(b=>b||physicalBuffer(name,meta.kind))).then(b=>{","const instant=buffers.get(name);void (instant?Promise.resolve(instant):buffer(name).then(b=>b||physicalBuffer(name,meta.kind))).then(b=>{");
s=one(s,"src.playbackRate.value=meta.rate||1;gain.gain.value=(name==='chest-open'?.65:(volumes[name]||.2))*(meta.volume||1);","const sharedReward=['chest-open','reveal','takeoff','arrival'].includes(name);src.playbackRate.value=sharedReward?1:meta.rate||1;gain.gain.value=(name==='chest-open'?.48:(volumes[name]||.2))*(sharedReward?1:meta.volume||1);");
s=one(s,"chestOpen(kind){play('chest-open',{kind});return true}","chestOpen(kind){play('chest-open',{kind,once:'common-chest:'+String(kind||'')});return true}");
write(rf,s);
const rt='soundscape-r81/runtime.js';s=read(rt);
s=one(s,"bus.play(owner,tag(c,k),current,v);record.timer=setTimeout(()=>release(node,ch),duration(k)*1000);","// R114: every accepted regional chest has the same core lid sound; retain its existing local material/coin Foley at lower level, never replace unique action/element ambience.\n const regionalChest=k==='chest-lid'||k==='coin-chest';if(regionalChest)window.EclissiRewardFx?.chestOpen(c);\n bus.play(owner,tag(c,k),current,regionalChest&&window.EclissiRewardFx?v*.58:v);record.timer=setTimeout(()=>release(node,ch),duration(k)*1000);");
s=one(s,"if(kind==='tower-lid'&&n.matches('.tf-r73-chest-canvas'))return play(n,'r84-tower-lid',.64);","if(kind==='tower-lid'&&n.matches('.tf-r73-chest-canvas'))return window.EclissiRewardFx?.chestOpen('fulmine')||play(n,'r84-tower-lid',.64);");
write(rt,s);
const aq='campagna/rimessa-acqua/rimessa.mjs';s=read(aq);
s=one(s,"if(first){saveProgress(localStorage,state);fx.play('baule');}","if(first){saveProgress(localStorage,state);if(!window.EclissiRewardFx?.chestOpen('acqua'))fx.play('baule');}");
s=one(s,"fx.play('baule');panelOpen('fragment'","if(!window.EclissiRewardFx)fx.play('baule');panelOpen('fragment'");
write(aq,s);
for(const f of ['fulmine/frammento/scene.js','campagna/prismi/scene.js']){
 s=read(f);
 s=one(s,"replay.remove();play(spec.index,'baule');playReceiptAgain(r);","replay.remove();if(!window.EclissiRewardFx)play(spec.index,'baule');playReceiptAgain(r);");
 s=one(s,"unlockSound();play(spec.index,'baule');foil.remove();","unlockSound();if(!window.EclissiRewardFx)play(spec.index,'baule');foil.remove();");
 write(f,s);
}
console.log('R114 common reward audio: exact original Tower lid for every actual chest; shared reveal/collect-flight/arrival original names and fixed rate/level; element-specific physical layers preserved; legacy lid on pack/replay removed');
