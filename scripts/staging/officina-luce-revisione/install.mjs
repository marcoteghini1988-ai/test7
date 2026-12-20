import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Officina delle Lenti: aggancio non univoco: '+from);
 return source.replace(from,()=>to);
};
export function patch(s){
 // This file only runs after the stage builds and cannot be loaded by production.
 if(!s.includes('luce-ottica-parete')||!s.includes('stageUnlimitedWorkshopPrisms'))throw Error('Integrazione Officina nativa mancante');
 s=one(s,"  const rear=image('fulmine-retro.webp','fulmine-retro');stage.prepend(rear);","  const rear=image(skin==='luce'?'luce-officina-sala.webp':'fulmine-retro.webp','fulmine-retro');stage.prepend(rear);");
 s=one(s,"for(const name of ['sin','des'])doors.append(image('fulmine-anta-'+name+'.webp','fulmine-door door-'+name));","for(const name of ['sin','des'])doors.append(image((skin==='luce'?'luce':'fulmine')+'-anta-'+name+'.webp','fulmine-door door-'+name));");
 s=one(s,"  if(id==='fulmine'||id==='luce')cell.querySelector('.workshop-room').src=new URL('./fulmine-pedana.webp',location.href);","  if(id==='fulmine'||id==='luce')cell.querySelector('.workshop-room').src=new URL(id==='luce'?'./luce-officina-sala.webp':'./fulmine-pedana.webp',location.href);");
 // Separate the visual calibration of max-tier machines from genuine evolution and its wallets.
 // Drop demonstration jobs before persisting either native collection or workshop data.
 s=one(s,"const save=()=>{try{localStorage.setItem(key,JSON.stringify({id,cities:data}))}catch{}};",
 `const save=()=>{try{
 const light=data.luce, clean=light&&{...light,support:light.support?.lightPreview?blank():light.support,mother:light.mother?.lightPreview?blank():light.mother};
 localStorage.setItem(key,JSON.stringify({id,cities:{...data,...(clean?{luce:clean}:{})}}));
 }catch{}};`);
 s=one(s,"function jobs(k){return evolutionJobs(k);}",`const lightPreviewMs=10500;
 const lightPreviewAllowed=()=>id==='luce'&&embeddedWorkshop&&window.__eclissiStageStorage===true;
 function jobs(k){return D()[k]?.lightPreview?[{label:'Taratura ottica · prova',price:0,ms:lightPreviewMs}]:evolutionJobs(k);}
 function lightPreviewAction(operation){
  if(!lightPreviewAllowed()||!inside)return;
  const k=active,d=D(),b=d[k],p=phase(b,clock());
  if(operation==='dock'&&p==='empty'&&!evolutionOptions(k).length&&!C().machines[k]?.locked){
    d[k]={...blank(),lightPreview:true,stage:'docked',model:'original'};
  }else if(operation==='start'&&b.lightPreview&&p==='docked'){
    unlockAudio();d[k]={...b,stage:'working',job:0,side:k,due:clock()+lightPreviewMs};
  }else if(operation==='remove'&&b.lightPreview&&(p==='ready'||p==='docked')){
    d[k]=blank();expanded=false;
  }else return;
  draw(true);
 }`);
 s=one(s,"else if(expanded&&p==='empty'){const modelChoice=selectWorkshopEvolution(active);",`else if(expanded&&p==='empty'&&lightPreviewAllowed()&&!evolutionOptions(active).length){
   description.textContent=main.name+' · Leggendaria. Puoi provare la postazione senza cambiare rarità o spendere risorse.';
   c.append(make('Posiziona '+main.name,()=>lightPreviewAction('dock')));
  }else if(expanded&&p==='docked'&&job.lightPreview){
   description.textContent='Prova la chiusura del binario e la taratura della macchina.';
   c.append(make('Avvia prova di taratura',()=>lightPreviewAction('start')),make('Riprendi',()=>lightPreviewAction('remove')));
  }else if(p==='ready'&&job.lightPreview){
   description.textContent='Taratura completata · Rarità invariata';
   c.append(make('Riprendi '+main.name,()=>lightPreviewAction('remove')));
  }else if(expanded&&p==='empty'){const modelChoice=selectWorkshopEvolution(active);`);
 s=one(s,'</head>',`<style id="luce-portone-stazione">
 #inside .bay-cell[data-element=luce] .fulmine-portoni{left:40.918%;top:40.104%;width:18.164%;height:15.365%;clip-path:polygon(0 10%,12% 4%,50% 0,88% 4%,100% 10%,100% 100%,0 100%)}
 #inside .bay-cell[data-element=luce] .fulmine-hall{clip-path:polygon(40.9% 41.5%,43% 40.1%,57% 40.1%,59.1% 41.5%,59.1% 55.5%,40.9% 55.5%)}
 </style></head>`);
 return s;
}
export async function integrate(pack){
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(pack)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
 const folder=join(pack,'collaudo/officine'),file=join(folder,'index.html');
 const html=patch(await readFile(file,'utf8'));
 for(const name of ['luce-officina-sala.webp','luce-anta-sin.webp','luce-anta-des.webp'])await copyFile(new URL('./'+name,import.meta.url),join(folder,name));
 await writeFile(file,html);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await integrate(resolve(process.argv[2]||'.'));
