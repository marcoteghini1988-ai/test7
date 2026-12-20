import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Officina Luce: aggancio non univoco: '+a.slice(0,100));return s.replace(a,b);};
const painting=`<style id="luce-ottica-parete">
#inside .bay-cell[data-element=luce] .luce-ottica{position:absolute;display:block;pointer-events:none;object-fit:contain;mix-blend-mode:screen;will-change:opacity,transform}
#inside .bay-cell[data-element=luce] .luce-raggi{width:98%;height:100%;left:0;top:0;opacity:.76;animation:luce-rifrazione-lenta 7s ease-in-out infinite alternate}
#inside .bay-cell[data-element=luce] .luce-caustica{width:90%;height:55%;left:5%;top:44%;opacity:.48;animation:luce-rifrazione-lenta 6.5s ease-in-out -2.7s infinite alternate}
#inside .bay-cell[data-element=luce] .fulmine-near .luce-caustica{opacity:.35}
@keyframes luce-rifrazione-lenta{from{transform:translateX(-2.2%);opacity:.43}to{transform:translateX(2.2%);opacity:.78}}
@media(prefers-reduced-motion:reduce){#inside .bay-cell[data-element=luce] .luce-ottica{animation:none}}
</style>`;
export function patch(source){
 if(!source.includes('data-fulmine-service-bay="1"')||!source.includes('const nativeElementalWorkshop='))throw Error('Solo dopo Officina nativa e costi elementali di collaudo.');
 let s=source.replace(/<style(?:\s[^>]*)?>[\s\S]*?<\/style>/g,x=>x.replaceAll('[data-element=fulmine]',':is([data-element=fulmine],[data-element=luce])'));
 s=one(s,'</head>',painting+'</head>');
 s=one(s,' function facePlate(){',' function facePlate(skin){');
 s=one(s,"image('fulmine-scudo-esterno.webp','fulmine-componente fulmine-pelle-esterno')","image(skin==='luce'?'luce-scudo-esterno.webp':'fulmine-scudo-esterno.webp','fulmine-componente fulmine-pelle-esterno')");
 s=one(s,"image('fulmine-scudo-interno.webp','fulmine-componente fulmine-pelle-interno')","image(skin==='luce'?'luce-scudo-interno.webp':'fulmine-scudo-interno.webp','fulmine-componente fulmine-pelle-interno')");
 s=one(s,'function mount(cell){\n  const stage=',"function mount(cell){\n  const skin=cell.dataset.element;\n  const stage=");
 s=one(s,"   n.append(image('fulmine-nebbia.webp','fulmine-mist mist-one'),image('fulmine-nebbia.webp','fulmine-mist mist-two'));","   if(skin==='luce')n.append(image(el===back?'luce-raggi.webp':'luce-caustica.webp','luce-ottica '+(el===back?'luce-raggi':'luce-caustica')));\n   else n.append(image('fulmine-nebbia.webp','fulmine-mist mist-one'),image('fulmine-nebbia.webp','fulmine-mist mist-two'));");
 s=one(s,"  storm.append(image('fulmine-scarica.webp','fulmine-bolt bolt-one'),image('fulmine-scarica.webp','fulmine-bolt bolt-two'));","  if(skin!=='luce')storm.append(image('fulmine-scarica.webp','fulmine-bolt bolt-one'),image('fulmine-scarica.webp','fulmine-bolt bolt-two'));");
 s=one(s,'return {stage,hall,back,near,cell,doors,lock,tiles:[],hardware:new Map()};','return {skin,stage,hall,back,near,cell,rear,doors,lock,tiles:[],hardware:new Map()};');
 s=one(s,'o.tiles[count]||facePlate()','o.tiles[count]||facePlate(o.skin)');
 s=one(s,"  if(city==='fulmine'&&cell&&cell.getAttribute('aria-hidden')!=='true'){",`  const themed=city==='fulmine'||city==='luce';
  for(const [bay,item] of layers){
   if(item.skin===city)continue;
   for(const node of [item.rear,item.hall,item.back,item.near,item.doors])node.remove();
   bay.removeAttribute('data-dome-active');delete bay.dataset.pareteChiusa;
   layers.delete(bay);
  }
  if(themed&&cell&&cell.getAttribute('aria-hidden')!=='true'){`);
 s=one(s,"  if(city!=='fulmine'||state!=='working'||!Number.isFinite(due)||!Number.isFinite(total)||total<=0){","  if(!themed||state!=='working'||!Number.isFinite(due)||!Number.isFinite(total)||total<=0){");
 s=one(s,"if(id==='fulmine')cell.querySelector('.workshop-room').src=new URL('./fulmine-pedana.webp',location.href);","if(id==='fulmine'||id==='luce')cell.querySelector('.workshop-room').src=new URL('./fulmine-pedana.webp',location.href);");
 return s;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=resolve(process.argv[2]||'.');
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||!/stag|collaud/i.test(basename(root)))throw Error('Solo collaudo');
 const folder=join(root,'collaudo/officine'),file=join(folder,'index.html');
 const html=patch(await readFile(file,'utf8'));
 for(const art of ['luce-scudo-esterno.webp','luce-scudo-interno.webp','luce-raggi.webp','luce-caustica.webp'])await copyFile(new URL('./'+art,import.meta.url),join(folder,art));
 await writeFile(file,html);
}
