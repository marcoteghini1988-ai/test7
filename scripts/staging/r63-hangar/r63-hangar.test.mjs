import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.__eclissiStageStorage=true;
const {seedAllOwnedMachines62}=await import('../../../src/overhaul/stagingMachineOwnership62.js');
const {ownedHangarMachines}=await import('../../../src/overhaul/hangarOwnedCatalog.js');
const {readShipCollection}=await import('../../../src/shipCollection.js');
const {readSupportCollection}=await import('../../../src/fleetNext/supportCollection.js');
const {hangarPreviewRows63,resolveHangarPreview63,nextHangarPreview63,hangarDisplayUnit63}=await import('../../../src/overhaul/hangarBrowse63.js');
function memoryStorage(){const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),snapshot:()=>[...map]};}
test('native Hangar room browsers visit every actual owned edition and wrap both directions',()=>{
 const s=memoryStorage();seedAllOwnedMachines62(s);const saved=s.snapshot();
 const all=ownedHangarMachines(readShipCollection(s),readSupportCollection(s));assert.equal(all.length,92);
 for(const bay of [0,1,2]){const rows=hangarPreviewRows63(all,bay);assert.equal(rows.length,bay===0?64:28);const first=resolveHangarPreview63(rows,null,rows.at(-1).unit.instanceId);assert.equal(first,rows.at(-1));let current=first;const visited=new Set();for(let i=0;i<rows.length;i++){visited.add(current.unit.instanceId);current=nextHangarPreview63(rows,current.unit.instanceId,1);}assert.equal(current,first);assert.equal(visited.size,rows.length);assert.equal(nextHangarPreview63(rows,rows[0].unit.instanceId,-1),rows.at(-1));assert.equal(hangarDisplayUnit63(null,undefined,first),first.unit);const original=rows[0].unit;assert.equal(hangarDisplayUnit63({instanceId:original.instanceId},original,first),original);}
 assert.deepEqual(s.snapshot(),saved);assert.equal(resolveHangarPreview63([],null,null),null);
});
test('actual R61 Hangar and catalog wired to navigation, no fake job or storage change',()=>{
 const vp=readFileSync(new URL('../../../src/overhaul/VillagePanels.jsx',import.meta.url),'utf8'),catalog=readFileSync(new URL('../../../src/overhaul/OwnedHangarCatalog.jsx',import.meta.url),'utf8');const h=vp.slice(vp.indexOf('export function ApprovedHangarPanel('),vp.indexOf('export function ApprovedShopVillagePanel'));
 assert.match(h,/hangarDisplayUnit63\(jobs\[n\],unit,previews\[n\]\)/);assert.match(h,/!jobs\[slot\]&&<div className="bay-preview-nav63"/);assert.match(h,/if\(jobs\[slot\]\)return;const next=nextHangarPreview63/);assert.match(h,/aria-label=\{english\?'Next machine':'Macchina successiva'\}/);assert.match(h,/Tutte le macchine/);assert.match(catalog,/useState\('all'\)/);assert.match(catalog,/data-visible-count=\{rows.length\}/);assert.match(catalog,/Mostra nella stanza/);
});
