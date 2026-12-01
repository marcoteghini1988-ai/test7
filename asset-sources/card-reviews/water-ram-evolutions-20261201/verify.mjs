import fs from 'node:fs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {fields,regions,cardTextSvg} from './text-layout.mjs';
const root=new URL('./',import.meta.url),sharp=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/../package.json':import.meta.url)('sharp');
sharp.cache(false);sharp.concurrency(2);
const source=JSON.parse(fs.readFileSync(new URL('reference-sources.json',root))),cards=JSON.parse(fs.readFileSync(new URL('cards.json',root))).cards;
for(const r of source.references){const bytes=fs.readFileSync(new URL('reference/'+r.name,root));if(createHash('sha256').update(bytes).digest('hex')!==r.sha256)throw Error('Reference changed '+r.name);}
const results=[];
for(const c of cards){
 const frame=await sharp(new URL('reference/frame-'+c.raritySlug+'.png',root).pathname).ensureAlpha().raw().toBuffer(),
  base=await sharp(new URL('bases/'+c.id+'.png',root).pathname).ensureAlpha().raw().toBuffer({resolveWithObject:true}),
  front=await sharp(new URL('cards-en/'+c.id+'.png',root).pathname).ensureAlpha().raw().toBuffer();
 if(base.info.width!==3072||base.info.height!==4608)throw Error('Wrong card geometry');
 let framePixelsChecked=0;
 for(let y=0;y<4608;y++)for(let x=0;x<3072;x++){
  const i=(y*3072+x)*4;
  if((x<110||x>2962||y<300||y>4350)&&frame[i+3]===255){
   for(let ch=0;ch<4;ch++)if(frame[i+ch]!==base.data[i+ch])throw Error('Frame border altered '+c.key);
   framePixelsChecked++;
  }
  if(regions.some(r=>x>=r.left&&x<r.left+r.width&&y>=r.top&&y<r.top+r.height))continue;
  for(let ch=0;ch<4;ch++)if(front[i+ch]!==base.data[i+ch])throw Error('Text altered the illustration/frame '+c.key);
 }
 const localeLayouts=['en','it'].map(lang=>{
  const f=fields(c,lang);if(f.length!==18||f.some(x=>x.size<44))throw Error('Incomplete or unreadable locale');
  return {lang,fields:f.length,minFont:Math.min(...f.map(x=>x.size))};
 });
 results.push({id:c.id,framePixelsChecked,textChangesRestrictedToApprovedRegions:true,localeLayouts});
}
const c=cards[0],italian=await sharp(new URL('bases/'+c.id+'.png',root).pathname).composite([{input:Buffer.from(cardTextSvg(c,'it'))}]).png().toBuffer();
await sharp(italian).resize(600,900).png().toFile(new URL('italian-proof.png',root).pathname);
const result={sourceCommit:'0418ecb804d62dc4ea5d0e5264b520e50e8a86a9',frontsApproved:false,directionsApproved:false,activeFrontCount:135,canvas:[3072,4608],nativeArt:[1448,1086],verifiedReferences:source.references.length,layoutCount:results.length*2,results};
fs.writeFileSync(new URL('verification.json',root),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({verifiedOriginalReferences:source.references.length,verifiedCards:results.length,localeLayouts:results.length*2,framePixelsChecked:results.reduce((n,r)=>n+r.framePixelsChecked,0)}));
