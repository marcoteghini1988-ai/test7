import {readFile,mkdir,cp,copyFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Arena di Acqua: solo collaudo.');
const out=resolve(process.argv[2]||'dist-staging'),camp=join(out,'campagna'),dest=join(camp,'arene-elementali');
const local=name=>new URL('./'+name,import.meta.url);
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Arena di Acqua: aggancio non univoco '+a.slice(0,110));return s.replace(a,()=>b);};
const f=join(dest,'acqua-room.js'),c=join(dest,'acqua-room.css'),profiles=join(dest,'acqua-profili.js'),htmlFile=join(camp,'territorio.html');
let [js,profile,html]=await Promise.all([local('native-room.js'),local('native-profili.js'),htmlFile].map(x=>readFile(x,'utf8')));
js=one(js,"acqua:{image:'acqua-ambulacro.webp',doors:[[.09,.508,.102,.168],[.50,.457,.128,.168],[.909,.507,.103,.168]]}","acqua:{image:'acqua-r2/soglia.webp'}");
js=one(js,"const el=node('dialog','fa-room arena-elementare-native');el.setAttribute('aria-label',o.title);","const el=node('dialog','fa-room arena-elementare-native arena-acqua-nativa');el.setAttribute('aria-label',o.title);");
const from=js.indexOf(' const draw=(settled=true)=>{'),to=js.indexOf(' function resize(){',from);
if(from<0||to<0)throw Error('Arena di Acqua: disegno non trovato');
js=js.slice(0,from)+" const draw=(settled=true)=>{orbit?.(position,settled);};\n"+js.slice(to);
const l=js.indexOf(' function loadOrbit(){'),r=js.indexOf(' function refresh(){',l);
if(l<0||r<0)throw Error('Arena di Acqua: caricamento non trovato');
js=js.slice(0,l)+` function loadOrbit(){
  if(orbitLoading||signal.aborted)return;
  orbitLoading=true;
  import(new URL('orbit-acqua.mjs',base).href).then(m=>m.acquaOrbit(canvas,sky,base,pct=>{
   if(phase()==='aperta')hitbox(door,pct);
  })).then(paint=>{
   if(signal.aborted)return;
   orbit=paint;refresh();resize();
  }).catch(()=>{if(!signal.aborted){notice='La visuale a rotazione non si è caricata. Riapri l’Arena per riprovare.';refresh();}});
 }
`+js.slice(r);
js=one(js,'const ready=!!orbit||!!authored;','const ready=!!orbit;');
js=one(js,'staticView.hidden=!authored&&duels&&!!orbit;','staticView.hidden=duels&&!!orbit;');
js=one(js,'if(!drag&&(authored||duels&&orbit))draw();','if(duels&&orbit&&!drag)draw();');
js=one(js,"if(phase()!=='aperta'||!authored&&!orbit){block();return;}\n  if(authored)target=clamp(target,0,2);","if(phase()!=='aperta'||!orbit){block();return;}");
js=js.replaceAll("phase()!=='aperta'||!authored&&!orbit","phase()!=='aperta'||!orbit");
js=one(js,"const boss=btn('fa-boss-hit','Parla con '+o.boss.name),door=btn('fa-door','Ingresso');el.append(boss,door);","const boss=btn('fa-boss-hit','Parla con '+o.boss.name),door=btn('fa-door','Ingresso'),plate=node('span','fa-door-name');door.append(plate);el.append(boss,door);");
js=one(js,"tier.textContent=entry.name;\n  prize.textContent='Vittoria: +'+entry.amount+' Crediti '+o.element;","tier.textContent=entry.name;\n  prize.textContent='Vittoria: +'+entry.amount+' Crediti '+o.element+', entro la capienza del deposito.';\n  enter.textContent='Sfida '+entry.name.toLowerCase();enter.setAttribute('aria-label',enter.textContent);\n  for(const [key,value] of [['role','slider'],['aria-valuemin','1'],['aria-valuemax','3'],['aria-valuenow',String(selected+1)],['aria-valuetext',entry.name]]){if(duels)viewport.setAttribute(key,value);else viewport.removeAttribute(key);}");
js=one(js,"function firedLabel(){door.setAttribute('aria-label','Ingresso '+entries[selected].name.toLowerCase());}","function firedLabel(){const name=entries[selected].name;door.setAttribute('aria-label','Ingresso '+name.toLowerCase());plate.textContent=name;}");
js=one(js,"el.addEventListener('cancel',e=>{e.preventDefault();if(line<0)close();},{signal});","const escape=e=>{e.preventDefault();e.stopPropagation();if(line<0)close();};\n el.addEventListener('cancel',escape,{signal});\n el.addEventListener('keydown',e=>{if(e.key==='Escape')escape(e);},{signal});");
// Keep real boss models, battle request, idempotent native settlement and gating.
// The foreground stage anchor will be aligned against the authored base image.
profile=one(profile,"mother:'C02', feet:[.463,.605],height:.085","mother:'C02', feet:[.469,.622],height:.101");
// Wrap only the Acqua branch; others retain their registered native implementations.
js=one(js,"window.CampagnaArena=Object.freeze({open,refresh:()=>render?.(),get opened(){return !!dialog?.isConnected;}});",`const prior=window.CampagnaArena;
window.CampagnaArena=Object.freeze({
 open:o=>o?.slug==='acqua'?open(o):prior?.open(o),
 refresh:()=>{if(dialog?.isConnected)render?.();else prior?.refresh();},
 get opened(){return !!dialog?.isConnected||!!prior?.opened;}
});`);
js=one(js,"new URL('profili.js',base)","new URL('acqua-profili.js',base)");
const css=await readFile(local('room-addon.css'),'utf8');
if(!html.includes('</head>')||!html.includes('./arene-elementali/room.js'))throw Error('Arena di Acqua: struttura pagina non trovata.');
html=one(html,'</head>','<link rel="stylesheet" href="./arene-elementali/acqua-room.css"><script defer src="./arene-elementali/acqua-room.js"></script></head>');
await mkdir(join(dest,'acqua-r2'),{recursive:true});
await Promise.all([writeFile(f,js),writeFile(c,css),writeFile(profiles,profile),writeFile(htmlFile,html),copyFile(local('orbit-acqua.mjs'),join(dest,'orbit-acqua.mjs')),cp(local('arte/'),join(dest,'acqua-r2'),{recursive:true})]);
