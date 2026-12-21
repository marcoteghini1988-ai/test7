import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const replace=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Città UI: aggancio '+a.slice(0,100));return s.replace(a,()=>b);};
const patch=async (name,fn)=>{const p=join(root,name);await writeFile(p,fn(await readFile(p,'utf8')));};
const door='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
const css=await readFile(new URL('./comune.css',import.meta.url),'utf8');
const js=await readFile(new URL('./intestazioni.js',import.meta.url),'utf8');
await mkdir(join(root,'campagna','ui-comune'),{recursive:true});
await Promise.all([
 writeFile(join(root,'campagna','ui-comune','intestazioni.js'),js),
 writeFile(join(root,'campagna','ui-comune','comune.css'),css),
 patch('campagna/mercati/ingresso.js',s=>replace(replace(s,'({city,eco,onClose=()=>{}})','({city,eco,label,onClose=()=>{}})'),"frame.title='Mercato del territorio';","frame.title=label|| (city==='fulmine'?'Mercato di Voltèra':'Mercato del territorio');")),
 patch('campagna/territorio.js',s=>replace(replace(s,"window.openCampaignMarket({city:slug,eco,onClose:","window.openCampaignMarket({city:slug,eco,label:CityJade.name(slug,it.id,it.name),onClose:"),"   insActions.append(button('Torna al villaggio',returnFromRoom,{alt:true,control:'torna'}));",`   const back=button('Torna al villaggio',returnFromRoom,{alt:true,control:'torna'});
   if(window.__eclissiStageStorage===true&&window.parent!==window){
    const top=inspection.querySelector('.eclissi-city-room-head')||inspection.appendChild(Object.assign(document.createElement('header'),{className:'eclissi-city-room-head'}));
    const head=document.createElement('strong');head.dataset.cittaRoomTitle='';head.textContent=CityJade.name(slug,it.id,it.name);
    back.dataset.cittaRoomBack='';back.setAttribute('aria-label','Torna al villaggio');back.innerHTML=${JSON.stringify(door)};top.replaceChildren(back,head);
   }else insActions.append(back);`)),
 patch('collaudo/officine/index.html',s=>replace(s,'</body>',`<style>
  :root[data-officina-immersiva] #inside > .approved-village-panel-head{display:flex;align-items:center;right:max(9px,env(safe-area-inset-right,0px));min-height:46px;pointer-events:none}
  :root[data-officina-immersiva] #inside > .approved-village-panel-head > #exit{flex:none;pointer-events:auto}
  :root[data-officina-immersiva] #luce-workshop-title:not(:empty){display:block;position:absolute;left:50%;transform:translateX(-50%);width:calc(100% - 104px);max-width:560px;text-align:center;margin:0;color:#ffebbe;font:700 clamp(15px,4.2vw,24px)/1.14 Georgia,serif;text-shadow:0 2px 6px #21170d,0 1px 3px #20160a;pointer-events:none}
  </style><script>(()=>{if(new URLSearchParams(location.search).get('incorporata')!=='1'||parent===window)return;const title=document.getElementById('luce-workshop-title');if(!title)return;try{const name=frameElement?.title?.trim();if(name)title.textContent=name;else title.textContent='Officina';}catch{title.textContent='Officina';}})();</script></body>`)),
 ...[['campagna/territorio.html','./ui-comune/'],['fulmine/index.html','../campagna/ui-comune/']].map(([p,rel])=>patch(p,s=>replace(s,'</head>',`<link rel="stylesheet" href="${rel}comune.css"><script defer src="${rel}intestazioni.js"></script></head>`)))
]);
