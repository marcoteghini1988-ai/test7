import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const rel='src/overhaul/VillagePanels.jsx',golden=execFileSync('git',['show','HEAD:'+rel]);
const sha=createHash('sha1').update('blob '+golden.length+'\0').update(golden).digest('hex');
const cut=s=>s.slice(s.indexOf('export function ApprovedHangarPanel('),s.indexOf('export function ApprovedShopVillagePanel'));
test('native Hangar is exactly 3eba official source, not a repairs-only room or added carousel',()=>{
 assert.equal(sha,'3170dbb86000789aa97bc42a35c4cf39dad335a1');
 const stage=readFileSync(new URL('../../../'+rel,import.meta.url),'utf8'),native=cut(golden.toString('utf8')),actual=cut(stage);
 assert.equal(actual,native);assert.match(actual,/const units=\[active,\.\.\.support\.equipped/);assert.match(actual,/setExchange\(\{slot,previous:c\}\)/);assert.match(actual,/if\(c&&unit\)travel\.reverse\(slot\)/);assert.match(actual,/await replace\(unit\)/);assert.match(actual,/RepairControl hangar/);assert.doesNotMatch(actual,/OwnedHangarCatalog|repairJobs\(|bay-preview-nav63|Tutte le macchine/);
 assert.match(stage,/function useWorkshopTravel\(/);assert.match(stage,/function reverse\(n\)/);assert.match(stage,/setArrival\('leaving'\)/);assert.match(stage,/setArrival\('waiting'\);setExchange\(null\)/);
});
