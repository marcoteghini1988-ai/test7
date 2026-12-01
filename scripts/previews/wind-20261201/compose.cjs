// Original rarity frames and slot stickers are never edited.
// Review: node scripts/previews/wind-20261201/compose.cjs [output-directory] [comma-separated-card-ids]
// Full Wind production: node scripts/previews/wind-20261201/compose.cjs public/assets/fleet-weapon-fronts production
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const crypto=require('node:crypto');
const sharp=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','sharp'));
const root=path.resolve(__dirname,'../../..');
const refs=path.join(root,'docs/riferimenti-carte');
const frames=path.join(refs,'basi-rarita-ufficiali-2026-11-24/arma-rosso');
const stickers=path.join(refs,'adesivi-slot-2026-11-24');
const centers=require(path.join(stickers,'manifest.json')).rendering.centersPxAt3072Frame;
const manifest=require(path.join(root,'asset-sources/card-reviews/wind-20261201/cards.json'));
const production=process.argv[3]==='production';
const out=path.resolve(process.argv[2]||path.join(root,'asset-sources/card-reviews/wind-20261201/review'));
const fontConfig=path.join(os.tmpdir(),`eclissi-wind-font-${process.pid}.xml`);
fs.writeFileSync(fontConfig,`<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${path.join(refs,'font')}</dir><cachedir>${os.tmpdir()}/eclissi-wind-font-cache</cachedir></fontconfig>`);
process.env.FONTCONFIG_FILE=fontConfig;
sharp.cache(false);
const W=3072,H=4608;
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const label=(x,y,size,value,cls='')=>`<text class="${cls}" x="${x}" y="${y}" font-size="${size}">${escape(value)}</text>`;
function layer(c,locale){
 const t=c.texts[locale],color={comune:['#e5edf1','#a9b9c4','#d0dce2'],rara:['#fff0d6','#d38c5b','#f3c393'],epica:['#ffffff','#8799a9','#e4edf4'],leggendaria:['#ffffff','#74dafa','#d99ff3']}[c.raritySlug];
 const prism=c.raritySlug==='leggendaria';
 const gradient=prism?'<stop stop-color="#ffffff"/><stop offset=".2" stop-color="#80e5ff"/><stop offset=".46" stop-color="#ffffff"/><stop offset=".78" stop-color="#e5b4fa"/><stop offset="1" stop-color="#ffffff"/>':`<stop stop-color="${color[0]}"/><stop offset=".52" stop-color="${color[1]}"/><stop offset="1" stop-color="${color[2]}"/>`;
 return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="metal" x1="0" y1="0" x2=".35" y2="1">${gradient}</linearGradient><filter id="shade"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#070e17" flood-opacity=".85"/></filter><style>text{font-family:'Eclissi Vettore';font-weight:600;text-anchor:middle;dominant-baseline:middle;fill:url(#metal);stroke:#121a23;stroke-width:7;paint-order:stroke fill;letter-spacing:1px}.strong{stroke-width:9}.number{stroke-width:12}.minor{letter-spacing:4px}</style></defs><g filter="url(#shade)">
 ${label(1536,415,t.titleSize||106,t.title[0])}${label(1536,504,t.titleSize||106,t.title[1])}
 ${label(1536,2925,92,t.category)}${label(1536,4250,92,t.rarity)}
 <path d="M655 3482H2417M660 3817H2412" fill="none" stroke="${color[2]}" stroke-width="5" opacity=".57"/>
 ${label(1060,3202,85,t.elementLabel,'minor')}${label(1160,3355,104,t.element,'strong')}
 ${label(2024,3202,88,t.durationLabel,'minor')}${label(2010,3355,128,t.duration,'number')}
 ${label(1042,3547,83,t.damageLabel,'minor')}${label(1130,3700,155,t.damage,'number')}
 ${label(2056,3547,78,t.defenseLabel,'minor')}${label(2056,3700,120,t.defense,'strong')}
 ${label(1115,3933,111,t.target,'strong')}${label(2056,3933,108,t.shot,'strong')}
 </g></svg>`);
}
async function compose(c){
 const artwork=path.join(root,c.artPath),base=path.join(frames,c.raritySlug+'.png'),center=centers[c.raritySlug];
 for(const p of [artwork,base])if(!fs.existsSync(p))throw Error('Missing authentic source: '+p);
 const art=await sharp(artwork).resize(2810,2110,{fit:'cover'}).png().toBuffer();
 const cat=await sharp(path.join(stickers,'categorie/arma.png')).resize(300,300).png().toBuffer();
 const wind=await sharp(path.join(stickers,'elementi/vento.png')).resize(300,300).png().toBuffer();
 const statIcon=await sharp(wind).resize(170,170).png().toBuffer();
 const background=await sharp({create:{width:W,height:H,channels:4,background:'#050c14'}}).png().toBuffer();
 const overlays=[{input:art,left:131,top:650},{input:base,left:0,top:0},
  {input:cat,left:center.sinistra[0]-150,top:center.sinistra[1]-150},
  {input:wind,left:center.destra[0]-150,top:center.destra[1]-150},
  {input:statIcon,left:612,top:3267}];
 if(production){
  const textDir=path.join(root,'asset-sources/card-text/wind-20261201');
  for(const locale of ['en','it']){
   const dir=path.join(textDir,locale);fs.mkdirSync(dir,{recursive:true});
   fs.writeFileSync(path.join(dir,c.id+'.svg'),layer(c,locale));
  }
  const bare=path.join(out,c.id+'-text-base.png'),front=path.join(out,c.id+'.png');
  await sharp(background).composite(overlays).png({compressionLevel:9}).toFile(bare);
  await sharp(background).composite([...overlays,{input:layer(c,'en'),left:0,top:0}])
   .png({compressionLevel:9}).toFile(front);
  const [fw,fh]=await sharp(front).metadata().then(meta=>[meta.width,meta.height]);
  const [bw,bh]=await sharp(bare).metadata().then(meta=>[meta.width,meta.height]);
  if(fw!==W||fh!==H||bw!==W||bh!==H)throw Error('Wrong official dimensions for '+c.id);
  return {id:c.id,familyId:c.familyId,rarity:{comune:'Comune',rara:'Rara',epica:'Epica',leggendaria:'Leggendaria'}[c.raritySlug],
   elementId:'aerial',path:path.relative(root,front),bytes:fs.statSync(front).size,sha256:sha(front),
   dimensions:[W,H],defaultLocale:'en',textBase:path.relative(root,bare),textBaseSha256:sha(bare),
   sourceArtSha256:sha(artwork),frameSha256:sha(base),integrationRequested:true,battleEffectApproved:true};
 }
 for(const locale of ['en','it']){
  const textLayer=layer(c,locale),name=`${c.id}-${locale}`;
  fs.writeFileSync(path.join(out,name+'.svg'),textLayer);
  const png=await sharp(background).composite([...overlays,{input:textLayer,left:0,top:0}]).png({compressionLevel:9}).toBuffer();
  fs.writeFileSync(path.join(out,name+'.png'),png);
  console.log(name,`${W}x${H}`,png.length);
 }
}
(async()=>{fs.mkdirSync(out,{recursive:true});const chosen=production?null:process.argv[3]?.split(',');
 const cards=manifest.cards.filter(c=>production?true:
  (!chosen||chosen.includes(c.id))&&(chosen||fs.existsSync(path.join(root,c.artPath))));
 if(production&&(cards.length!==30||new Set(cards.map(c=>c.familyId)).size!==10))
  throw Error('Expected thirty fronts in ten Wind weapon families');
 const old=production?JSON.parse(fs.readFileSync(path.join(root,'src/fleetNext/windFrontIntegration.json'),'utf8')).cards:[];
 const rows=[];for(const c of cards){
  const prior=old.find(x=>x.id===c.id),art=path.join(root,c.artPath),base=path.join(frames,c.raritySlug+'.png');
  const reusable=production&&prior&&fs.existsSync(art)&&fs.existsSync(base)&&
   prior.sourceArtSha256===sha(art)&&prior.frameSha256===sha(base)&&
   fs.existsSync(path.join(root,prior.path))&&fs.existsSync(path.join(root,prior.textBase))&&
   sha(path.join(root,prior.path))===prior.sha256&&sha(path.join(root,prior.textBase))===prior.textBaseSha256&&
   ['en','it'].every(locale=>{const svg=path.join(root,'asset-sources/card-text/wind-20261201',locale,c.id+'.svg');
    return fs.existsSync(svg)&&fs.readFileSync(svg).equals(layer(c,locale));});
  const row=reusable?prior:await compose(c);if(row)rows.push(row);
  if(production)console.log(`${rows.length}/${cards.length} ${c.id} ${reusable?'reused':'rendered'}`);
 }
 if(production){
  const result={integrationDate:'2026-12-01',scope:'ten Wind weapon families, all thirty rarity fronts',cards:rows};
  fs.writeFileSync(path.join(root,'src/fleetNext/windFrontIntegration.json'),JSON.stringify(result,null,2)+'\n');
  fs.writeFileSync(path.join(root,'src/fleetNext/windCardTexts.json'),JSON.stringify(
   Object.fromEntries(cards.map(c=>[c.id,c.texts])),null,2)+'\n');
  const registryPath=path.join(root,'src/fleetNext/approvedWeaponIntegration.json');
  const registry=JSON.parse(fs.readFileSync(registryPath,'utf8'));
  const familyKinds=['air-shear','counter-vortex','air-spike','squall-pulse',
   'discard-cyclone','crosswind-push','pressure-collision','recoil-wake',
   'harmonic-pressure','venturi-collapse'];
  const kindByFamily=Object.fromEntries([...new Set(cards.map(c=>c.familyId))].map((id,i)=>[id,'wind-'+familyKinds[i]]));
  const generatedIds=new Set(rows.map(row=>row.id));
  registry.cards=registry.cards.filter(row=>!generatedIds.has(row.id));
  registry.cards.push(...rows.map(({sourceArtSha256,frameSha256,...row})=>({...row,kind:kindByFamily[row.familyId]})));
  fs.writeFileSync(registryPath,JSON.stringify(registry,null,2)+'\n');
  console.log(`Integrated ${rows.length} exact 3072x4608 Wind fronts with separate text bases`);
 }
})()
 .catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>fs.rmSync(fontConfig,{force:true}));
