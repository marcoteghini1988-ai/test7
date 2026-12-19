import fs from 'node:fs/promises';
const [source,dest] = process.argv.slice(2);
if(!source||!dest) throw Error('usage: applica <html input> <html output>');
let html=await fs.readFile(source,'utf8');
if (html.includes('mountPhysicalFixture')) throw Error('Fittings already present');
const data=JSON.parse(await fs.readFile(new URL('./assets.json',import.meta.url),'utf8'));
if (Object.keys(data.mounts).length!==10 || Object.keys(data.fixtures).length!==6) throw Error('Incomplete workshop fixtures');
const css=`
/* Staging-only painted fittings and footprint-aligned layers; the approved room itself is unchanged. */
#inside .bay-hauler>.physical-fixture{position:absolute;z-index:0;pointer-events:none;left:var(--machine-x);top:var(--fixture-y);width:var(--fixture-w);height:auto;transform:translate(-50%,-68%);filter:drop-shadow(0 3px 2px #151211c9)}
#inside .bay-hauler>.physical-light{position:absolute;left:var(--machine-x);top:var(--fixture-y);width:var(--fixture-w);height:5%;z-index:0;transform:translate(-50%,-35%);pointer-events:none;border-radius:50%;background:radial-gradient(ellipse at center,var(--mount-tint) 0%,transparent 70%);opacity:0;mix-blend-mode:screen;transition:opacity .3s ease}
#inside .bay-cell[data-energized=true] .physical-light{opacity:.42}
#inside .bay-hauler>.physical-shadow{position:absolute;pointer-events:none;left:var(--machine-x);top:var(--fixture-y);width:calc(var(--machine-w)*.72);height:3.3%;border-radius:50%;transform:translate(-50%,-40%);background:radial-gradient(ellipse,#151011d0,transparent 70%);z-index:0;opacity:0}
#inside .bay-hauler:has(.bay-machine[data-empty=false])>.physical-shadow{opacity:.84}
#inside .bay-cell[data-dock-mode=hover] .physical-shadow{height:5%;filter:blur(3px);opacity:0}
#inside .bay-cell[data-dock-mode=hover] .bay-hauler:has(.bay-machine[data-empty=false])>.physical-shadow{opacity:.52}
#inside .bay-cell[data-dock-mode] .bay-machine[data-empty=false]{left:var(--machine-x);top:var(--machine-y);width:var(--machine-w);height:auto;aspect-ratio:var(--machine-aspect);transform:translate(-50%,var(--machine-foot));z-index:1}
#inside .bay-cell[data-dock-mode] .bay-machine[data-empty=true]{left:var(--machine-x);top:calc(var(--fixture-y) - 5%)}
#inside .bay-cell[data-dock-mode] .bay-machine:before{display:none}
#inside .bay-cell[data-dock-mode] .bay-machine>img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 2px 3px #110f0b68)}
#inside .bay-cell[data-dock-mode=hover] .bay-machine[data-empty=false] img{animation:physical-hover 7s ease-in-out infinite alternate}
@keyframes physical-hover{from{transform:translateY(-1px)}to{transform:translateY(-5px)}}
@media(prefers-reduced-motion:reduce){#inside .bay-cell[data-dock-mode=hover] .bay-machine[data-empty=false] img{animation:none}}
`;
const code=`
const OFFICINA_MOUNTS=${JSON.stringify(data)};
function mountPhysicalFixture(cell,m,side,city){
 const f=OFFICINA_MOUNTS.mounts[city]?.[side]; if(!f)return;
 const wrap=m.parentElement, art=m.querySelector('img');
 const field={
  '--machine-x':f.x+'%','--machine-y':f.machineY+'%','--fixture-y':f.ground+'%',
  '--fixture-w':f.fixtureW+'%','--machine-w':f.w+'%','--machine-foot': '-'+f.fit+'%',
  '--mount-tint':'#'+f.tone
 };
 cell.dataset.dockMode=f.mode;
 for(const [k,v] of Object.entries(field))cell.style.setProperty(k,v);
 function layer(tag,className){
  const found=wrap.querySelector('.'+className); if(found)return found;
  const item=document.createElement(tag);item.className=className;item.setAttribute('aria-hidden','true');
  wrap.insertBefore(item,m);return item;
 }
 const dock=layer('img','physical-fixture');dock.alt='';dock.draggable=false;
 dock.src=OFFICINA_MOUNTS.fixtures[f.fx].uri;
 layer('div','physical-light');layer('div','physical-shadow');
 art.onload=()=>{if(art.naturalWidth&&art.naturalHeight)cell.style.setProperty('--machine-aspect',art.naturalWidth+'/'+art.naturalHeight)};
 if(art.naturalWidth&&art.naturalHeight)art.onload();
}
`;
const marker="m.querySelector('.local-model-fx').innerHTML=C().modelsFx?.[side]||'';";
if(!html.includes(marker)||!html.includes('</style>'))throw Error('Missing room anchor');
html=html.replace('</style>',css+'</style>');
html=html.replace('function mountReadyCity(k){',code+'\nfunction mountReadyCity(k){');
html=html.replace(marker,marker+'\n  mountPhysicalFixture(cell,m,side,id);');
await fs.writeFile(dest,html);
