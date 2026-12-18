import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import {card,cardFacePath,cardDisplayFacePath,cardPreviewFacePath} from './fleetNext/rules.js';
import {cardTextFields,cardTextSvgContents,localizedCardText,hasCardTextLayer} from './cardTextPresentation.js';
import {weaponEffectProfile} from './maglioBattleVisuals.js';
import {fleetResolutionSequence} from './fleetNext/turnPresentation.js';
import {shadowVariants} from './shadowBatchSpec.js';
import {ANTILIGHT_VARIANTS} from './antilightPiercerSpec.js';
import metrics from './fleetNext/cardTextFontMetrics.json' with {type:'json'};

test('The approved 27 originals and independently lettered HD bases reach the normal card, art and battle registries',()=>{
 const approved=registry.cards.filter(row=>row.elementId==='void');
 const expected=[...ANTILIGHT_VARIANTS,...shadowVariants].map(c=>c.id);
 assert.equal(expected.length,27);
 assert.deepEqual(new Set(approved.map(c=>c.id)),new Set(expected));
 for(const row of approved){
  const definition=card(row.id);assert.equal(definition.playable,true);assert.ok(hasCardTextLayer(row.id));
  assert.equal(weaponEffectProfile(row.id).approved,true);
  for(const [url,name,hash] of [[cardFacePath(row.id),row.path.slice('public/assets/fleet-weapon-fronts/'.length),row.sha256],[cardDisplayFacePath(row.id),row.textBase.slice('public/assets/fleet-weapon-fronts/'.length),row.textBaseSha256]]){
   assert.equal(url,'/assets/fleet-weapon-fronts/'+name);const bytes=readFileSync(new URL('../public'+url,import.meta.url));
   assert.equal(createHash('sha256').update(bytes).digest('hex'),hash);
   assert.equal(bytes.toString('ascii',8,12),'WEBP');
   if(bytes.toString('ascii',12,16)==='VP8L'){
    assert.equal(bytes[20],0x2f);
    const header=bytes.readUInt32LE(21);
    assert.deepEqual([(header&0x3fff)+1,((header>>>14)&0x3fff)+1],[3072,4608]);
    assert.equal((header>>>28)&1,1,'missing lossless alpha channel');
   }else{
    assert.equal(bytes.toString('ascii',12,16),'VP8X');
    assert.deepEqual([bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1],[3072,4608]);
    assert.ok(bytes[20]&16,'missing alpha channel');
   }
  }
  const preview=archivePreview(row.id);
  assert.equal(preview,'/assets/fleet-weapon-fronts/robot-attack/preview/'+row.id+'.webp');
  const previewBytes=readFileSync(new URL('../public'+preview,import.meta.url));
  assert.equal(createHash('sha256').update(previewBytes).digest('hex'),row.robotAttack.previewSha256);
  const original=readFileSync(new URL('../'+row.robotAttack.sourcePath,import.meta.url));
  assert.equal(createHash('sha256').update(original).digest('hex'),row.robotAttack.sourceSha256);
  for(const suffix of ['.webp','-text-base.webp']){
   assert.equal(existsSync(new URL('../public/assets/fleet-weapon-fronts/'+row.id+suffix,import.meta.url)),false);
  }
  for(const lang of ['en','it']){
   const fields=cardTextFields(row.id,lang),markup=cardTextSvgContents(row.id,lang,'sample');
   const href='/assets/fleet-weapon-fronts/robot-attack/text/'+lang+'/'+row.id+'.svg';
   assert.ok(markup.includes('href="'+href+'"'));
   const svg=readFileSync(new URL('../public'+href,import.meta.url),'utf8');
   assert.equal(createHash('sha256').update(svg).digest('hex'),row.robotAttack.textSha256[lang]);
   const titles=Array.from(svg.matchAll(/<title>(.*?)<\/title>/g),match=>match[1].replace(/&amp;/g,'&'));
   assert.deepEqual(titles,fields.map(field=>field.text));
   assert.equal(localizedCardText(definition,lang).name.toUpperCase(),fields.slice(0,2).map(f=>f.text).join(' '));
   for(const f of fields){
    assert.ok([...f.text].every(c=>Object.hasOwn(metrics.advances,c)));
    const width=[...f.text].reduce((sum,c)=>sum+metrics.advances[c],0)*f.size/metrics.unitsPerEm+2*(f.text.length-1)+14;
    assert.ok(width<=f.maxWidth+.1,row.id+' '+f.text);
   }
  }
 }
});
test('Mixed native card activations finish their reveals before the Shadow sequences',()=>{
 const piercer=ANTILIGHT_VARIANTS[0].id,ash=shadowVariants[0].id;
 const strike=id=>({kind:'weapon-base-shot',who:'A',cardId:id,machineSlot:0,nominalDamage:14,actualDamage:14,targetId:'e1',targetKind:'escort',projectileEmitted:true});
 const plain=fleetResolutionSequence([strike(piercer)],[{id:piercer}]);
 const shadow=fleetResolutionSequence([strike(ash)],[{id:ash}]);
 const mixed=fleetResolutionSequence([strike(ash),strike(piercer)],[{id:ash},{id:piercer}]);
 assert.equal(shadow.shadowOffsetMs,0);assert.equal(shadow.shadow.length,1);assert.equal(shadow.ordinaryCards.length,0);
 assert.deepEqual(mixed.ordinaryCards,[{id:piercer}]);assert.deepEqual(mixed.ordinaryEvents,[strike(piercer)]);
 assert.ok(mixed.shadowOffsetMs>=plain.durationMs);
 assert.equal(mixed.durationMs,mixed.shadowOffsetMs+shadow.durationMs);
 const none=fleetResolutionSequence([{...strike(ash),actualDamage:0,projectileEmitted:false}],[]);
 assert.equal(none.shadow.length,0);
});

// Preserve coverage of the original preview files when the hand uses full-scene art.
import {hasTerrainFront} from './terrainRobotFronts.js';
function archivePreview(id){
 return hasTerrainFront(id)?'/assets/fleet-weapon-fronts/robot-attack/preview/'+id+'.webp':cardPreviewFacePath(id);
}
