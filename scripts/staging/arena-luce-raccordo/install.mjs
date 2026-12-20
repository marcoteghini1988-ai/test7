import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Arena di Luce: aggancio non univoco: '+a.slice(0,100));return s.replace(a,()=>b);};
const c=join(root,'campagna'), dst=join(c,'arena-luce');await mkdir(dst,{recursive:true});
await Promise.all(['room.js','room.css','ambulacro.webp','ambulacro-spento.webp','letto-naturale.webp','facciata-restaurata.webp','facciata-danneggiata.webp'].map(file=>copyFile(new URL('./'+file,import.meta.url),join(dst,file))));
const jsPath=join(c,'territorio.js'),cssPath=join(c,'territorio.css'),htmlPath=join(c,'territorio.html');
let js=await readFile(jsPath,'utf8');
const contour=[[8,1260],[15,1222],[40,1206],[95,1193],[128,1186],[140,1185],[140,1122],[143,1118],[148,1122],[149,1189],[172,1183],[188,1176],[196,1155],[207,1141],[235,1127],[244,1124],[244,1073],[247,1071],[251,1076],[253,1122],[273,1127],[294,1141],[312,1160],[318,1182],[346,1188],[348,1126],[352,1122],[357,1127],[357,1191],[384,1193],[407,1198],[454,1209],[478,1225],[486,1242],[487,1267],[483,1284],[465,1306],[452,1331],[431,1349],[405,1360],[364,1370],[329,1377],[286,1381],[248,1382],[198,1378],[153,1373],[114,1363],[79,1352],[46,1337],[27,1323],[18,1297],[11,1284]];
const route=contour.map(([x,y])=>(100*x/892).toFixed(3)+'% '+(100*y/1762).toFixed(3)+'%').join(',');
js=one(js,'     await imageReady(backdrop,cfg.background);',`     await imageReady(backdrop,cfg.background);
     if(slug==='luce'&&arenaStage()){
       const names=['letto-naturale','facciata-restaurata','facciata-danneggiata'];
       try{
         const layerArt=await Promise.all(names.map(async name=>{
           const img=new Image();img.className='arena-luce-'+name;img.alt='';img.draggable=false;
           await imageReady(img,new URL('./arena-luce/'+name+'.webp',location.href).href);return img;
         }));
         layerArt[0].setAttribute('aria-hidden','true');stage.insertBefore(layerArt[0],layer);
         const building=document.createElement('span');building.className='arena-luce-facciata';
         building.setAttribute('aria-hidden','true');
         building.append(...layerArt.slice(1));layer.prepend(building);
         cfg={...cfg,landmarks:cfg.landmarks.map(x=>x.id==='arena'?{...x,x:27.6,y:80.1,w:53.8,h:20.3,volume:null}:x)};
         app.dataset.arenaNelTerreno='true';
       }catch(e){console.warn('Tavola Arena di Luce:',e.message);}
     }`);
js=one(js,"   if(it.role==='arena'&&wins.size!==9&&!officinaStage?.staged){failure('locked');return;}",`   if(it.role==='arena'&&wins.size!==9&&!officinaStage?.staged){failure('locked');return;}
   if(slug==='luce'&&arenaStage()&&it.role==='arena'&&window.LuceArena?.open({
     title:it.name,boss:cfg.boss,tiers:arenaTiers,
     state:()=>({won:wonBoss,restored:wonBoss&&restored.has(it.id),boss:!!ponte?.available('boss')}),
     available:id=>id==='boss'?!wonBoss&&!!ponte?.active&&ponte.available('boss'):earnedArenaReady()&&ponte.available(id),
     challenge:id=>{if(id==='boss'){if(!wonBoss&&ponte?.active&&ponte.available('boss'))ponte.challenge('boss');}else startEarnedArena(id);},
     close:()=>{sceneToMap();choose('building',it.id,true,false);}
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }`);
js=one(js,'   const it=room;if(!it)return;\n   const isRestored=restored.has(it.id), now=eco.status();',`   const it=room;if(!it)return;
   if(slug==='luce'&&it.role==='arena'&&window.LuceArena?.opened){window.LuceArena.refresh();return;}
   const isRestored=restored.has(it.id), now=eco.status();`);
const css=(await readFile(cssPath,'utf8'))+`
/* Local grading stays a terrain layer; the arena is a different artwork
   switched by the real state of its existing map button. */
#app[data-citta=luce] :is(.arena-luce-letto-naturale,.arena-luce-facciata,.arena-luce-facciata img){
 position:absolute;inset:0;width:100%;height:100%;object-fit:fill;max-width:none;pointer-events:none
}
.arena-luce-letto-naturale{
 mask-image:linear-gradient(to bottom,transparent 58%,#000 62% 83%,transparent 87%),linear-gradient(to right,#000 54%,transparent 60%);mask-composite:intersect
}
#stage[data-sembra-largo=true] .arena-luce-letto-naturale{
 mask-image:linear-gradient(to bottom,transparent 58%,#000 62% 83%,transparent 87%),linear-gradient(to right,transparent,#000 3.2% 54%,transparent 60%);mask-composite:intersect
}
.arena-luce-facciata{clip-path:polygon(${route})}
.arena-luce-facciata .arena-luce-facciata-restaurata{opacity:0}
#strutture:has([data-edificio=arena][data-stato=restaurato]) .arena-luce-facciata-restaurata{opacity:1}
#strutture:has([data-edificio=arena][data-stato=restaurato]) .arena-luce-facciata-danneggiata{opacity:0}
.arena-luce-facciata img{transition:opacity 360ms ease,filter 210ms ease}
#strutture:has([data-edificio=arena]:is([aria-pressed=true],:focus-visible)) .arena-luce-facciata img{filter:brightness(1.09)}
#app[data-citta=luce][data-arena-nel-terreno=true] [data-edificio=arena].edificio{background:transparent;outline:none}
#app[data-citta=luce][data-arena-nel-terreno=true] [data-edificio=arena] :is(.edificio-foto,.volume){visibility:hidden}
#app[data-citta=luce][data-arena-nel-terreno=true] [data-edificio=arena].edificio::after{
 content:"";position:absolute;pointer-events:none;left:54%;top:85%;width:12%;height:12%;
 transform:translateX(-50%);border-radius:55% 55% 22% 22%;
 background:radial-gradient(ellipse at 50% 57%,#ffe8ae9a 4%,#e0bc6170 27%,#e0bc612c 48%,transparent 73%);
 opacity:0;transition:opacity 190ms ease;mix-blend-mode:screen
}
#app[data-citta=luce][data-arena-nel-terreno=true] [data-edificio=arena][data-stato=restaurato]::after{opacity:.51}
#app[data-citta=luce][data-arena-nel-terreno=true] [data-edificio=arena]:is([aria-pressed=true],:focus-visible)::after{opacity:1}
`;
const html=one(await readFile(htmlPath,'utf8'),'</head>','<link rel="stylesheet" href="./arena-luce/room.css"><script defer src="./arena-luce/room.js"></script></head>');
await Promise.all([writeFile(jsPath,js),writeFile(cssPath,css),writeFile(htmlPath,html)]);
