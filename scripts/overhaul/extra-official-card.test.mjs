import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {SIPHON_ATTACKS} from '../../src/fleetNext/siphonAttacks.js';
import {FUSION_DENIAL_TRAP} from '../../src/fleetNext/fusionDenialTrap.js';
import {EXTRA_OFFICIAL_CARD_ART_IDS,extraOfficialFacePath,extraOfficialPreviewPath,extraOfficialBasePath,extraOfficialTextlessArtPath,extraOfficialText} from '../../src/overhaul/extraOfficialCardArt.js';
test('only the three missing playable identities have additional art',()=>{
 assert.deepEqual(EXTRA_OFFICIAL_CARD_ART_IDS,['atk-siphon-e','atk-siphon-l','trap-fusion-denial']);assert.equal(extraOfficialFacePath('unknown'),null);
 for(const d of [...SIPHON_ATTACKS,FUSION_DENIAL_TRAP]){assert.equal(extraOfficialText(d.id,'it').description,d.effectProposed);assert(extraOfficialText(d.id,'en').description.length>50);}
 assert.match(extraOfficialText('atk-siphon-e','en').description,/nearly equally/);
 assert.match(extraOfficialText('atk-siphon-l','en').description,/entire generated damage to every/);
 assert.match(extraOfficialText('trap-fusion-denial','en').description,/Support remains unchanged/);
});
test('all art, base, bilingual faces and previews are present, manifest verified byte-for-byte',()=>{
 const manifest=JSON.parse(fs.readFileSync('public/assets/extra-official-cards/manifest.json','utf8'));
 assert.equal(manifest.files.length,18);
 for(const id of EXTRA_OFFICIAL_CARD_ART_IDS){
  const urls=[extraOfficialFacePath(id),extraOfficialFacePath(id,'it'),extraOfficialPreviewPath(id),extraOfficialPreviewPath(id,'it'),extraOfficialBasePath(id),extraOfficialTextlessArtPath(id)];
  for(const url of urls)assert(fs.statSync('public'+url).size>1000,url);
 }
 for(const f of manifest.files){const data=fs.readFileSync(f.path);assert.equal(createHash('sha256').update(data).digest('hex'),f.sha256);assert(f.dimensions.every(n=>n>=512));}
 assert.equal(new Set(manifest.files.filter(f=>f.path.includes('/art/')).map(f=>f.sha256)).size,3);
});
