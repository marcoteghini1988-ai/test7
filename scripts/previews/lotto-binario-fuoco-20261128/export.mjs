// This exported study uses combat events; it is not a StackBlitz match capture.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {fireOverloadCases as batchCases} from './sequence.mjs';
import {drawFireOverloadReview as drawBatchReview} from './visuals.mjs';
import {fireOverloadDuration as batchDuration,fireOverloadTimeline as batchTimeline,fireOverloadFramePlan as batchFramePlan} from '../../../src/fireOverloadSpec.js';
import {fireOverloadAudioCues as batchAudioCues,synthesizeFireOverloadAudio as synthesizeBatchAudio} from '../../../src/fireOverloadAudio.js';
import {cardWords} from './card-text.mjs';
import {overloadFlightPoint} from '../../../src/fireOverloadRenderer.js';
const require=createRequire(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||path.resolve('node_modules'),'../package.json')),sharp=require('sharp'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas'),{build}=createRequire(import.meta.url)('esbuild');
const root=path.resolve('.'),out=path.resolve(process.argv[2]),manifest=JSON.parse(fs.readFileSync(path.join(out,'manifest-carte.json'))),cases=batchCases(),assets={cards:{},hulls:{}},embedded={};
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','Eclissi Preview');
async function asset(key,file,size){
 const bytes=await sharp(file).resize(...size,{fit:'inside'}).png().toBuffer();embedded[key]='data:image/png;base64,'+bytes.toString('base64');if(key.startsWith('base:'))return;
 const im=await loadImage(bytes);if(key.startsWith('card:'))assets.cards[key.slice(5)]=im;else if(key.startsWith('hull:'))assets.hulls[key.slice(5)]=im;else assets[key]=im;
}
await asset('arena',path.join(root,'public/assets/mathduel/arena_titanio_9x16.webp'),[900,1600]);
await asset('defense',path.join(root,'docs/riferimenti-carte/adesivi-slot-2026-11-24/categorie/difesa.png'),[100,100]);
await asset('energy',path.join(root,'docs/riferimenti-carte/adesivi-slot-2026-11-24/elementi/fuoco.png'),[100,100]);
for(const c of manifest.cards){await asset('card:'+c.id,path.join(out,'carte-hd',c.id+'.png'),[520,780]);await asset('base:'+c.id,path.join(out,'basi-senza-testo',c.id+'.png'),[620,930]);}
const models=new Set(cases.flatMap(s=>Object.values(s.initial.sides).flatMap(side=>[side.ships[0].id,...side.escorts.map(e=>e.shipModelId)])));
for(const who of ['A','B'])for(const id of models){const base=path.join(root,'public/assets/mathfleet/views',who==='A'?'player_to_enemy':'enemy_to_player',id+'_complete');await asset('hull:'+who+':'+id,fs.existsSync(base+'.png')?base+'.png':base+'.webp',[400,400]);}
const miniSide=s=>({ships:s.ships.map(x=>({id:x.id,hp:x.hp,maxHp:x.maxHp})),escorts:s.escorts.map(x=>({id:x.id,shipModelId:x.shipModelId,hp:x.hp,maxHp:x.maxHp,destroyed:x.destroyed})),energyPile:s.energyPile,machines:s.machines.map(m=>({id:m.id,sourceCardId:m.sourceCardId,slot:m.slot,hp:m.hp,destroyed:m.destroyed,untilPly:m.untilPly}))});
const miniBattle=b=>({ply:b.ply,sides:{A:miniSide(b.sides.A),B:miniSide(b.sides.B)}});
const data={defaultLocale:'en',assets:embedded,cases:cases.map(s=>({...s,initial:miniBattle(s.initial),frames:s.frames.map(f=>({...f,initial:miniBattle(f.initial),battle:undefined}))})),cards:manifest.cards.map(c=>({id:c.id,names:{en:cardWords(c,'en').name,it:cardWords(c,'it').name},text:Object.fromEntries(['en','it'].map(l=>[l,fs.readFileSync(path.join(out,'livelli-testo',l,c.id+'.svg'),'utf8')]))}))};
const bundle=await build({entryPoints:[path.join(root,'scripts/previews/lotto-binario-fuoco-20261128/browser.mjs')],bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,write:false});
const font=fs.readFileSync(path.join(root,'docs/riferimenti-carte/font/EclissiVettore-Regular.ttf')).toString('base64');
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Eclissi Stellare — six weapon previews</title><style>@font-face{font-family:'Eclissi Vettore';src:url(data:font/ttf;base64,${font}) format('truetype')}*{box-sizing:border-box}body{margin:0;background:#07101b;color:#e4f1fc;font:15px system-ui}main{max-width:1480px;margin:auto;padding:20px}h1{margin:0 0 8px;font-size:25px}p{line-height:1.5;color:#bfd2e6}.layout{display:grid;grid-template-columns:minmax(280px,430px) 1fr;gap:22px}canvas{width:100%;display:block;border-radius:12px}button,select{font:inherit;padding:9px;border-radius:8px;background:#153047;color:#f1f8ff;border:1px solid #658096;margin:4px;max-width:100%}button{cursor:pointer}label{display:inline-block;margin:8px;font-size:13px}#cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.face{position:relative;aspect-ratio:2/3}.face>img{width:100%;height:100%;display:block}.words,.words>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#seek{width:100%}.badge{color:#f3d195;font-size:12px}@media(max-width:1000px){.layout{grid-template-columns:1fr}canvas{max-width:430px;margin:auto}#cards{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:550px){#cards{grid-template-columns:1fr}article{max-width:430px;margin:auto}}</style><main><div class="badge">SIX FRONTS FOR REVIEW · EFFECTS FOLLOW COMBAT EVENTS</div><h1>Binary · Thermophagic Coupler · Crucible Howitzer</h1><p>Six English card fronts and ${cases.length} combat-event sequences. Effect study; not a StackBlitz match recording.</p><div class="layout"><section><canvas width="900" height="1600" aria-label="Effect preview"></canvas><input id="seek" type="range" min="0" max="15600" step="10" value="0" aria-label="Animation position"></section><section><select id="case" aria-label="Scenario"></select><div><button id="play">Play from start</button><button id="pause">Pause</button></div><label><input id="mute" type="checkbox">Muted</label><label>Volume <input id="volume" type="range" min="0" max="1" step=".05" value=".7"></label><label><input id="haptic" type="checkbox">Haptics, if supported</label><p>Binary: a broad twin-lobed plasma impulse and pressure burst. Coupler: a fast thermal needle with event-driven return ribbons. Howitzer: a solid arcing shell, rotating jacket and casing debris. Contact, sound and haptics follow the same real events.</p><label>Card language <select id="locale"><option value="en">English</option><option value="it">Italiano</option></select></label><div id="cards"></div><p>Changing card language replaces the text layer. Physical haptics require a compatible phone test.</p></section></div></main><script>window.FIRE_OVERLOAD_REVIEW=${JSON.stringify(data).replaceAll('<','\\u003c')}</script><script type="module">${bundle.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></html>`;
fs.writeFileSync(path.join(out,'sei-armi-anteprima-interattiva.html'),html);
const gridWidth=2160,cellWidth=720,cellHeight=1080;
await sharp({create:{width:gridWidth,height:2160,channels:4,background:'#07101b'}}).composite(await Promise.all(manifest.cards.map(async(c,i)=>({input:await sharp(path.join(out,'carte-hd',c.id+'.png')).resize(cellWidth,cellHeight).toBuffer(),left:i%3*cellWidth,top:Math.floor(i/3)*cellHeight})))).png().toFile(path.join(out,'sei-carte-fronti-completi.png'));
for(const c of manifest.cards)await sharp(path.join(out,'carte-hd',c.id+'.png')).resize(900,1350).png().toFile(path.join(out,c.slug+'-anteprima.png'));
const report={status:'PREVIEW_ONLY_AWAITING_CARD_APPROVAL',directionsApproved:true,frontsApproved:false,inGame:false,actualBattleRecording:false,physicalHapticsVerified:false,defaultLocale:'en',effectRevision:2,
 numericSource:'WEAPON_NEAR_FINAL_VALUES for card nominal values; actual events retain combat modifiers, cover and defenses.',
 cases:cases.map(s=>({cardId:s.cardId,rarity:s.rarity,who:s.who,mode:s.mode,supportCount:s.supportCount,charges:s.charges,expiration:s.expiration,
  turns:s.frames.map(f=>({stage:f.stage,events:[...f.betweenEvents,...f.events],plan:batchFramePlan(f,s)})),audioHaptics:batchAudioCues(s)}))};
const canvas=createCanvas(720,1280),ctx=canvas.getContext('2d');ctx.scale(1.6,1.6);
// Compare every actual variant at its own native flight/impact time.
const comparison=createCanvas(1440,970),detail=comparison.getContext('2d');
detail.fillStyle='#07101b';detail.fillRect(0,0,1440,970);
detail.font='bold 30px "Eclissi Preview"';detail.fillStyle='#ecf4fc';detail.fillText('SIX FIRE WEAPONS — FLIGHT / CONTACT',28,44);
detail.font='16px "Eclissi Preview"';detail.fillStyle='#b8cbdc';detail.fillText('English card fronts · real combat events · enlarged details · effect revision 2',28,76);
const rarityEn={Rara:'RARE',Epica:'EPIC',Leggendaria:'LEGENDARY'};
for(const [i,c]of manifest.cards.entries()){
 const s=cases.find(s=>s.cardId===c.id&&s.mode==='normal'&&s.who==='A'&&!s.withCoupler);
 const rows=batchTimeline(s),row=c.kind==='binary'?rows.at(-1):rows[0],hit=row.plan.hits.find(h=>h.cardId===c.id);
 const x=i%3*480,y=110+Math.floor(i/3)*420;
 detail.fillStyle='#102131';detail.fillRect(x+12,y,456,400);
 detail.drawImage(assets.cards[c.id],x+28,y+16,48,72);
 detail.fillStyle='#e7f0fa';detail.font='bold 17px "Eclissi Preview"';
 const words=cardWords(c,'en').name.split(' ');let line='',lines=[];
 for(const word of words){const test=line?line+' '+word:word;if(detail.measureText(test).width>350){lines.push(line);line=word;}else line=test;}lines.push(line);
 lines.forEach((t,n)=>detail.fillText(t,x+90,y+32+n*22));
 detail.fillStyle='#f5c98f';detail.font='14px "Eclissi Preview"';detail.fillText(rarityEn[c.rarity],x+90,y+85);
 const target={x:225,y:235},flightAt=hit.launchAt+hit.flightMs*.57,projectile=overloadFlightPoint(hit,hit.flightMs*.57,target);
 for(const [column,ms,point,title]of [[0,flightAt,projectile,'FLIGHT'],[1,hit.impactAt+65,target,'CONTACT']]){
  drawBatchReview(ctx,s,row.start+ms,assets);
  const crop=190,sx=Math.max(0,Math.min(720-crop,point.x*1.6-crop/2)),sy=Math.max(0,Math.min(1280-crop,point.y*1.6-crop/2));
  detail.drawImage(canvas,sx,sy,crop,crop,x+28+column*222,y+123,202,202);
  detail.fillStyle='#a9c7df';detail.font='14px "Eclissi Preview"';detail.fillText(title,x+28+column*222,y+112);
 }
 detail.fillStyle='#e1c39c';detail.font='14px "Eclissi Preview"';
 const note=c.kind==='binary'?'Twin-lobed plasma · pressure burst':c.kind==='coupler'?(c.tier===3?'Faceted needle · three return ribbons':'Thermal needle · single return ribbon'):(c.tier===1?'Solid shell · bronze casing':c.tier===2?'Rotating shell jacket · silver fins':'Stabilized shell · prismatic fins');
 detail.fillText(note,x+28,y+355);detail.fillStyle='#91acc0';detail.fillText(c.kind==='coupler'?'Returns only on actual charge/heal events':c.kind==='binary'?'Five own turns · actual final targets':'One capsule · one target · no Burn',x+28,y+380);
}
fs.writeFileSync(path.join(out,'Fire_Effects_Comparison_EN.png'),comparison.toBuffer('image/png'));
await sharp(path.join(out,'sei-carte-fronti-completi.png')).resize(1440,1440).png().toFile(path.join(out,'Six_Fire_Cards_EN.png'));
if(!process.argv.includes('--stills')){
 const normal=(kind,rarity)=>cases.find(s=>s.kind===kind&&s.rarity===rarity&&s.mode==='normal'&&s.who==='A'&&!s.withCoupler);
 const chosen=[normal('binary','Leggendaria'),normal('coupler','Epica'),normal('coupler','Leggendaria'),...['Rara','Epica','Leggendaria'].map(r=>normal('howitzer',r)),cases.find(s=>s.kind==='howitzer'&&s.rarity==='Leggendaria'&&s.who==='B'),cases.find(s=>s.kind==='howitzer'&&s.rarity==='Epica'&&s.mode==='defense')];
 const fps=30,silent=path.join(out,'sei-armi-silent.mp4'),encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size','720x1280','-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-threads','2','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',silent],{stdio:['pipe','ignore','inherit']});
 let totalSeconds=0;const cues=[];
 for(const [index,s]of chosen.entries()){
  const seconds=batchDuration(s)/1000,frameCount=Math.round(fps*seconds);
  for(let n=0;n<frameCount;n++){drawBatchReview(ctx,s,n*1000/fps,assets);const px=ctx.getImageData(0,0,720,1280).data;if(!encoder.stdin.write(Buffer.from(px.buffer,px.byteOffset,px.byteLength)))await once(encoder.stdin,'drain');}
  cues.push(...batchAudioCues(s).map(c=>({...c,at:c.at+totalSeconds})));totalSeconds+=frameCount/fps;
  console.log(JSON.stringify({rendered:index+1,total:chosen.length,kind:s.kind,rarity:s.rarity,mode:s.mode,who:s.who}));
 }
 encoder.stdin.end();const [code]=await once(encoder,'close');if(code)throw Error('Encoder failed: '+code);
 const audio=synthesizeBatchAudio(cues,totalSeconds),length=audio.channels[0].length,wav=Buffer.alloc(44+length*4);
 wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);wav.writeUInt32LE(audio.sampleRate,24);wav.writeUInt32LE(audio.sampleRate*4,28);wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(length*4,40);
 let peak=0;for(let i=0;i<length;i++)for(let ch=0;ch<2;ch++){const v=audio.channels[ch][i];peak=Math.max(peak,Math.abs(v));wav.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),44+i*4+ch*2);}
 const wavPath=path.join(out,'sei-armi-audio.wav');fs.writeFileSync(wavPath,wav);
 const video=path.join(out,'sei-armi-studio-effetti-con-audio.mp4'),mux=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',silent,'-i',wavPath,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',video],{stdio:'inherit'});if(mux.status)throw Error('Mux failed');
 report.video={file:path.basename(video),duration:totalSeconds,width:720,height:1280,fps,audioChannels:2,audioPeak:peak,actualBattleRecording:false};
}
fs.writeFileSync(path.join(out,'verifica-effetti.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({cases:cases.length,video:report.video,html:true,fronts:manifest.cards.length}));
