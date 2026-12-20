import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';

const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const once=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Aggancio HUD e depositi: '+from.slice(0,100));
 return source.replace(from,()=>to);
};
const patch=async(path,edit)=>{
 const filename=join(root,path),source=await readFile(filename,'utf8');
 await writeFile(filename,edit(source));
};

// Mirror the immersive state from the real room, not from the settlement
// selection. The parent stage may resize after receiving the marker.
function attachRoomHud(dialog,room){
 let pending=0,target,hud,closed=false;
 const offsets=[],viewports=[],watchers=[];
 const refresh=()=>{
  if(closed||!target||!hud)return;
  const offset=offsets.reduce((sum,frame)=>sum+frame.getBoundingClientRect().top+frame.clientTop,0);
  const localTop=dialog.getBoundingClientRect().top;
  const safe=Math.max(0,Math.ceil(hud.getBoundingClientRect().bottom-offset-localTop));
  dialog.style.setProperty('--stanza-bordo-hud',safe+'px');
 };
 const wake=()=>{
  refresh();
  window.cancelAnimationFrame(pending);
  pending=window.requestAnimationFrame(refresh);
 };
 try{
  for(let scope=window,depth=0;scope!==scope.parent&&depth<6;scope=scope.parent,depth++){
   const frame=scope.frameElement;
   if(!frame)break;
   offsets.push(frame);
   const upper=frame.ownerDocument.querySelector('.pull-home-hud .helios-thread');
   if(upper){hud=upper;target=frame;break;}
  }
  if(target&&hud){
   target.dataset.internoImmersivo=room;
   for(const v of [window,...offsets.map(f=>f.ownerDocument.defaultView)]){
    viewports.push(v);v.addEventListener('resize',wake);v.visualViewport?.addEventListener('resize',wake);
   }
   const size=new ResizeObserver(wake);for(const node of [hud,dialog,...offsets])size.observe(node);
   watchers.push(size);
   const layout=new MutationObserver(wake);
   if(target.parentElement)layout.observe(target.parentElement,{attributes:true,attributeFilter:['data-inside','style','hidden']});
   watchers.push(layout);
   wake();
  }
 }catch{}
 return ()=>{
  closed=true;window.cancelAnimationFrame(pending);
  for(const w of watchers)w.disconnect();
  for(const v of viewports){v.removeEventListener('resize',wake);v.visualViewport?.removeEventListener('resize',wake);}
  if(target?.dataset.internoImmersivo===room)delete target.dataset.internoImmersivo;
 };
}
const helper=attachRoomHud.toString();
const top='max(calc(var(--stanza-bordo-hud, 0px) + 7px), calc(env(safe-area-inset-top, 0px) + 7px))';
const backCss=cls=>`
:root body dialog[open] button.${cls}.${cls}:not([hidden]){
 top:${top}!important; bottom:auto!important;
 left:max(9px,env(safe-area-inset-left,0px))!important;
}
`;

await Promise.all([
 patch('fulmine/centrale/scene.js',source=>{
  const start=' let hFrame=null,hMeasure=null;',finish=' const world=create(\'div\',\'fc-world\')';
  const i=source.indexOf(start),j=source.indexOf(finish,i);
  if(i<0||j<0||!source.slice(i,j).includes("delete hFrame.dataset.internoImmersivo"))throw Error('Centrale Fulmine: manca il precedente raccordo HUD.');
  source=source.slice(0,i)+' '+helper+'\n let libera=()=>{};\n'+source.slice(j);
  return once(source,'el.showModal();misura();','el.showModal();libera=attachRoomHud(el,\'centrale-fulmine\');');
 }),
 patch('fulmine/centrale/scene.css',source=>source+backCss('fc-return')+`
:root body dialog.fc-room[open] .fc-title{
 top:${top}!important;min-height:46px;display:grid;align-content:center;
}
`),
 patch('fulmine/frammento/scene.js',source=>{
  source=once(source,'let session=null;',helper+'\nlet session=null;');
  source=once(source,' const canvas=create(\'div\',\'f1-stage\');',' let liberaHud=()=>{};\n const canvas=create(\'div\',\'f1-stage\');');
  source=once(source,'session=null;el.remove();cityAudio(false);','liberaHud();session=null;el.remove();cityAudio(false);');
  return once(source,'el.showModal();cityAudio(true);','el.showModal();liberaHud=attachRoomHud(el,\'quattro-serrature\');cityAudio(true);');
 }),
 patch('fulmine/frammento/scene.css',source=>source+backCss('f1-return')),
 patch('campagna/territorio.js',source=>once(source,
  'level:central&&!luceCentral?resource.level:null,busy:luceCentral&&luceRebuilding,buttons,exit:()=>unchoose(true),',
  `level:central&&!luceCentral?resource.level:null,busy:luceCentral&&luceRebuilding,
      depositAllAtMax:luceCentral&&done&&Object.values(eco.lucePlant?.snapshot()?.deposits??{})
        .filter(d=>d.level>=4&&d.nextCost===null&&!d.remaining).length===2,buttons,exit:()=>unchoose(true),`)),
 patch('campagna/edifici.js',source=>{
  source=once(source,'entryNote,busy=false}){','entryNote,busy=false,depositAllAtMax=false}){');
  source=once(source,'const atMax=current>=cap;','const atMax=luceBuilding?depositAllAtMax:current>=cap;');
  source=once(source,'JSON.stringify([lang,id,current,buttons.map','JSON.stringify([lang,id,current,depositAllAtMax,buttons.map');
  return once(source,'enter.hidden=luceBuilding&&!entry;up.hidden=luceBuilding&&!upgrade;',
   'enter.hidden=luceBuilding&&!entry;up.hidden=luceBuilding&&!upgrade&&!depositAllAtMax;up.disabled=luceBuilding&&depositAllAtMax;');
 }),
 patch('campagna/centrali/luce/luce.js',source=>{
  source=once(source,' const speed=button(\'Accelera\',\'cgc-upgrade luce-speed\',()=>begin(\'speed\'));',` const speed=button('Accelera','cgc-upgrade luce-speed',()=>begin('speed'));
 const maxLevel=el('button','jade-key cgc-button cgc-upgrade luce-upgrade luce-max','Livello max');
 maxLevel.type='button';maxLevel.disabled=true;maxLevel.hidden=true;`);
  source=once(source,'meter.append(nav,level,amount,rate,growth,timer,upgrade,speed,notice);','meter.append(nav,level,amount,rate,growth,timer,upgrade,speed,maxLevel,notice);');
  source=once(source,'  timer.hidden=!status.active;',`  const atMax=status.active&&d.nextCost===null&&!working;
  maxLevel.hidden=!atMax;
  timer.hidden=!status.active||atMax;`);
  return source;
 }),
 patch('campagna/centrali/luce/luce.css',source=>source+`
/* Same action position; a completed deposit is not an available purchase. */
.luce-plant .luce-max:disabled:not([hidden]){
 opacity:1;cursor:default;border-color:#c2b282;color:#f4e4ae;
 background:linear-gradient(180deg,#52604d,#2e403a 58%,#253532);
}
`)
]);
