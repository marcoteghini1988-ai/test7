import {readFile,writeFile,copyFile,access} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo build di collaudo.');
const room=join(resolve(process.argv[2]||'.'),'fulmine','torre');
const js=join(room,'scene.js'),css=join(room,'scene.css');
const assets=['lavoro-1','lavoro-2','lavoro-3','vetta-riposo','vetta-lavoro','vetta-ritratto','riposo-1','riposo-2','riposo-3'];
await Promise.all(assets.map(n=>access(new URL('./art/'+n+'.webp',import.meta.url))));
let s=await readFile(js,'utf8');
const one=(before,after)=>{if(s.split(before).length!==2)throw Error('Torre: '+before.slice(0,125));s=s.replace(before,after);};
one("{art:'vetta-scala-sinistra',floor:'Vetta',keeper:'',lines:''}", "{art:'vetta-scala-sinistra',floor:'Vetta',keeper:'Addetta all’osservatorio',portrait:'vetta-ritratto',lines:'Ho appena messo a fuoco il binocolo. Punta verso il retro della Cripta. Puoi provare a guardare da qui.'}");
one("const preload=[...rooms.map(x=>x.art),'cripta-retro',...rooms.slice(0,3).map(x=>x.portrait),...(figures?rooms.slice(0,3).map(x=>x.figure):[])].map(name=>{",
    "const poses=rooms.map((room,i)=>i===3?['vetta-riposo','vetta-lavoro']:['riposo-'+(i+1),'lavoro-'+(i+1)]);\nconst preload=[...rooms.map(x=>x.art),'cripta-retro',...rooms.map(x=>x.portrait),...poses.flat()].map(name=>{");
one("  if(figures&&i<3)panel.append(art(room.figure,'tf-custode'));",`  const actor=button('tf-presenza','Parla: '+room.keeper);
  const rest=art(poses[i][0],'tf-riposo'),working=art(poses[i][1],'tf-azione');
  actor.setAttribute('aria-expanded','false');
  actor.append(rest,working);
  actor.addEventListener('click',()=>{if(!inOptic&&!ended&&i===floor)setSpeech(!speechOpen);});
  Promise.all([rest.decode(),working.decode()]).then(()=>actor.dataset.pronto='1',()=>{});
  panel.append(actor);`);
one(" const speech=create('figure','tf-speech');\n const speaker=create('figcaption','');\n const quote=create('blockquote','');\n const portrait=art(rooms[0].portrait,'tf-portrait');\n speech.append(portrait,speaker,quote);el.append(speech);",` const speech=create('section','fa-speech tf-vignetta');speech.setAttribute('aria-label','Dialogo della Torre');
 const speaker=create('h3','');
 const quote=create('p','fa-quote');quote.setAttribute('aria-live','polite');
 const portrait=art(rooms[0].portrait,'fa-speech-portrait');
 const copy=create('div','fa-speech-copy'), next=button('fa-speech-next tf-avanti jade-key','Continua','Continua');
 next.addEventListener('click',()=>setSpeech(false));
 copy.append(speaker,quote,next);speech.append(portrait,copy);el.append(speech);`);
one("  speechOpen=true;","  speechOpen=floor!==rooms.length-1;");
one("  speech.hidden=!room.keeper;listen.hidden=!room.keeper;sight.hidden=!!room.keeper;\n  listen.setAttribute('aria-expanded','true');title.textContent=room.floor;",
    "  listen.hidden=!room.keeper;sight.hidden=floor!==rooms.length-1;\n  setSpeech(speechOpen);title.textContent=room.floor;");
one(" listen.addEventListener('click',()=>{\n  speechOpen=!speechOpen;speech.hidden=!speechOpen;\n  listen.setAttribute('aria-expanded',String(speechOpen));\n });",
    " function setSpeech(value){speechOpen=value;speech.hidden=!value;listen.hidden=value||!rooms[floor].keeper;listen.setAttribute('aria-expanded',String(value));floors[floor].querySelector('.tf-presenza')?.setAttribute('aria-expanded',String(value));}\n listen.addEventListener('click',()=>setSpeech(!speechOpen));");
if(s.includes('return;gesture='))one("if(inOptic||!e.isPrimary||e.button!==0)return;gesture=", "if(inOptic||!e.isPrimary||e.button!==0||e.target.closest?.('button'))return;gesture=");
const shared=join(room,'..','comandi-home.css');
let commands=await readFile(shared,'utf8');
if(!commands.includes('.fa-room button.jade-key'))throw Error('Grafica pulsanti ufficiali mancante');
commands=commands.replaceAll(':root .fa-room button.jade-key', ':root :is(.fa-room button.jade-key,.tf-room button.tf-avanti)');
const style=await readFile(new URL('./attivita.css',import.meta.url),'utf8');
await Promise.all([writeFile(shared,commands),writeFile(js,s),writeFile(css,(await readFile(css,'utf8'))+'\n'+style),...assets.map(n=>copyFile(new URL('./art/'+n+'.webp',import.meta.url),join(room,n+'.webp')))]);
