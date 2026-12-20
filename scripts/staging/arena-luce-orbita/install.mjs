import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,dirname,join,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const [arg]=process.argv.slice(2);
const root=resolve(arg||'dist-staging');
if(basename(root)!=='dist-staging')throw Error('Cartella di destinazione non di collaudo.');
const local=dirname(fileURLToPath(import.meta.url));
const dest=join(root,'campagna','arena-luce');
function one(s,a,b){
 if(s.split(a).length!==2)throw Error('Arena di Luce: aggancio non univoco: '+a.slice(0,104));
 return s.replace(a,()=>b);
}
const p=join(dest,'room.js'), css=join(dest,'room.css'), enc=join(dest,'encounter3d.js');
let [room,style,encounter,fulmine]=await Promise.all([
 readFile(p,'utf8'),readFile(css,'utf8'),readFile(enc,'utf8'),readFile(join(root,'fulmine','arena','orbit.js'),'utf8'),
]);
let projection=fulmine.slice(0,fulmine.indexOf('export async function nativeOrbit('));
if(projection.length<4000)throw Error('Proiezione dell’Arena Fulmine non riconosciuta.');
projection=one(projection,'function renderer(canvas,stands,track,','export function renderer(canvas,stands,track,');
projection=one(projection,'   project(canopy,256,112,lift);','   // The open-air Luce arena has no projecting canopy.');
projection=one(projection,'const lip=point(canopy[0]),front=point(lower[0]);','const lip=point(lower[7]),front=point(lower[0]);');
projection=one(projection,'ctx.drawImage(lamps,(s-Math.floor(s))*(lamps.width-1),0,1,lamps.height,x,col.lip-length*.24,1,length);','ctx.drawImage(lamps,(s-Math.floor(s))*(lamps.width-1),0,1,lamps.height,x,col.lip-length*.24,1,length*.63);');
projection=one(projection,'bottom-165*unit,bottom+7*unit','bottom-188*unit,bottom+7*unit');
room=one(room,"name:'Ingresso occidentale',note:'Settore 1 · Luce'","name:'Juqelvessa',note:'Ingresso occidentale · Luce'");
room=one(room,"name:'Ingresso centrale',note:'Settore 5 · Luce'","name:'Lirena Vessalun',note:'Ingresso centrale · Luce'");
room=one(room,"name:'Ingresso orientale',note:'Settore 9 · Luce'","name:'Ufficiale del reattore',note:'Ingresso orientale · Luce'");
room=one(room,"const portrait=create('img','fa-speech-portrait');portrait.alt='';portrait.hidden=true;","const portrait=create('img','fa-speech-portrait');portrait.alt='';portrait.src=new URL('vamor-portrait.webp',base).href;");
room=one(room,"rest.style.top=h*0.316+(433-900*0.316)*size+'px';","rest.style.top=h*.215+(433-900*.316)*size+'px';");
room=one(room,"y:h*0.316+(510.9842-900*0.316)*size","y:h*.215+(510.9842-900*.316)*size");
room=one(room,"if(rotating)detail.textContent='Vittoria: +'","if(rotating)detail.textContent=p.note+' · Vittoria: +'");
room=one(room,"rotating?'Sfida '+p.tier.toLowerCase():p.name","rotating?p.tier+' · '+p.name:p.name");
encounter=one(encounter,'camera.setViewOffset(width,height,0,height*.184,width,height);','camera.setViewOffset(width,height,0,height*.285,width,height);');
style+=`
/* Perspective renderer: distant valley behind an independently rotating, open bowl. */
.arena-luce-native[data-proiezione=orbitale] .fa-sky{
 background-color:#91adbe;
 background-image:linear-gradient(180deg,#296baa22 0%,transparent 34%,#9fb5ad 69%,#a89475 100%),var(--luce-quiet-sky);
 background-size:100% 100%,auto 78%;
 background-repeat:no-repeat,repeat-x;
 background-position:center,calc(50% + 33% * var(--luce-parallasse,0)) 0;
}
.arena-luce-native[data-fase=rovina] .fa-orbit{filter:saturate(.58) brightness(.82)}
.arena-luce-native[data-fase=rovina] .fa-sky{filter:saturate(.67) brightness(.86)}
.arena-luce-native[data-proiezione=orbitale] button.fa-door{width:var(--luce-arena-varco-w,22%);min-width:44px}
.arena-luce-native .fa-speech:not([hidden]){display:grid;grid-template-columns:clamp(66px,22%,140px) minmax(0,1fr)}
.arena-luce-native .fa-speech-portrait{height:100%;max-height:180px;width:100%;object-fit:contain;object-position:50% 100%;align-self:end}
.arena-luce-native[data-fase=aperta] .fa-name{font-size:clamp(1rem,4.7vw,1.53rem)}
`;
await Promise.all([
 writeFile(p,room),writeFile(css,style),writeFile(enc,encounter),writeFile(join(dest,'proiezione.js'),projection),
 copyFile(join(local,'orbit.js'),join(dest,'orbit.js')),copyFile(join(local,'vamor-portrait.webp'),join(dest,'vamor-portrait.webp'))
]);
