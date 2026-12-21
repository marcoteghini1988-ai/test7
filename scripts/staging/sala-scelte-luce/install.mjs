import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,join,basename} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const out=resolve(process.argv[2]||'dist-staging'),here=fileURLToPath(new URL('.',import.meta.url));
if(basename(out)!=='dist-staging')throw Error('Cartella collaudo richiesta.');
const R=(...p)=>join(out,...p), room=R('campagna','scelte-luce'), ful=R('fulmine','decisioni');
const one=(source,oldText,newText,label=oldText)=>{
 if(source.split(oldText).length!==2)throw Error('Sala delle Scelte: aggancio non univoco: '+label);
 return source.replace(oldText,()=>newText);
};
await mkdir(room,{recursive:true});
const extra=await readFile(join(here,'scelte.css'),'utf8');
const below=await readFile(join(here,'sotterraneo.js'),'utf8'), belowCSS=await readFile(join(here,'sotterraneo.css'),'utf8');
const frames=await readFile(join(here,'fotogrammi.css'),'utf8');
const geometry=JSON.parse(await readFile(join(here,'posizioni.json'),'utf8'));
let s=await readFile(join(ful,'scene.js'),'utf8'), style=await readFile(join(ful,'scene.css'),'utf8');
s=s.replaceAll('Stanza delle decisioni','Sala delle Scelte')
 .replaceAll('fulmine:presenza','luce:presenza').replaceAll("internoImmersivo='decisioni'","internoImmersivo='scelte-luce'")
 .replaceAll("internoImmersivo==='decisioni'","internoImmersivo==='scelte-luce'")
 .replaceAll('eclissi.collaudo.fulmine.decisioni.amici.v1','eclissi.collaudo.luce.decisioni.amici.v1')
 .replaceAll('eclissi.collaudo.fulmine.frammento-quarto.v1','eclissi.collaudo.luce.frammento-quarto.v1')
 .replaceAll('Crediti Fulmine','Crediti Luce').replaceAll('Pacchetto Fulmine','Pacchetto Luce').replaceAll('Risorsa Fulmine','Energia Luce')
 .replaceAll('carta comune Fulmine','carta comune Luce')
 .replaceAll("new URL('../frammento/'+file+'.ogg'","new URL('../../fulmine/frammento/'+file+'.ogg'")
 .replaceAll("new URL('lucchetto-'+file+'.webp'","new URL('../../fulmine/decisioni/lucchetto-'+file+'.webp'")
 .replaceAll("new URL('../frammento/quarta-frammento.webp'","new URL('../prismi/prisma-speciale.svg'")
 .replaceAll('frammento speciale a due punte','frammento speciale di Luce')
 .replaceAll('Frammento speciale di Fulmine a due punte','Frammento speciale di Luce')
 .replaceAll('Quarto frammento già raccolto.','Frammento speciale già raccolto.')
 .replaceAll('Raccogli il quarto frammento','Raccogli il frammento speciale')
 .replaceAll('La serratura speciale custodisce un pacchetto da sette carte.','Il frammento combacia con il quarto incavo della Camera dei Quattro Riflessi.')
 .replaceAll('Chiedi aiuto · Simula un amico','Simula l’aiuto di un amico')
 .replaceAll('Ricomincia prova','Azzera gli aiuti simulati');
s=one(s,"'use strict';","'use strict';\nif(window.__eclissiStageStorage!==true)return;");
s=one(s,"const letters=['F','U','L'], positions=[[174,1012,203,174],[404,1058,220,155],[665,977,151,217]];",`const positions=${JSON.stringify(geometry.chests)};
function playerLetters(){
 const key='eclissi.collaudo.luce.decisioni.lettere.v1';
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ';
 try{
  const saved=localStorage.getItem(key);
  if(saved&&/^[A-HJ-NP-Z]{3}$/.test(saved))return [...saved];
  const sample=new Uint8Array(3);crypto.getRandomValues(sample);
  const combo=Array.from(sample,n=>alphabet[n%alphabet.length]);
  localStorage.setItem(key,combo.join(''));return combo;
 }catch{return ['L','U','C'];}
}`);
s=one(s,"const el=node('dialog','fd-room');el.setAttribute('aria-label','Sala delle Scelte');","const el=node('dialog','fd-room');el.dataset.luceScelte='';el.setAttribute('aria-label','Sala delle Scelte');\n  const letters=playerLetters();");
s=one(s,"const hatch=pos(button('',showLock,'fd-hatch'),[627,893,242,76]);","const hatch=pos(button('',showLock,'fd-hatch'),"+JSON.stringify(geometry.hatch)+");");
s=one(s,"  const hatchMark=node('span','fd-hatch-mark');hatch.append(hatchMark);","  const hatchHit=node('span','fd-hatch-hit');hatchHit.setAttribute('aria-hidden','true');hatch.append(hatchHit);\n  const hatchMark=node('span','fd-hatch-mark');hatch.append(hatchMark);");
s=one(s,"w/696","w/858",'inquadratura mobile');
s=one(s,"((h-height)*.59)","((h-height)*.44)",'raccordo latitudine');
s=one(s,"window.FulmineDecisioni=Object.freeze({open});","window.LuceScelte=Object.freeze({open,get opened(){return !!dialog?.open;}});");
s=one(s,"if(s.unlocked){reveal();return;}","if(s.unlocked){void descend();return;}");
s=one(s,"timer=setTimeout(()=>{if(!closing)reveal();},reduced?30:580);","clearPanel();hatch.focus();status.textContent='Botola aperta. Tocca l’apertura per scendere.';");
const revealStart=s.indexOf('  function reveal(){');const revealEnd=s.indexOf('  function close(){',revealStart);
if(revealStart<0||revealEnd<=revealStart)throw Error('Sala: funzione botola non trovata');
s=s.slice(0,revealStart)+below+'\n'+s.slice(revealEnd);
s=one(s,"if(mode==='depositing'||mode==='unlocking')return;","if(mode==='depositing'||mode==='unlocking'||mode==='descend'||mode==='ascend')return;if(mode==='underground'){ascend();return;}");
s=one(s,"hatchMark.textContent=s.unlocked?'Botola aperta':'';","hatchMark.textContent=s.unlocked?'Scendi':'';");
s=one(s,"s.unlocked?'Botola aperta':'Lucchetto della botola'","s.unlocked?'Scendi dalla botola':'Lucchetto della botola'");
s=s.replaceAll('fd-','lsc-');
style=(style+'\n'+extra+'\n'+belowCSS+'\n'+frames).replaceAll('fd-','lsc-');
let t=await readFile(R('campagna','territorio.js'),'utf8');
t=one(t," function inspect(it){",` function inspect(it){`);
t=one(t,"   if(it.role==='production'&&window.CampagnaCentrale?.open({",`   if(slug==='luce'&&it.id==='salvage'&&window.LuceScelte){
     if(!restored.has(it.id)&&!officinaStage?.staged){say('Prima restaura la Sala delle Scelte.');return;}
     void window.LuceScelte.open({onClose:()=>{sceneToMap();choose('building',it.id,true,false);},onError:()=>say('Non riesco ad aprire la Sala delle Scelte. Riprova.')}).then(opened=>{
       if(!opened||!window.LuceScelte.opened)return;
       room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
       jade.hide();stage.hidden=true;plate.hidden=true;
     });
     return;
   }
   if(it.role==='production'&&window.CampagnaCentrale?.open({`);
t=one(t,"     const luceCentral=central&&slug==='luce';","     const luceCentral=central&&slug==='luce',scelte=slug==='luce'&&it.id==='salvage';");
t=one(t,"text(caption,luceCentral?","text(caption,scelte?(done?'Restaurato · Sala delle Scelte':'Sala delle Scelte · in rovina'):luceCentral?");
t=one(t,"kind:arena||(it.role==='shop'", "kind:arena||scelte||(it.role==='shop'");
const ti=R('campagna','territorio.html');
let html=await readFile(ti,'utf8');
html=one(html,'</head>','<link rel="stylesheet" href="./scelte-luce/scene.css"><script defer src="./scelte-luce/scene.js"></script></head>');
const cc=R('campagna','citta','luce','city.json');
let cfg=JSON.parse(await readFile(cc,'utf8'));
const salvage=cfg.landmarks.find(x=>x.id==='salvage');if(!salvage)throw Error('Cantiere di Luce non trovato.');
salvage.name='Sala delle Scelte';salvage.description='Tre bauli, tre lettere e una botola chiusa. Qui si trova il frammento speciale di Luce.';
await Promise.all([
 writeFile(join(room,'scene.js'),s),writeFile(join(room,'scene.css'),style),copyFile(join(here,'stanza.webp'),join(room,'stanza.webp')),copyFile(join(here,'sotterraneo.webp'),join(room,'sotterraneo.webp')),
 ...['imbocco.webp','lastra.webp'].map(file=>copyFile(join(here,file),join(room,file))),
 writeFile(R('campagna','territorio.js'),t),writeFile(ti,html),writeFile(cc,JSON.stringify(cfg,null,2)+'\n')
]);
console.log('Collaudo Luce: Sala delle Scelte installata.');
