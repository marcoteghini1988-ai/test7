import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const room=join(resolve(process.argv[2]||'.'),'fulmine','torre');
const js=join(room,'scene.js'),css=join(room,'scene.css');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Movimenti Torre: '+a.slice(0,125));return s.replace(a,()=>b);};
let s=await readFile(js,'utf8');
s=one(s,"  const rest=art(poses[i][0],'tf-riposo'),working=art(poses[i][1],'tf-azione');\n  actor.setAttribute('aria-expanded','false');\n  actor.append(rest,working);",`  const fallback=art(poses[i][1],'tf-presidio-posa');
  const album=art('gesto-custode-'+i,'tf-presidio-atlante');
  const a=create('span','tf-fase tf-fase-a'),b=create('span','tf-fase tf-fase-b');
  for(const node of [a,b])node.style.backgroundImage='url('+album.src+')';
  a.style.backgroundPositionX='0%';b.style.opacity='0';
  actor.presidio={a,b};actor.dataset.azione=[
   'Serra il raccordo alla base del condotto',
   'Misura la corrente sul terminale',
   'Controlla la lanterna vicino alla finestra',
   'Mette a fuoco il binocolo'
  ][i];
  actor.setAttribute('aria-expanded','false');
  actor.append(fallback,a,b);`);
s=one(s,"  Promise.all([rest.decode(),working.decode()]).then(()=>actor.dataset.pronto='1',()=>{});", "  album.decode().then(()=>actor.dataset.fluido='1',()=>{});");
s=one(s,' let floor=0,speechOpen=true,inOptic=false,ended=false,x=0,y=0,z=1.12;',` let floor=0,speechOpen=true,inOptic=false,ended=false,x=0,y=0,z=1.12;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),steps=[0,1,2,3,2,1,0];
 let motion=0,lastPaint=-1,phaseAt=performance.now();
 function animateGuard(t){
  motion=0;
  if(ended||inOptic||document.hidden||reduced.matches)return;
  if(t-lastPaint>=24){
   lastPaint=t;
   const actor=floors[floor].querySelector('.tf-presenza');
   const {a,b}=actor.presidio;
   const oneTurn=[5200,6000,6900,5600][floor];
   const p=(t-phaseAt)%oneTurn/oneTurn*6;
   const i=Math.floor(p),u=p-i,e=u*u*(3-2*u);
   a.style.backgroundPositionX=(steps[i]/3*100)+'%';
   b.style.backgroundPositionX=(steps[i+1]/3*100)+'%';
   b.style.opacity=e.toFixed(3);
  }
  motion=requestAnimationFrame(animateGuard);
 }
 function syncGuard(){
  cancelAnimationFrame(motion);motion=0;
  if(!ended&&!inOptic&&!document.hidden&&!reduced.matches)motion=requestAnimationFrame(animateGuard);
 }
 document.addEventListener('visibilitychange',syncGuard);
 reduced.addEventListener('change',syncGuard);`);
s=one(s,'  floors.forEach((f,i)=>f.hidden=i!==floor);',
 '  floors.forEach((f,i)=>f.hidden=i!==floor);phaseAt=performance.now();syncGuard();');
s=one(s,'  inOptic=on;optic.hidden=!on;',
 '  inOptic=on;optic.hidden=!on;syncGuard();');
s=one(s,'  ended=true;touches.clear();','  ended=true;touches.clear();syncGuard();document.removeEventListener(\'visibilitychange\',syncGuard);reduced.removeEventListener(\'change\',syncGuard);');
s=one(s,'Dopo il blackout la scala era spezzata. L’ho rimessa in piedi perché nessuno dimenticasse ciò che si vede da quassù.',
 'Sto serrando il raccordo alla base del condotto. Dopo il blackout ho rimesso in piedi la scala: senza questo collegamento anche la vetta resterebbe al buio.');
s=one(s,'Tengo vivo il circuito del binocolo. Se manca corrente, da qui non si distingue più niente.',
 'Sto misurando la corrente che sale al binocolo. Il terminale mi dice se lassù può mettere a fuoco.');
s=one(s,'Chi è salito fin qui ha imparato dove guardare, non cosa cercare. In vetta, lascia che siano i tuoi occhi a decidere.',
 'Controllo il vetro della lanterna alla luce della finestra. In vetta, lascia che siano i tuoi occhi a decidere.');
await writeFile(js,s);
const append=`
/* Authentic painted poses with planted feet; local gestures, never alternate whole-body stances. */
.tf-room .tf-presenza .tf-fase{position:absolute;inset:0;display:block;pointer-events:none;background-size:400% 100%;background-repeat:no-repeat;background-position-y:center;filter:drop-shadow(.08rem .14rem .13rem #18161380);opacity:0}
.tf-room .tf-presenza[data-fluido] .tf-fase-a{opacity:1}
.tf-room .tf-presenza[data-fluido] img.tf-presidio-posa{display:none}
.tf-room .tf-presenza:not([data-fluido]) .tf-fase{display:none}
.tf-room .tf-floor[data-piano="0"] .tf-presenza :is(.tf-fase,.tf-presidio-posa){transform:scaleX(-1)}
@media(prefers-reduced-motion:reduce){
 .tf-room .tf-presenza[data-fluido] .tf-fase-a{background-position-x:0%!important}
 .tf-room .tf-presenza[data-fluido] .tf-fase-b{opacity:0!important}
}
`;
await writeFile(css,(await readFile(css,'utf8'))+append);
await Promise.all([0,1,2,3].map(i=>copyFile(new URL('./gesto-custode-'+i+'.webp',import.meta.url),join(room,'gesto-custode-'+i+'.webp'))));
