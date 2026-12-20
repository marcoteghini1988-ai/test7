import {readFile, writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const room=join(resolve(process.argv[2]||'.'),'fulmine','torre');
const file=join(room,'scene.js'),style=join(room,'scene.css');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Torre: '+a);return s.replace(a,()=>b);};
let js=await readFile(file,'utf8');
for(const [a,b] of [
 ['Ingegnere di ricostruzione','Custode della salita'],
 ['Tecnico di conversione energetica','Tecnica del quadro'],
 ['Maestro dell’energia','Custode del segnale'],
 ['Sto serrando il raccordo alla base del condotto. Dopo il blackout ho rimesso in piedi la scala: senza questo collegamento anche la vetta resterebbe al buio.','Tengo il passaggio della scala. L’abbiamo ricostruita dopo il blackout: da qui si sale, ma non lascio passare chiunque.'],
 ['Sto misurando la corrente che sale al binocolo. Il terminale mi dice se lassù può mettere a fuoco.','Sul mio tester controllo che il condotto porti corrente alla vetta. Se salta questo quadro, lassù resta tutto al buio.'],
 ['Controllo il vetro della lanterna alla luce della finestra. In vetta, lascia che siano i tuoi occhi a decidere.','Controllo il segnale di sicurezza alla finestra. Quando questa lanterna è accesa, chi sta in vetta sa che la scala è agibile.'],
 ['Ho appena messo a fuoco il binocolo. Punta verso il retro della Cripta. Puoi provare a guardare da qui.','Da questa postazione regolo il binocolo: punta al retro della Cripta. Il forziere qui accanto è custodito da chi presidia la torre.'],
 ["const fallback=art(poses[i][1],'tf-presidio-posa');","const fallback=art(poses[i][i===0?0:1],'tf-presidio-posa');"],
 ['  album.decode().then(()=>actor.dataset.fluido=\'1\',()=>{});',"  if(i!==0)album.decode().then(()=>actor.dataset.fluido='1',()=>{});"],
 ['Serra il raccordo alla base del condotto','Presidia in piedi il passaggio per la scala'],
 ['Misura la corrente sul terminale','Legge il tester accanto al condotto'],
 ['Controlla la lanterna vicino alla finestra','Controlla il segnale alla finestra'],
 ['I tre custodi vegliano su questo baule. Il sigillo è ancora intatto.','Il forziere è custodito dagli addetti della torre. Il sigillo è ancora intatto.'],
 ])js=one(js,a,b);
js=one(js,' session=el;',` session=el;
 let frame=null,reflow=null;
 function misura(){
  try{
   frame=window.frameElement;
   const hud=frame?.ownerDocument.querySelector('.pull-home-hud .helios-thread');
   if(!frame||!hud)return;
   frame.dataset.internoImmersivo='torre';
   const sync=()=>el.style.setProperty('--tf-hud',Math.max(0,hud.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');
   reflow=new ResizeObserver(sync);reflow.observe(hud);reflow.observe(frame);sync();
  }catch{}
 }
 function libera(){reflow?.disconnect();if(frame?.dataset.internoImmersivo==='torre')delete frame.dataset.internoImmersivo;}`);
js=one(js,'  el.close();el.remove();','  libera();el.close();el.remove();');
js=one(js,' document.body.append(el);el.showModal();',' document.body.append(el);el.showModal();misura();');
await writeFile(file,js);
await writeFile(style,(await readFile(style,'utf8'))+`
/* The lookout is behind the same transparent HUD used in the city. */
.tf-room button.tf-exit{top:calc(var(--tf-hud,env(safe-area-inset-top,0px)) + 7px);bottom:auto}
.tf-room .tf-stamp,.tf-room .tf-optic-caption{top:calc(var(--tf-hud,env(safe-area-inset-top,0px)) + 13px)}
.tf-floor[data-piano="0"] .tf-presenza{--feet-x:51%;--feet-y:70%;--person-h:26cqh}
.tf-floor[data-piano="0"] .tf-presenza img.tf-presidio-posa{transform:none;transform-origin:50% 100%;animation:tf-piantato 5.2s ease-in-out infinite}
@keyframes tf-piantato{0%,100%{transform:none}52%{transform:scaleY(1.013) rotate(.65deg)}}
.tf-floor[data-piano="1"] .tf-presenza{--feet-x:62%;--feet-y:56.8%;--person-h:21.5cqh}
.tf-floor[data-piano="2"] .tf-presenza{--feet-x:61%;--feet-y:54.6%;--person-h:21.5cqh}
.tf-floor[data-piano="3"] .tf-presenza{--feet-x:63.6%;--feet-y:55.5%;--person-h:22.3cqh}
.tf-floor[data-piano="3"] .tf-baule-vetta{top:56%;left:76%;width:13%;min-height:44px}
.tf-baule-vetta img{position:absolute;inset:auto 0 0}
@media(prefers-reduced-motion:reduce){.tf-floor[data-piano="0"] .tf-presenza img.tf-presidio-posa{animation:none}}
`);
const cityAudio=join(resolve(process.argv[2]||'.'),'fulmine','suono.js');
let snd=await readFile(cityAudio,'utf8');
snd=one(snd,"if(!Audio){tasto.hidden=true;return;}","if(tasto)tasto.hidden=true;\nif(!Audio)return;\nconst preference='eclissi_muted_sfx';\nconst soundAllowed=()=>{try{return localStorage.getItem(preference)!=='true';}catch{return false;}};");
snd=one(snd,"const attivo=()=>ctx&&acceso&&presente()&&ctx.state==='running';","const attivo=()=>ctx&&acceso&&soundAllowed()&&presente()&&ctx.state==='running';");
const a=snd.indexOf('async function toggle(){'), b=snd.indexOf("app.addEventListener('fulmine:presenza'",a);
if(a<0||b<0)throw Error('Fulmine: interruttore locale da sostituire non trovato.');
snd=snd.slice(0,a)+`
function applicaPreferenza(){
 acceso=soundAllowed();
 app.dataset.audio=String(acceso);
 if(ctx)presenza();
}
function primoTocco(){
 if(!soundAllowed()||!presente())return;
 try{if(!ctx)init();applicaPreferenza();}catch{}
}
document.addEventListener('click',primoTocco,true);
document.addEventListener('visibilitychange',applicaPreferenza);
window.addEventListener('storage',e=>{if(e.key===preference||!e.key)applicaPreferenza();});
applicaPreferenza();
`+snd.slice(b);
await writeFile(cityAudio,snd);
