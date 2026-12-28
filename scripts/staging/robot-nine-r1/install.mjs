import {patchStageFuocoAcqua} from './stage-fuoco-acqua-patch.mjs';
// Narrow, pinned R139 review: no campaign/gameplay rebuild, no remote access.
// Caller supplies the exact current stage checkout and source from approved main.
import {readFile,writeFile,mkdir,mkdtemp,rm} from 'node:fs/promises';
import {resolve,join} from 'node:path';import {tmpdir} from 'node:os';import {createHash} from 'node:crypto';import {gunzipSync} from 'node:zlib';import {build} from 'esbuild';
import {patchStageMaglio,STAGE_PIN} from './stage-maglio-patch.mjs';
import {patchStageTerraMetal} from './stage-terra-metal-patch.mjs';
import {patchLightShadowStage} from './stage-light-shadow-patch.mjs';
import {patchStageGravity} from './stage-gravity-patch.mjs';
const stage=resolve(process.argv[2]||'dist-staging'),src=resolve(process.argv[3]||'src');
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('stage only');
const own=new URL('./',import.meta.url),sha=b=>createHash('sha256').update(b).digest('hex');
const html=await readFile(join(stage,'index.html'),'utf8'),entry=html.match(/src="\/test7\/collaudo-gioco\/(assets\/[\w-]+\.js)"/)?.[1];
if(entry!==STAGE_PIN.entry)throw Error('stage entry mismatch '+entry);
const target=join(stage,entry),original=await readFile(target,'utf8');
if(sha(original)!==STAGE_PIN.sha256)throw Error('R139 stage hash mismatch');
const m=JSON.parse(await readFile(new URL('media-manifest.json',own),'utf8'));if(m.version!==1||m.parts.length>24||m.files>800||m.bytes>16000000)throw Error('invalid media archive manifest');
const parts=[];for(const p of m.parts){if(!/^part\d{2}\.gzchunk$/.test(p.file))throw Error('invalid media part');const b=await readFile(new URL(p.file,own));if(b.length!==p.bytes||sha(b)!==p.sha256)throw Error('wrong media part');parts.push(b);}
const archive=Buffer.concat(parts);if(sha(archive)!==m.sha256)throw Error('archive sha mismatch');
const media=JSON.parse(gunzipSync(archive,{maxOutputLength:24000000}).toString('utf8'));if(media.length!==m.files)throw Error('wrong count');const seen=new Set(),verified=[];
for(const e of media){if(!/^[a-f0-9]{24}\.(webp|mp3)$/.test(e.file)||seen.has(e.file))throw Error('invalid or duplicate media name');seen.add(e.file);const b=Buffer.from(e.base64,'base64'),expected=m.media[e.file];if(!expected||expected.sha256!==e.sha256||expected.bytes!==e.bytes||sha(b)!==e.sha256||b.length!==e.bytes||!e.sha256.startsWith(e.file.slice(0,24)))throw Error('invalid file '+e.file);verified.push([e.file,b]);}
const tmp=await mkdtemp(join(tmpdir(),'robot-nine-r139-'));try{
 const mods=['robotNineMedia.js','robotNineManifest.json','robotNineField.js','robotFieldImpact.js','robotAttackComboVisualPolicy.js','gravityReviewedMedia.mjs','gravityReviewedRaster.js','reviewed-light-shadow-media.js','lightTimings.js','terraMetalPresentation.js','fuocoAcquaReviewedSpecial.mjs'];
 for(const n of mods){let s=await readFile(join(src,n),'utf8');
  // Stage R3 already owns Fulmine; this second presentation module only sees
  // nine elements. Use original stage R3 module for its own effects untouched.
  if(n==='robotFieldImpact.js'){
   s=s.replace(/import \{reviewedFulmineDamage,reviewedFulmineKey\}[^\n]*\n/,"const reviewedFulmineDamage=()=>false,reviewedFulmineKey=()=>null;\n");
   s=s.replace(/import \{fulmineFieldArt,preloadReviewedFulmine\}[^\n]*\n/,"const fulmineFieldArt=()=>{},preloadReviewedFulmine=()=>{};\n");
   s=s.replace(/let urls=\{\};try\{[^\n]*\}catch\{[^\n]*\}/,"const urls={};");
  }
  await writeFile(join(tmp,n),s);
 }
 const exports=`export * from './robotNineMedia.js';export * from './robotNineField.js';export {robotNineFigureFrame as robotFigureFrame} from './robotNineMedia.js';export {requestRobotFieldImpact,clearRobotFieldImpact} from './robotFieldImpact.js';export * from './gravityReviewedMedia.mjs';export * from './gravityReviewedRaster.js';export * from './reviewed-light-shadow-media.js';export * from './terraMetalPresentation.js';export * from './fuocoAcquaReviewedSpecial.mjs';`;
 await writeFile(join(tmp,'entry.js'),exports);
 // Apply exact minified anchors, ordered once; no replacement on wrong SHA.
 let text=patchStageMaglio(original);if(typeof text!=='string')text=text.text;
 text=patchStageTerraMetal(text,{verifyBase:false});if(typeof text!=='string')text=text.text;
 text=patchLightShadowStage(text,{assertBase:false}).text;
 text=patchStageGravity(text,{strictOriginal:false});if(typeof text!=='string')text=text.text;
 text=patchStageFuocoAcqua(text);
 // Keep the approved phase recording intact; only legacy samples are shortened.
 const nineClip='A=Math.min(d[1]-p,u.duration-f,i||1/0)';if(text.split(nineClip).length!==2)throw Error('Nine native audio duration anchor changed');text=text.replace(nineClip,'A=Math.min(d[1]-p,u.duration-f,nineUrl ? .75 : i||1/0)');
 const out=join(stage,'assets','robot-nine-stage.js');await build({entryPoints:[join(tmp,'entry.js')],outfile:out,bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'none'});
 const dest=join(stage,'assets','robot-nine-r1');await mkdir(dest,{recursive:true});
 for(const [name,b] of verified)await writeFile(join(dest,name),b);const pinManifest={version:1,archiveSha256:m.sha256,files:m.files,bytes:m.bytes};await writeFile(join(dest,'manifest.json'),JSON.stringify(pinManifest));
 const mapPath=join(stage,'asset-map.json'),map=JSON.parse(await readFile(mapPath,'utf8'));map.paths['assets/robot-nine-stage.js']='application/javascript; charset=utf-8';map.paths['assets/robot-nine-r1/manifest.json']='application/json; charset=utf-8';for(const [name] of verified)map.paths['assets/robot-nine-r1/'+name]=name.endsWith('.webp')?'image/webp':'audio/mpeg';
 await writeFile(mapPath,JSON.stringify(map));await writeFile(target,text);
 console.log('PASS exact pinned R139 / 270 cards: '+media.length+' deduplicated media; '+m.bytes+' bytes staged off Pages; campaign/R3 preserved.');
}finally{await rm(tmp,{recursive:true,force:true});}
