import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(resolve(process.argv[2]||'.'))!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const room=join(resolve(process.argv[2]),'collaudo','officine'),file=join(room,'index.html');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Officina ottica: '+a.slice(0,125));return s.replace(a,()=>b);};
let s=await readFile(file,'utf8');
if(!s.includes('lightPreviewAllowed'))throw Error('Serve la versione approvata dell’Officina di Luce.');
s=one(s,"  const lock=image('fulmine-accoppiatore.webp','fulmine-accoppiatore');lock.hidden=true;near.append(lock);",
 `  const lock=image('fulmine-accoppiatore.webp','fulmine-accoppiatore');lock.hidden=true;near.append(lock);
  if(skin==='luce'){
   const scan=image('luce-taratura.webp','luce-scansione-aperta');
   back.append(scan);
   for(const flank of ['sin','des']){
    const windowScan=image('luce-taratura.webp','luce-apertura-taratura luce-apertura-'+flank);
    near.append(windowScan);
   }
  }`);
s=one(s,"  cell.dataset.pareteChiusa=String(travel>=1);",`  cell.dataset.pareteChiusa=String(travel>=1);
  if(o.skin==='luce')cell.toggleAttribute('data-taratura-luce',travel>.82);`);
s=one(s,"o.cell.removeAttribute('data-dome-active');delete o.cell.dataset.pareteChiusa;",
 "o.cell.removeAttribute('data-dome-active');o.cell.removeAttribute('data-taratura-luce');delete o.cell.dataset.pareteChiusa;");
s=one(s,"  for(const [bay,item] of layers){",`  if(themed&&city==='luce'&&cell&&button){
   const model=button.querySelector('img');
   let overlay=button.querySelector('.luce-metallo-in-taratura');
   if(!overlay){
    overlay=document.createElement('span');overlay.className='luce-metallo-in-taratura';overlay.setAttribute('aria-hidden','true');
    const line=image('luce-taratura.webp','luce-lama-taratura');
    const shimmer=image('luce-caustica.webp','luce-riflesso-taratura');
    overlay.append(line,shimmer);button.append(overlay);
   }
   const src=model?.getAttribute('src');
   if(src&&overlay.dataset.paint!==src){
    overlay.dataset.paint=src;
    overlay.style.maskImage='url('+JSON.stringify(src)+')';
   }
  }
  for(const [bay,item] of layers){`);
s=one(s,"  if(id==='fulmine'||id==='luce')cell.querySelector('.workshop-room').src=new URL(id==='luce'?'./luce-officina-sala.webp':'./fulmine-pedana.webp',location.href);",
 `  if(id==='fulmine'||id==='luce')cell.querySelector('.workshop-room').src=new URL(id==='luce'?'./luce-officina-sala.webp':'./fulmine-pedana.webp',location.href);
  cell.querySelector('.luce-operatore-officina')?.remove();
  if(id==='luce'){
   const staff=document.createElement('div');staff.className='luce-operatore-officina';
   staff.setAttribute('role','img');staff.setAttribute('aria-label',side==='support'?'Tecnica: regola la lente sul banco':'Tecnico: legge il tester della macchina madre');
   staff.style.setProperty('--luce-tecnico','url('+JSON.stringify(new URL('luce-tecnico-'+side+'.webp',location.href).href)+')');
   for(let p=0;p<3;p++){const pose=document.createElement('span');pose.style.setProperty('--pos',p*50+'%');staff.append(pose);}
   cell.append(staff);
  }`);
s=one(s,'</head>',`<style id="luce-taratura-visibile">
#inside .bay-cell[data-element=luce] .luce-operatore-officina{
 position:absolute;z-index:2;left:15.7%;top:63.2%;width:12.3%;height:16.5%;transform:translate(-50%,-100%);
 pointer-events:none;filter:brightness(1.09) drop-shadow(0 2px 2px #1f120a89)
}
#inside #motherCell[data-element=luce] .luce-operatore-officina{left:84.5%;top:62.6%}
#inside .bay-cell[data-element=luce] .luce-operatore-officina>span{position:absolute;inset:0;background:var(--luce-tecnico) var(--pos) center/300% 100% no-repeat}
#inside .bay-cell[data-element=luce] .luce-operatore-officina>span:nth-child(n+2){opacity:0}
#inside .bay-cell[data-element=luce][aria-hidden=false] .luce-operatore-officina>span:first-child{animation:luce-banco-regola-base 7.7s ease-in-out infinite}
@keyframes luce-banco-regola-base{0%,14%,88%,100%{opacity:1}32%,72%{opacity:0}}
#inside .bay-cell[data-element=luce][aria-hidden=false] .luce-operatore-officina>span:nth-child(2){animation:luce-banco-regola-a 7.7s ease-in-out infinite}
#inside .bay-cell[data-element=luce][aria-hidden=false] .luce-operatore-officina>span:nth-child(3){animation:luce-banco-regola-b 7.7s ease-in-out infinite}
#inside .bay-cell[data-element=luce][data-energized=true] .luce-operatore-officina>span{animation-duration:4.7s}
@keyframes luce-banco-regola-a{0%,14%,88%,100%{opacity:0}32%,72%{opacity:1}}
@keyframes luce-banco-regola-b{0%,31%,71%,100%{opacity:0}49%,61%{opacity:1}}
#inside .bay-cell[data-element=luce] .luce-metallo-in-taratura{
 display:none;position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;mix-blend-mode:screen;
 mask-mode:alpha;mask-size:contain;mask-repeat:no-repeat;mask-position:center bottom
}
#inside .bay-cell[data-element=luce][data-taratura-luce] .luce-metallo-in-taratura{display:block}
#inside .bay-cell[data-element=luce] :is(.luce-lama-taratura,.luce-riflesso-taratura){
 display:block!important;position:absolute;inset:auto 0 auto 0;width:100%;height:auto;object-fit:contain;pointer-events:none
}
#inside .bay-cell[data-element=luce] .luce-lama-taratura{height:46%;top:0;animation:luce-passo-scansione 2.8s ease-in-out infinite}
#inside .bay-cell[data-element=luce] .luce-riflesso-taratura{height:75%;top:20%;opacity:.25;animation:luce-finitura 2.8s ease-in-out infinite}
#inside .bay-cell[data-element=luce] .luce-scansione-aperta{
 display:none;position:absolute;left:26%;width:48%;top:calc(var(--crown) + var(--span) * .16);height:calc(var(--span) * .38);
 object-fit:fill;mix-blend-mode:screen;opacity:.72;pointer-events:none
}
#inside .bay-cell[data-element=luce][data-taratura-luce] .luce-scansione-aperta{display:block;animation:luce-unita-ottiche 2.8s ease-in-out infinite}
#inside .bay-cell[data-element=luce] .luce-apertura-taratura{
 display:none;position:absolute;z-index:240;left:29%;width:17%;top:calc(var(--crown) + var(--span) * .61);
 height:calc(var(--span) * .24);pointer-events:none;object-fit:fill;mix-blend-mode:screen;
 clip-path:ellipse(47% 47% at 50% 50%);filter:brightness(1.5) saturate(.88)
}
#inside .bay-cell[data-element=luce] .luce-apertura-des{left:54%;scale:-1 1}
#inside .bay-cell[data-element=luce][data-taratura-luce] .luce-apertura-taratura{display:block;animation:luce-rifilo 2.8s ease-in-out infinite}
@keyframes luce-rifilo{0%{transform:translateY(-36%) scaleX(.70);opacity:.2}26%{opacity:1}71%{transform:translateY(25%) scaleX(.99);opacity:.9}100%{transform:translateY(39%) scaleX(.88);opacity:.10}}

@keyframes luce-passo-scansione{0%{transform:translateY(-47%);opacity:0}14%{opacity:.96}65%{transform:translateY(112%);opacity:1}78%,100%{transform:translateY(158%);opacity:0}}
@keyframes luce-finitura{0%,31%,100%{opacity:.18}63%,76%{opacity:.74}}
@keyframes luce-unita-ottiche{0%,100%{opacity:.08;transform:translateY(-14%) scaleX(.86)}28%{opacity:.83;transform:translateY(12%) scaleX(1.03)}70%{opacity:.65;transform:translateY(33%) scaleX(.95)}}
@media(prefers-reduced-motion:reduce){
 #inside .bay-cell[data-element=luce] :is(.luce-operatore-officina>span,.luce-lama-taratura,.luce-riflesso-taratura,.luce-scansione-aperta,.luce-apertura-taratura){animation:none!important}
 #inside .bay-cell[data-element=luce] .luce-lama-taratura{top:29%;opacity:.84}
}
</style></head>`);
await writeFile(file,s);
for(const name of ['luce-tecnico-support.webp','luce-tecnico-mother.webp','luce-taratura.webp'])await copyFile(new URL('./'+name,import.meta.url),join(room,name));
