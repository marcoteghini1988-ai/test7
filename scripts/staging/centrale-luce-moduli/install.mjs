import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const room=join(root,'campagna','centrali','luce'),file=join(room,'luce.js'),style=join(room,'luce.css');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Moduli Centrale delle Tre Lampade: '+a.slice(0,125));return s.replace(a,()=>b);};
let s=await readFile(file,'utf8');
if(!s.includes('luce-progressione'))throw Error('Interventi nativi della Centrale mancanti');
s=one(s,"  registration.append(operator);\n  rail.append(stage);return stage;",`  registration.append(operator);
  const bay=el('div','luce-moduli');
  bay.setAttribute('role','img');
  for(let n=0;n<4;n++){
    const slot=el('div','luce-vano');slot.setAttribute('aria-hidden','true');slot.dataset.indice=String(n);
    const base=el('img','luce-vano-base'),module=el('img','luce-vano-modulo');
    base.src=new URL('vano-luce.webp',here);module.src=new URL('modulo-'+id+'-luce.webp',here);
    for(const im of [base,module]){im.alt='';im.draggable=false;}
    slot.append(base,module);bay.append(slot);
  }
  surface.append(bay);stage.depositRack=bay;
  rail.append(stage);return stage;`);
s=one(s,"  const phase=!status.active?'spento':d.remaining?'lavori':d.balance>=d.capacity?'pieno':'produzione';",`  const phase=!status.active?'spento':d.remaining?'lavori':d.balance>=d.capacity?'pieno':'produzione';
  for(let j=0;j<plantId.length;j++){
    const which=plantId[j], deposit=status.deposits[which],rack=views[j].depositRack;
    const label=(which==='crediti'?'Cartucce crediti':'Prismi energia')+': '+deposit.level+' di 4 installati';
    if(rack.getAttribute('aria-label')!==label)rack.setAttribute('aria-label',label);
    [...rack.children].forEach((slot,n)=>{
      slot.toggleAttribute('data-alimenta',status.active&&n<deposit.level);
      slot.toggleAttribute('data-innesto',!!deposit.remaining&&n===deposit.level);
    });
  }`);
s=one(s,"  if(available){set(upgrade,'Migliora il deposito');upgrade.setAttribute('aria-label','Migliora '+titleFor[id].toLowerCase()+' per '+d.nextCost+' Crediti Luce');}",`  if(available){
   set(upgrade,'Migliora il deposito');
   upgrade.setAttribute('aria-label','Migliora '+titleFor[id].toLowerCase()+' per '+d.nextCost+' Crediti Luce');
   upgrade.title=id==='crediti'?'Installa una cartuccia crediti':'Installa un prisma energia';
  }`);
await writeFile(file,s);
await writeFile(style,(await readFile(style,'utf8'))+`
/* Actual interchangeable modules, on separate painted mounts in the floor of each hall. */
.luce-plant .luce-moduli{
 position:absolute;z-index:2;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.55%;
 left:50%;top:61%;width:48%;height:19%;transform:translate(-50%,-100%);align-items:end;
 pointer-events:none;filter:drop-shadow(0 3px 4px #3120127d)
}
.luce-plant .luce-vano{position:relative;width:100%;height:100%;min-width:0}
.luce-plant .luce-vano img{position:absolute;inset:auto 0 0;width:100%;height:100%;object-fit:contain;object-position:center bottom;pointer-events:none}
.luce-plant .luce-vano .luce-vano-base{opacity:.9}
.luce-plant .luce-vano .luce-vano-modulo{opacity:0;transform-origin:50% 100%}
.luce-plant .luce-vano[data-alimenta] .luce-vano-base{opacity:0}
.luce-plant .luce-vano[data-alimenta] .luce-vano-modulo{opacity:1}
.luce-plant .luce-vano[data-innesto] .luce-vano-base{animation:luce-sede-innesto 1.8s ease-in-out infinite alternate}
.luce-plant .luce-art-pane[data-attiva] .luce-vano-modulo{transition:opacity .32s ease,filter .48s}
.luce-plant[data-luce-completato] .luce-art-pane[data-attiva] .luce-vano[data-alimenta]:not(:has(+[data-alimenta])) .luce-vano-modulo{animation:luce-modulo-montato 1.65s cubic-bezier(.15,.55,.31,1) both}
@keyframes luce-sede-innesto{from{filter:brightness(.91)}to{filter:brightness(1.58) drop-shadow(0 0 6px #ffc26c88)}}
@keyframes luce-modulo-montato{0%{transform:translateY(-13%) scale(1.02);opacity:.28;filter:brightness(1.6)}60%{transform:translateY(0)}100%{opacity:1;filter:none}}
@media(max-aspect-ratio:1/1){.luce-plant .luce-moduli{top:64%;width:60%;height:22%}}
@media(prefers-reduced-motion:reduce){.luce-plant .luce-vano *{animation:none!important;transition:none!important}}
`);
for(const art of ['vano-luce.webp','modulo-crediti-luce.webp','modulo-energia-luce.webp'])await copyFile(new URL('./'+art,import.meta.url),join(room,art));
