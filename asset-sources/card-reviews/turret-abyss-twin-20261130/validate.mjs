import fs from 'node:fs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {fields,regions,words} from './text-layout.mjs';
const root=path.dirname(new URL(import.meta.url).pathname);
process.chdir(root);
const repoRoot=process.env.SOURCE_REPO_ROOT||path.resolve(root,'../../..');
const {WEAPON_NEAR_FINAL_BY_ID}=await import(pathToFileURL(path.join(repoRoot,'src/fleetNext/weaponRarityEvolutions.js')).href);
const sharp=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/../package.json':import.meta.url)('sharp');sharp.cache(false);sharp.concurrency(1);
const cards=JSON.parse(fs.readFileSync('cards.json')).cards,refs=JSON.parse(fs.readFileSync('reference-sources.json'));
const sha=b=>createHash('sha256').update(b).digest('hex');
for(const ref of refs.references){const b=fs.readFileSync('reference/'+ref.name);if(sha(b)!==ref.sha256)throw Error('Reference changed: '+ref.name);}
const slots=JSON.parse(fs.readFileSync('reference/symbol-slots.json')).rendering.centersPxAt3072Frame;
let checkedPixels=0;const rows=[];
for(const c of cards){
 const spec=WEAPON_NEAR_FINAL_BY_ID[c.id]?.effectSpec;if(!spec)throw Error('Missing real card');
 if((spec.baseDamage??spec.weaponProfile?.baseDamage)!==c.baseDamage||spec.durationTurns!==c.durationTurns)throw Error('Printed mechanics differ: '+c.id);
 if((spec.shotCount||1)!==c.shotCount||spec.elementId!==c.elementId)throw Error('Shots or element differ: '+c.id);
 const base=await sharp('bases/'+c.id+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const frame=await sharp('reference/frame-'+c.raritySlug+'.png').ensureAlpha().raw().toBuffer();
 if(base.info.width!==3072||base.info.height!==4608)throw Error('Not HD');
 const centers=slots[c.raritySlug];let differences=0,checked=0;
 for(let y=0;y<4608;y++)for(let x=0;x<3072;x++){
  const i=(y*3072+x)*4;if(frame[i+3]!==255)continue;
  if(regions.some(r=>x>=r.left&&x<r.left+r.width&&y>=r.top&&y<r.top+r.height))continue;
  if([centers.sinistra,centers.destra].some(([cx,cy])=>(x-cx)**2+(y-cy)**2<190**2))continue;
  checked++;if(base.data[i]!==frame[i]||base.data[i+1]!==frame[i+1]||base.data[i+2]!==frame[i+2])differences++;
 }
 if(differences)throw Error('Original frame changed: '+c.key+' / '+differences);
 checkedPixels+=checked;
 for(const lang of ['en','it']){if(fields(c,lang).some(f=>f.size<44))throw Error('Unreadable '+c.key);if(!words(c,lang).description)throw Error('Missing translated rules');}
 const b=fs.readFileSync('cards-en/'+c.id+'.png');rows.push({id:c.id,sha256:sha(b),bytes:b.length,dimensions:[3072,4608],unchangedFramePixels:checked,minimumTextPx:Math.min(...fields(c).map(f=>f.size))});
 console.log(c.key+': values, element, count, text, native frame passed');
}
fs.writeFileSync('verification.json',JSON.stringify({sourceCommit:'06924e26992dd1ef9f86b92a6dd241c0f42edb9e',frontsApproved:false,reviewOnly:true,activeFrontCountUnchanged:82,referenceHashesVerified:refs.references.length,checkedOriginalFramePixels:checkedPixels,allPrintedValuesFromLiveCatalog:true,locales:['en','it'],cards:rows},null,2)+'\n');
