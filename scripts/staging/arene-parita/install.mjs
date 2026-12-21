import { access,readFile,writeFile } from 'node:fs/promises';
import { basename,join,resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const regions=['fuoco','ombra','metallo','ghiaccio','vento','terra'];
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Ancoraggio Arena non riconosciuto: '+from);
 return source.replace(from,to);
};
const box=(b,center=false)=>{
 if(!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite))return false;
 const [x,y,w,h]=b,left=center?x-w*.5:x,top=center?y-h*.5:y;
 return w>0&&h>0&&left>=0&&top>=0&&left+w<=1.00001&&top+h<=1.00001;
};
export function patchArena(source,projection,profiles,manifest) {
 const next={};
 for(const [id,p] of Object.entries(manifest)){
  if(!regions.includes(id))throw Error('Arena confermata o non giocabile fuori ambito: '+id);
  if(!new RegExp('^ '+id+':\\{boss:\\d+,mother:', 'm').test(profiles))
   throw Error('Profilo ufficiale non trovato: '+id);
  if(!p||p.image!==id+'-ambulacro.webp'||p.intro!==id+'-soglia.webp'||!Array.isArray(p.doors)||p.doors.length!==3
     ||!p.doors.every((d,i)=>box(d,true)&&(!i||d[0]>p.doors[i-1][0]))
     ||!['seats','rail','track','landscape'].every(k=>box(p[k])))
   throw Error('Tavola o ritagli prospettici non validi: '+id);
  next[id]={...p,doors:p.doors.map(([x,y,w,h])=>[x-w*.5,y-h*.5,w,h])};
 }
 if(!Object.keys(next).length)throw Error('Nessuna arena con panorama finito');
 const registry='const illustrated='+JSON.stringify(next)+';';
 if(source.includes(registry))return {source,projection};
 if(source.includes('const illustrated='))throw Error('Ripartire dal bundle originale per una nuova mappa delle arene');
 source=one(source,'const supported=new Set(Object.keys(panorami));',registry+'\nconst supported=new Set([...Object.keys(panorami),...Object.keys(illustrated)]);');
 source=one(source,' const authored=panorami[o.slug];',' const authored=panorami[o.slug], illustratedOrbit=illustrated[o.slug];');
 source=one(source,'staticView.src=authored?new URL(authored.image,base).href:o.interior;',
  'staticView.src=authored||illustratedOrbit?new URL(authored?.image??illustratedOrbit.intro,base).href:o.interior;');
 source=one(source,"  Promise.all([art(image,o.restoredInterior||o.interior),import(new URL('proiezione.js',base).href)]).then(([,m])=>{",
 "  const background=illustratedOrbit?new URL(illustratedOrbit.image,base).href:o.restoredInterior||o.interior;\n  Promise.all([art(image,background),import(new URL('proiezione.js',base).href)]).then(([,m])=>{");
 source=one(source,'   orbit=m.localOrbit(canvas,sky,image,profile,pct=>',
 '   const optics=illustratedOrbit?{...profile,...illustratedOrbit}:profile;\n   orbit=m.localOrbit(canvas,sky,image,optics,pct=>');
 source=one(source,' exit.onclick=close;boss.onclick=advance;next.onclick=advance;enter.onclick=go;door.onclick=go;',
 ` exit.onclick=close;boss.onclick=advance;next.onclick=advance;enter.onclick=go;door.onclick=go;
 // Touch activation must survive a preceding drag; keyboard/mouse retain native click.
 if(illustratedOrbit)for(const [target,action] of [[boss,advance],[door,go]]){
  let press=null,lastTouch=-Infinity;
  target.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')press={id:e.pointerId,x:e.clientX,y:e.clientY};},{signal});
  target.addEventListener('pointercancel',()=>{press=null;},{signal});
  target.addEventListener('pointerup',e=>{
   const d=press;press=null;
   if(e.pointerType!=='touch'||!d||d.id!==e.pointerId||Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||target.disabled||target.hidden)return;
   lastTouch=performance.now();action();
  },{signal});
  target.onclick=e=>{if(e.detail!==0&&performance.now()-lastTouch<550)return;action();};
 }`);
 projection=one(projection,'const d=c(520,480);d.save();d.beginPath();(p.boss===3?waterOutline:shape).forEach(([x,y],j)=>j?d.lineTo(x,y):d.moveTo(x,y));d.closePath();d.clip();',
 `const d=c(520,480);d.save();d.beginPath();
  if(p.doors){ // Keep the illustrated arch and its two stone feet, not the rectangular source crop.
   d.moveTo(72,455);d.lineTo(72,415);d.lineTo(84,415);d.lineTo(84,263);
   d.bezierCurveTo(84,183,162,136,260,134);
   d.bezierCurveTo(357,136,436,183,436,263);
   d.lineTo(436,415);d.lineTo(448,415);d.lineTo(448,455);
  }else (p.boss===3?waterOutline:shape).forEach(([x,y],j)=>j?d.lineTo(x,y):d.moveTo(x,y));
  d.closePath();d.clip();`);
 projection=one(projection,'cut(d,image,p.gate,[65,134,390,320]);','cut(d,image,p.doors?.[i]??p.gate,[65,134,390,320]);');
 return {source,projection};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const dir=resolve(process.argv[2]||'dist-staging');
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||!['dist-stage','dist-staging'].includes(basename(dir)))throw Error('Solo nel gioco di collaudo.');
 const folder=join(dir,'campagna','arene-elementali'),target=join(folder,'room.js'),linear=join(folder,'proiezione.js');
 const profiles=await readFile(join(folder,'profili.js'),'utf8');
 const manifest=JSON.parse(await readFile(resolve(process.argv[3]||join(folder,'panorami.json')),'utf8'));
 for(const p of Object.values(manifest))for(const file of [p.image,p.intro])await access(join(folder,basename(file)));
 const source=await readFile(target,'utf8'),projection=await readFile(linear,'utf8');
 const result=patchArena(source,projection,profiles,manifest);
 if(source!==result.source)await writeFile(target,result.source);
 if(projection!==result.projection)await writeFile(linear,result.projection);
}
