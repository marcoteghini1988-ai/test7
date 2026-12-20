import {readFile,copyFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const room=join(resolve(process.argv[2]||'.'),'fulmine','torre');
const js=join(room,'scene.js'),css=join(room,'scene.css');
let s=await readFile(js,'utf8');
const one=(before,after)=>{if(s.split(before).length!==2)throw Error('Ottica Luce: '+before.slice(0,125));s=s.replace(before,after);};
one(" optic.append(view,caption,plus,minus,backSight);el.append(optic);",` const lensSwitch=button('tf-way tf-luce-lente jade-key','Usa la Lente di Luce','Lente di Luce');
 const lensOwned=()=>{try{const st=JSON.parse(localStorage.getItem('eclissi.collaudo.luce.specchi.v1'));return st?.cleared===3&&st?.lens===true;}catch{return false;}};
 let lensMode=false;
 function showLens(on){
  lensMode=!!on&&lensOwned();
  optic.dataset.lente=lensMode?'on':'off';
  lensSwitch.hidden=!lensOwned();
  lensSwitch.setAttribute('aria-pressed',String(lensMode));
  rear.src=src(lensMode?'luce-dettaglio':'cripta-retro');
  rear.alt=lensMode?'Uno scorcio laterale a est, inquadrato con la Lente di Luce':'La Cripta, vista da dietro';
  caption.textContent=lensMode?'Luce · Dettaglio ottico':'Retro della Cripta';
  x=0;y=0;z=lensMode?1:1.12;transform();
 }
 lensSwitch.hidden=true;lensSwitch.addEventListener('click',()=>showLens(!lensMode));
 optic.append(view,caption,plus,minus,backSight,lensSwitch);el.append(optic);`);
one("x=0;y=0;z=1.12;el.dataset.ottica='aperta';transform();","el.dataset.ottica='aperta';showLens(false);");
const style=`\n.tf-room button.tf-luce-lente{left:50%;bottom:max(4.3rem,calc(env(safe-area-inset-bottom) + 3.8rem));transform:translateX(-50%);white-space:nowrap}\n.tf-room .tf-optic[data-lente=on] .tf-view{mask-image:radial-gradient(ellipse 29% 42% at 50% 50%,#000 85%,transparent);height:min(88vw,66vh)}\n.tf-room .tf-optic[data-lente=on] .tf-rear{object-fit:contain;object-position:center}\n`;
await Promise.all([writeFile(js,s),writeFile(css,(await readFile(css,'utf8'))+style),copyFile(new URL('./luce-dettaglio.webp',import.meta.url),join(room,'luce-dettaglio.webp'))]);
