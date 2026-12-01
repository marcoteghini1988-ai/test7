import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fields,regions,cardTextSvg} from './text-layout.mjs';

const root=new URL('./',import.meta.url);
const sharp=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?
 process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/../package.json':import.meta.url)('sharp');
sharp.cache(false);
const source=JSON.parse(fs.readFileSync(new URL('reference-sources.json',root)));
const manifest=JSON.parse(fs.readFileSync(new URL('cards.json',root)));
const validation=JSON.parse(fs.readFileSync(new URL('validation-assets.json',root)));
if(manifest.cards.length!==13||validation.cards.length!==13||validation.previewOnly||!validation.assetHashesVerified)
 throw Error('Expected thirteen complete HD review fronts');
const sha=b=>createHash('sha256').update(b).digest('hex');
for(const r of source.references){
 const bytes=fs.readFileSync(new URL('reference/'+r.name,root));
 if(sha(bytes)!==r.sha256)throw Error('Official reference changed: '+r.name);
}
const results=[];
for(const c of manifest.cards){
 const row=validation.cards.find(r=>r.id===c.id);
 const baseBytes=fs.readFileSync(new URL('bases/'+c.id+'.png',root));
 const frontBytes=fs.readFileSync(new URL('cards-en/'+c.id+'.png',root));
 if(sha(baseBytes)!==row.textBase.sha256||sha(frontBytes)!==row.locales.en.sha256)
  throw Error('Front/base digest mismatch: '+c.key);
 const frame=(await sharp(new URL('reference/frame-'+c.raritySlug+'.png',root).pathname)
  .ensureAlpha().raw().toBuffer());
 const base=await sharp(baseBytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const front=await sharp(frontBytes).ensureAlpha().raw().toBuffer();
 if(base.info.width!==3072||base.info.height!==4608)throw Error('Wrong HD dimensions: '+c.key);
 let officialBorderPixels=0;
 for(let y=0;y<4608;y++)for(let x=0;x<3072;x++){
  const i=(y*3072+x)*4;
  if((x<110||x>2962||y<300||y>4350)&&frame[i+3]===255){
   for(let ch=0;ch<4;ch++)if(frame[i+ch]!==base.data[i+ch])throw Error('Official border changed: '+c.key);
   officialBorderPixels++;
  }
  if(regions.some(r=>x>=r.left&&x<r.left+r.width&&y>=r.top&&y<r.top+r.height))continue;
  for(let ch=0;ch<4;ch++)if(front[i+ch]!==base.data[i+ch])throw Error('Text outside editable areas: '+c.key);
 }
 const locales=['en','it'].map(lang=>{
  const layer=fs.readFileSync(new URL('text/'+lang+'/'+c.id+'.svg',root),'utf8');
  if(layer!==cardTextSvg(c,lang))throw Error('Locale text differs: '+c.key+' '+lang);
  const f=fields(c,lang);
  if(f.length!==18||f.some(x=>x.size<44))throw Error('Illegible field: '+c.key+' '+lang);
  return {lang,fields:f.length,minFont:Math.min(...f.map(x=>x.size))};
 });
 results.push({id:c.id,officialBorderPixels,textOutsideEditableAreas:false,locales});
}
const italian=await sharp(new URL('bases/'+manifest.cards[0].id+'.png',root).pathname)
 .composite([{input:Buffer.from(cardTextSvg(manifest.cards[0],'it'))}]).png().toBuffer();
await sharp(italian).resize(600,900).png().toFile(new URL('italian-proof.png',root).pathname);
fs.writeFileSync(new URL('verification.json',root),JSON.stringify({sourceCommit:source.sourceCommit,
 frontsApproved:false,reviewOnly:true,canvas:[3072,4608],verifiedReferences:source.references.length,
 verifiedCards:results.length,results},null,2)+'\n');
console.log(JSON.stringify({verifiedOriginalReferences:source.references.length,verifiedCards:results.length,
 localeLayouts:results.length*2,officialBorderPixels:results.reduce((n,r)=>n+r.officialBorderPixels,0)}));
