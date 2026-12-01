// Rebuild the 35 approved Ice fronts and 35 clean localization bases from
// their original artwork, official frames, stickers and English text layout.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {cardTextSvg,textFields} from './card-text.mjs';

const dir=fileURLToPath(new URL('.',import.meta.url));
const root=fileURLToPath(new URL('../../',import.meta.url));
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const build=process.argv.includes('--build');
const only=process.argv.find(arg=>arg.startsWith('--one='))?.slice(6);
const fontConfig=path.join(os.tmpdir(),'ice-card-font-'+process.pid+'.xml');
fs.writeFileSync(fontConfig,`<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${root}/docs/riferimenti-carte/font</dir><cachedir>${os.tmpdir()}/ice-card-font-cache</cachedir></fontconfig>`);
process.env.FONTCONFIG_FILE=fontConfig;
const sharp=createRequire(import.meta.url)('sharp');
sharp.cache(false);sharp.concurrency(2);

const archive=path.join(os.tmpdir(),'approved-ice-source-'+process.pid+'.zip');
const pieces=manifest.archive.parts.map(part=>{
 const bytes=fs.readFileSync(path.join(dir,part.name));
 if(bytes.length!==part.bytes||hash(bytes)!==part.sha256)throw Error('Source part differs: '+part.name);
 return bytes;
});
const zip=Buffer.concat(pieces);
if(zip.length!==manifest.archive.bytes||hash(zip)!==manifest.archive.sha256)throw Error('Approved source archive differs');
fs.writeFileSync(archive,zip);

const W=3072,H=4608;
const refs=path.join(root,'docs/riferimenti-carte');
const stickers=path.join(refs,'adesivi-slot-2026-11-24');
const centers=JSON.parse(fs.readFileSync(path.join(stickers,'manifest.json'))).rendering.centersPxAt3072Frame;
const background=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><radialGradient id="sky"><stop stop-color="#10253c"/><stop offset="1" stop-color="#08111f"/></radialGradient><clipPath id="window"><rect x="110" y="640" width="2852" height="2170" rx="175"/></clipPath></defs><rect x="110" y="640" width="2852" height="2170" rx="175" fill="url(#sky)"/></svg>`);
const dividers=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><g stroke="#080d14" stroke-width="12" opacity=".8"><path d="M538 3482 H2534 M538 3817 H2534"/></g><g stroke="#ffe2d4" stroke-width="3" opacity=".60"><path d="M538 3482 H2534 M538 3817 H2534"/></g></svg>`);
const category=await sharp(path.join(stickers,'categorie/arma.png')).resize(300,300).png().toBuffer();
const element=await sharp(path.join(stickers,'elementi/ghiaccio.png')).resize(300,300).png().toBuffer();

try{
 for(const card of manifest.cards.filter(row=>!only||row.id===only)){
  const extracted=spawnSync('unzip',['-p',archive,'ice-card-review/art/'+card.id+'.png'],{maxBuffer:10*1024*1024});
  if(extracted.status!==0||!extracted.stdout.length)throw Error('Original art missing: '+card.id);
  const art=await sharp(extracted.stdout).resize(2810,1900,{fit:'contain',background:'#0a1524'}).png().toBuffer();
  const canvas=await sharp({create:{width:W,height:H,channels:4,background:'#00000000'}})
   .composite([{input:background,left:0,top:0},{input:art,left:131,top:782}]).png().toBuffer();
  const center=centers[card.rarity.toLowerCase()];
  const base=await sharp(canvas).composite([
   {input:path.join(refs,'basi-rarita-ufficiali-2026-11-24/arma-rosso',card.rarity.toLowerCase()+'.png'),left:0,top:0},
   {input:category,left:center.sinistra[0]-150,top:center.sinistra[1]-150},
   {input:element,left:center.destra[0]-150,top:center.destra[1]-150}
  ]).png({compressionLevel:6}).toBuffer();
  const svg=cardTextSvg(card,'en');
  if(textFields(card,'en').some(field=>field.size<35))throw Error('Unreadable text: '+card.id);
  const front=await sharp(base).composite([
   {input:dividers,left:0,top:0},{input:Buffer.from(svg),left:0,top:0}
  ]).png({compressionLevel:6}).toBuffer();
  if(base.length!==card.baseBytes||hash(base)!==card.baseSha256||
   front.length!==card.frontBytes||hash(front)!==card.frontSha256)
   throw Error('Approved HD bytes differ: '+card.id);
  if(build){
   const folder=path.join(root,'public/assets/fleet-weapon-fronts');fs.mkdirSync(folder,{recursive:true});
   fs.writeFileSync(path.join(folder,card.id+'-text-base.png'),base);
   fs.writeFileSync(path.join(folder,card.id+'.png'),front);
  }
  console.log('Verified '+card.id);
 }
}finally{fs.rmSync(archive,{force:true});fs.rmSync(fontConfig,{force:true});}
