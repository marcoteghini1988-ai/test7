(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),root=document.querySelector('#app');
if(!root)return;
const statusKey='eclissi.collaudo.voltera-residenti.v1.';
const rooms=[
 ['serrature','.f1-room[open]',null,.74,.68,.18,'Nives','Tecnica delle serrature',
  'Se il frammento non combacia, non forzarlo. Ogni alloggio ha una sua misura.','verifica un frammento'],
 ['decisioni','.fd-room[open]','.fd-world',.481,.636,.215,'Tecnico di recupero','Stanza delle decisioni',
  'Registro ogni traccia prima di riporla. I tre bauli si aprono con l’aiuto degli amici. Le lettere che trovi servono per la botola.','riordina i registri'],
 ['arena','.fa-room[open][data-fase=aperta]',null,.28,.61,.082,'Lena','Addetta alla pista',
  'Controllo che la pista scarichi a terra. Dopo il restauro puoi scorrere tra le tre sfide e scegliere da dove iniziare.','controlla la pista'],
];
const active=new Map();
const el=(doc,tag,className,value)=>{const a=doc.createElement(tag);a.className=className;if(value)a.textContent=value;return a;};
const frameSelector='iframe';
const abs=name=>new URL(name,base).href;
function modeSeen(id){try{return localStorage.getItem(statusKey+id)==='1';}catch{return false;}}
function markSeen(id){try{localStorage.setItem(statusKey+id,'1');}catch{}}
function link(doc){
 if(!doc.head||doc.querySelector('[data-vt-residents-css]'))return;
 const s=doc.createElement('link');s.rel='stylesheet';s.href=abs('scene.css');s.dataset.vtResidentsCss='1';doc.head.append(s);
}
// Voltèra: station belongs to one native scene; motion stays at the workbench.
const stationsFixed={
 'serrature':{layout:[.69,.67,.193],post:[.25,-.85,.85],visible:d=>d.getAttribute('data-stanza')==='centro'&&!d.querySelector('.f1-world[data-sala=centro][data-fase=apertura],.f1-world[data-sala=centro][data-fase=salita]'),anchor:d=>d.querySelector('.f1-world[data-sala=centro] .f1-plate'),pan:'.f1-stage'},
 'decisioni':{layout:[.44,.635,.217],post:[.235,-.67,.67],visible:d=>!d.querySelector('.fd-panel:not([hidden])'),anchor:d=>d.querySelector('.fd-world')},
 'shop':{layout:[.275,.82,.22],post:[.20,-.81,.81],visible:d=>!!d.querySelector('.market-room[data-page=""] .market-walk[data-stop=packs]'),anchor:d=>d.querySelector('.market-walk'),pan:'.market-walk'},
 'arena':{layout:[.86,.74,.094],post:[.24,-.60,.60],visible:d=>d.getAttribute('data-opponent')==='9'&&d.getAttribute('data-fase')==='aperta'&&!d.querySelector('.fa-rules:not([hidden])'),anchor:d=>d.querySelector('.fa-panorama'),pan:'.fa-panorama'},
};
function contactFor(id,wrap,host,doc,character,work){
 const config=stationsFixed[id];if(!config)return;
 const station=el(doc,'div','vt-work-station');station.setAttribute('aria-hidden','true');
 const prop=el(doc,'img','');prop.alt='';prop.src=abs('arte/postazione-'+id+'.webp');station.append(prop);
 wrap.dataset.operator=id;wrap.append(station);
 const body=work.cloneNode();body.className='vt-work-body';const upper=work.cloneNode();upper.className='vt-work-upper';character.append(body,upper);
 let observer,drag=false,start=0,pointer=null,timer;
 const frame=doc.defaultView;
 function visibility(){
  const show=config.visible(host)&&!drag;
  if(show===wrap.hidden)wrap.hidden=!show;
 }
 function watch(layout){
  observer=new frame.MutationObserver(layout);
  observer.observe(host,{subtree:true,attributes:true,childList:true,attributeFilter:['data-stanza','data-opponent','data-fase','data-stop','data-page','hidden']});
  if(config.pan){
   host.addEventListener('pointerdown',down,true);
   host.addEventListener('pointermove',move,{passive:true,capture:true});
   host.addEventListener('pointerup',up,true);host.addEventListener('pointercancel',up,true);
  }
  function down(e){if(!e.isPrimary||!e.target.closest(config.pan))return;pointer=e.pointerId;start=e.clientX;}
  function move(e){if(pointer===e.pointerId&&Math.abs(start-e.clientX)>12){drag=true;visibility();}}
  function up(e){if(pointer!==e.pointerId)return;pointer=null;if(!drag)return;
   frame.clearTimeout(timer);timer=frame.setTimeout(()=>{drag=false;layout();},410);
  }
  observersClean=()=>{host.removeEventListener('pointerdown',down,true);host.removeEventListener('pointermove',move,true);host.removeEventListener('pointerup',up,true);host.removeEventListener('pointercancel',up,true);};
 }
 let observersClean=()=>{};
 return {layout:config.layout,anchor:()=>config.anchor(host),visibility,watch,size(h){
  const [x,y,scale]=config.post;
  wrap.style.setProperty('--tool-h',h*scale+'px');
  wrap.style.setProperty('--station-x',h*x+'px');
  wrap.style.setProperty('--station-y',h*y+'px');
 },clean(){observer?.disconnect();observersClean();frame.clearTimeout(timer);}};
}

/* R70 decisioni: due operatori civili realmente al banco. I corpi non traslano. */
function makeDecisioniWorkers(host,doc,conf){
 const world=host.querySelector('.fd-world');if(!world||host.querySelector(':scope > .vt-resident-layer'))return null;
 const win=doc.defaultView,reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 const [id,,,,,,name,,message]=conf;
 const layer=el(doc,'div','fd70-crew');layer.dataset.fd70Crew='1';world.append(layer);
 const asset=f=>abs('arte/fd70/'+f+'.webp');
 const ledger=el(doc,'img','fd70-ledger');ledger.alt='';ledger.src=asset('ledger');ledger.draggable=false;layer.append(ledger);
 const speechLayer=el(doc,'div','vt-resident-layer');speechLayer.dataset.resident='decisioni';speechLayer.dataset.fd70Speech='1';
 const speech=el(doc,'section','vt-resident-speech');speech.setAttribute('aria-label','Dialogo con '+name);
 const portrait=el(doc,'img','vt-resident-portrait');portrait.alt='';
 const caption=el(doc,'div','vt-resident-copy'),quote=el(doc,'p','',message),done=el(doc,'button','vt-resident-next jade-key','Continua');
 quote.setAttribute('aria-live','polite');done.type='button';caption.append(el(doc,'h3','',name),quote,done);speech.append(portrait,caption);speechLayer.append(speech);host.append(speechLayer);
 let speaking=!modeSeen(id),current='writer',dead=false,raf=0,previous=0;
 const plan=[
  {key:'writer',label:'Addetta al registro',x:410,y:928,h:265,w:150,plan:[[0,800],[1,300],[2,350],[3,380],[4,350],[5,420],[6,370],[7,650],[0,700]]},
  {key:'inspector',label:'Addetto ai componenti',x:581,y:931,h:267,w:126,plan:[[0,780],[1,480],[2,300],[3,360],[4,650],[5,430],[6,360],[7,530],[0,600]]}
 ];
 const workers=plan.map((p,i)=>{
  const station=el(doc,'div','fd70-person');station.dataset.task=p.key;
  for(const [k,v,base] of [['x',p.x,1024],['y',p.y,1536],['h',p.h,1536],['w',p.w,1024]])station.style.setProperty('--fd70-'+k,(100*v/base)+'%');
  const shadow=el(doc,'span','fd70-shadow'),button=el(doc,'button','fd70-worker');button.type='button';button.title=p.label;button.setAttribute('aria-label',p.label);
  const c=el(doc,'canvas','fd70-figure');c.setAttribute('aria-hidden','true');button.append(c);station.append(shadow,button);layer.append(station);
  // R71 motion atlas: actual silhouette/texture interpolants rendered offline, 30 fps.
  const frameCount=p.key==='writer'?129:135,frameW=p.key==='writer'?239:198,frameH=420;
  const frames=Array.from({length:Math.ceil(frameCount/24)},(_,n)=>Object.assign(new win.Image(),{src:asset(p.key+'-motion-'+n),decoding:'async'}));
  const w={...p,i,station,button,c,ctx:c.getContext('2d'),frames,frameCount,frameW,frameH,age:i*1100,ready:false,last:-1};
  button.addEventListener('click',()=>{if(dead||blocked())return;if(current===p.key&&speaking){speaking=false;markSeen(id);}else{current=p.key;speaking=true;}refreshSpeech();});
  Promise.all(frames.map(f=>f.decode())).then(()=>{if(dead)return;c.width=w.frameW;c.height=w.frameH;w.ready=true;render(w,0);}).catch(()=>{station.hidden=true;});
  return w;
 });
 function blocked(){return world.inert||host.dataset.cellar==='open'||host.dataset.r30Facing==='entrance'||!!host.querySelector('.eclissi-journey-r7,.fd-panel:not([hidden])');}
 function refreshSpeech(){
  const blockedNow=blocked(),hide=!speaking||blockedNow;if(speech.hidden!==hide)speech.hidden=hide;speechLayer.dataset.speaking=String(speaking&&!blockedNow);
  const url=asset(current+'-portrait');if(portrait.src!==url)portrait.src=url;
  for(const w of workers){w.button.disabled=blockedNow;w.button.setAttribute('aria-expanded',String(speaking&&current===w.key&&!blockedNow));}
 }
 done.addEventListener('click',()=>{speaking=false;markSeen(id);refreshSpeech();workers.find(w=>w.key===current)?.button.focus({preventScroll:true});});
 function render(w,n){
  const c=w.c,x=w.ctx;if(!x||!w.ready||n===w.last)return;
  const q=n%24,src=w.frames[Math.floor(n/24)];
  x.clearRect(0,0,c.width,c.height);x.drawImage(src,(q%8)*w.frameW,Math.floor(q/8)*w.frameH,w.frameW,w.frameH,0,0,c.width,c.height);
  w.last=n;w.station.dataset.frame=String(n);
 }
 function tick(t){
  raf=0;if(dead||!host.isConnected)return;
  const dt=previous?Math.min(80,Math.max(0,t-previous)):0;previous=t;
  const stop=blocked()||doc.hidden||reduced.matches;
  for(const w of workers){
   if(!w.ready)continue;
   if(stop){if(reduced.matches&&w.last!==0){render(w,0);}continue;}
   if(speaking&&current===w.key)continue;
   w.age+=dt;render(w,Math.floor(w.age*.03)%w.frameCount);
  }
  raf=win.requestAnimationFrame(tick);
 }
 const observe=new win.MutationObserver(refreshSpeech);observe.observe(host,{subtree:true,attributes:true,childList:true,attributeFilter:['inert','data-cellar','data-r30-facing','hidden']});
 refreshSpeech();raf=win.requestAnimationFrame(tick);
 return ()=>{dead=true;win.cancelAnimationFrame(raf);observe.disconnect();speechLayer.remove();layer.remove();};
}


function setUp(host,doc,conf){
 if(conf[0]==='decisioni')return makeDecisioniWorkers(host,doc,conf);
 const [id,,anchor,fx,fy,targetHeight,name,role,message,work]=conf;
 if(!doc.body||host.querySelector(':scope > .vt-resident-layer'))return null;
 link(doc);
 const wrap=el(doc,'div','vt-resident-layer');wrap.dataset.resident=id;wrap.hidden=true;
 const character=el(doc,'button','vt-resident-sprite');character.type='button';
 character.setAttribute('aria-label',name+', '+work);character.title=name;
 const image=pose=>{
  const img=el(doc,'img','vt-resident-'+pose);img.src=abs('arte/'+id+'-'+pose+'.webp');img.alt='';img.draggable=false;return img;
 };
 const first=image('a'),second=image('b');
 const rasterWorkName=['serrature','decisioni','arena'].includes(id)?'volt-'+id:null;
 if(rasterWorkName)wrap.dataset.rasterWork='true';
 const reduceMotion=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
 const syncRaster=()=>{
  if(!rasterWorkName)return;
  const art=abs('../../campagna/npc-motion/'+rasterWorkName+
      '-still'+'.webp');
  if(first.src!==art)first.src=art;
 };
 character.append(first,second);
 const contact=contactFor(id,wrap,host,doc,character,second);
 const speech=el(doc,'section','vt-resident-speech');speech.setAttribute('aria-label','Dialogo con '+name);
 const portrait=image('b');portrait.className='vt-resident-portrait';
 const caption=el(doc,'div','vt-resident-copy');
 const quote=el(doc,'p','',message);quote.setAttribute('aria-live','polite');
 const done=el(doc,'button','vt-resident-next jade-key','Continua');done.type='button';
 caption.append(el(doc,'h3','',name),quote,done);
 speech.append(portrait,caption);
 wrap.append(character,speech);
 host.append(wrap);
 let speaking=!modeSeen(id),removed=false;
 function update(){speech.hidden=!speaking;wrap.dataset.speaking=String(speaking);character.setAttribute('aria-expanded',String(speaking));syncRaster();}
 character.onclick=()=>{speaking=!speaking;if(!speaking)markSeen(id);update();};
 done.onclick=()=>{markSeen(id);speaking=false;update();};
 function layout(){
  if(removed)return;
  contact?.visibility();syncRaster();
  const container=(contact?.anchor()||(anchor?host.querySelector(anchor):null))||host;
  const target=container.getBoundingClientRect(),box=wrap.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const [cx,cy,ch]=contact?.layout||[fx,fy,targetHeight];
  const height=Math.max(42,Math.min(box.height*.29,target.height*ch));
  const x=Math.max(27,Math.min(box.width-27,target.left-box.left+target.width*cx));
  const y=Math.max(height+24,Math.min(box.height-58,target.top-box.top+target.height*cy));
  wrap.style.setProperty('--x',x+'px');wrap.style.setProperty('--y',y+'px');wrap.style.setProperty('--h',height+'px');
  contact?.size(height);
 }
 const observer=new doc.defaultView.ResizeObserver(layout);
 observer.observe(host);observer.observe(wrap);const art=anchor&&host.querySelector(anchor);if(art)observer.observe(art);
 first.addEventListener('load',layout,{once:true});update();wrap.hidden=false;layout();
 contact?.watch(layout);
 reduceMotion.addEventListener('change',syncRaster);doc.addEventListener('visibilitychange',syncRaster);
 return ()=>{removed=true;observer.disconnect();contact?.clean();reduceMotion.removeEventListener('change',syncRaster);doc.removeEventListener('visibilitychange',syncRaster);wrap.remove();};
}
/* R68: Voltera power plant, two physical civilian workers, no economy changes. */
const centralPeople=[
 ['centrale','crediti','mira','Mira Valli','Controllo e preparo i depositi dei Crediti Fulmine: porto gli attrezzi con il carrello e verifico anche i condotti sul pianerottolo.'],
 ['centrale-energia','risorsa','ennio','Ennio Serra','Controllo le celle di Energia Fulmine e il macchinario che le alimenta; quando aggiungi una cella nuova mi occupo del montaggio.']
];
let centralDialog;
const centralActors=new Map();
const cf68Asset=name=>abs('arte/cf68/'+name+'.webp');
const cf68Placements={
 crediti:[[.199,.715,.149,.182],[.402,.715,.149,.182],[.602,.715,.149,.182],[.806,.715,.149,.182]],
 risorsa:[[.183,.622,.132,.170],[.395,.622,.132,.170],[.609,.622,.132,.170],[.823,.622,.132,.170]]
};

/* R75: tangible deposit levers, bolt seats and diagnostic indicators,
   registered to the existing R74 full-body hand/tool tips on their actual
   plate. Only settled actions are changed; the gait/stride/render assets,
   walking distance, root motion and economy are untouched. */
const cf75Tips={"mira-work":[[69.3,114.24],[67.58,113.23],[66.01,111.71],[62.39,108.25],[56.83,98.55],[53.39,84.78],[51.16,70.67],[51.82,58.81],[51.53,52.61],[51.49,49.12],[52.12,47.45],[52.46,47.44],[52.71,47.8],[52.73,48.53],[52.77,49.17],[53.34,49.3],[52.73,49.11],[52.24,48.8],[52.27,48.97],[52.17,49.35],[52.17,49.35],[52.27,48.97],[52.24,48.8],[52.73,49.11],[53.34,49.3],[52.77,49.17],[52.73,48.53],[52.71,47.8],[52.46,47.44],[52.12,47.45],[51.49,49.12],[51.53,52.61],[51.82,58.81],[51.16,70.67],[53.39,84.78],[56.83,98.55],[62.39,108.25],[66.01,111.71],[67.58,113.23],[69.3,114.24]],"mira-tool":[[56.52,114.82],[56.14,114.87],[55.65,114.76],[54.5,114.27],[51.99,112.95],[48.56,110.83],[44.8,108.46],[40.97,106.26],[37.3,104.55],[34.2,103.46],[31.39,103.24],[30.22,103.43],[29.31,102.82],[29.17,101.59],[29.12,100.25],[29.13,99.71],[28.9,99.02],[28.74,98.28],[28.48,97.73],[28.18,97.18],[28.18,97.18],[28.48,97.73],[28.74,98.28],[28.9,99.02],[29.13,99.71],[29.12,100.25],[29.17,101.59],[29.31,102.82],[30.22,103.43],[31.39,103.24],[34.2,103.46],[37.3,104.55],[40.97,106.26],[44.8,108.46],[48.56,110.83],[51.99,112.95],[54.5,114.27],[55.65,114.76],[56.14,114.87],[56.52,114.82]],"ennio-work":[[61.35,116.9],[61.07,116.42],[60.69,115.79],[60.32,115.02],[60.18,114.28],[59.9,113.28],[58.79,110.9],[54.92,105.08],[50.95,96.6],[48.95,86.54],[49.09,68.71],[49.39,59.45],[47.04,55.45],[45.16,53.55],[43.63,53.04],[43,53.76],[42.47,54.88],[42.15,55.52],[41.98,56.17],[42.09,56.29],[42.09,56.29],[41.98,56.17],[42.15,55.52],[42.47,54.88],[43,53.76],[43.63,53.04],[45.16,53.55],[47.04,55.45],[49.39,59.45],[49.09,68.71],[48.95,86.54],[50.95,96.6],[54.92,105.08],[58.79,110.9],[59.9,113.28],[60.18,114.28],[60.32,115.02],[60.69,115.79],[61.07,116.42],[61.35,116.9]],"ennio-tool":[[49.02,117.46],[48.34,117.09],[47.69,116.6],[47.27,116.11],[47.06,115.62],[47.07,115.3],[46.99,114.92],[46.76,114.39],[46.17,113.8],[45.43,113.1],[44.37,111.93],[44.08,111.32],[43.5,110.71],[42.26,110],[40.62,108.97],[38.79,107.72],[37.4,106.65],[36.48,106.17],[35.6,106.48],[35.39,106.66],[35.39,106.66],[35.6,106.48],[36.48,106.17],[37.4,106.65],[38.79,107.72],[40.62,108.97],[42.26,110],[43.5,110.71],[44.08,111.32],[44.37,111.93],[45.43,113.1],[46.17,113.8],[46.76,114.39],[46.99,114.92],[47.07,115.3],[47.06,115.62],[47.27,116.11],[47.69,116.6],[48.34,117.09],[49.02,117.46]],"ennio-kneel":[[36.04,144.92],[36.1,144.93],[36.13,144.95],[36.16,144.96],[36.19,144.96],[36.27,144.91],[36.27,144.84],[36.26,144.72],[36.28,144.53],[36.35,144.37],[36.5,144.14],[36.59,143.78],[36.51,143.45],[36.17,143.05],[35.61,142.53],[35.32,141.97],[35.39,141.55],[35.62,141.24],[35.8,141.03],[35.77,140.85],[35.6,140.79],[35.51,140.89],[35.55,141.2],[35.57,141.65],[35.51,142.16],[35.44,142.68],[35.26,143.09],[35,143.27],[34.83,143.31],[34.74,143.36],[34.57,143.45],[34.27,143.52],[33.78,143.56],[33.37,143.65],[33.12,143.76],[33.03,143.83],[33.04,143.84],[33.09,143.84],[33.23,143.89],[33.51,143.99]]};
const cf75ActionKinds=new Set(['work','tool','kneel','reach-work','release-work','reach-tool','release-tool','lower','rise']);
function cf75PoseTime(kind,age,duration){
 // Deliberate individual reach / press / settle / release, not a forever
 // repeating metronome. Holds use existing still frames, no image deformation.
 if(kind==='lower'||kind==='rise'||kind.startsWith('reach-')||kind.startsWith('release-'))return Math.min(.999,age/Math.max(1,duration));
 const p=Math.min(1,age/Math.max(1,duration));
 let stops;
 if(kind==='work')stops=[[0,0],[.32,16],[.48,16],[.60,20],[.73,20],[1,39]];
 else if(kind==='tool')stops=[[0,0],[.32,16],[.48,16],[.60,20],[.73,20],[1,39]];
 else if(kind==='kneel')stops=[[0,0],[.18,5],[.29,5],[.47,15],[.61,15],[.72,22],[.87,26],[1,39]];
 else return age/2700;
 let i=1;while(i<stops.length-1&&p>stops[i][0])i++;
 const a=stops[i-1],b=stops[i],t=(p-a[0])/(b[0]-a[0]);
 return Math.min(.999,(a[1]+(b[1]-a[1])*t+.01)/40);
}
function cf75PlantDetail(pane,actor,key,room,placements){
 const doc=pane.ownerDocument,isCredits=room==='crediti';
 const W=1024,H=1536,F=2/3;
 const mk=(z)=>{const c=doc.createElement('canvas');c.width=768;c.height=1152;c.className='cf75-service-hardware';c.setAttribute('aria-hidden','true');Object.assign(c.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:String(z)});return c;};
 const front=mk(3),rear=mk(0),fctx=front.getContext('2d'),rctx=rear.getContext('2d');
 pane.insertBefore(rear,actor);pane.append(front);
 const stations=placements.map((row,i)=>({id:i,x:Math.min(isCredits?.93:.923,row[0]+(isCredits?.096:.095)),y:isCredits?.758:.676,h:isCredits?.148:.14,zone:'floor',dir:-1,lever:null,checked:false,tight:[0,0],lowerTight:[0,0]}));
 const rearStation={id:'rear',x:.847,y:.547,h:.105,zone:'rear',dir:-1,lever:null,checked:false,tight:[0,0],lowerTight:[0,0]};
 let lastSignature='',lastContact='',lastFrame=-1,aspect=1;
 function active(s,build){const cells=pane.querySelectorAll('.fc-prop');return s.id==='rear'?!!pane.querySelector('.fc-prop[data-attiva]'):cells[s.id]?.hasAttribute('data-attiva')||build===s.id&&pane.hasAttribute('data-in-lavorazione');}
 function target(p,build){if(!p.visible)return null;if(p.zone==='rear'&&!isCredits&&Math.abs(p.x-rearStation.x)<.018&&Math.abs(p.y-rearStation.y)<.018&&active(rearStation,build))return rearStation;return stations.find(s=>active(s,build)&&p.zone==='floor'&&Math.abs(p.x-s.x)<.012&&Math.abs(p.y-s.y)<.013)||null;}
 function tip(kind,index){const a=cf75Tips[key+'-'+kind];return a?.[Math.max(0,Math.min(a.length-1,index))]||null;}
 function metal(c,x,y,w,h){const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#846146');g.addColorStop(.14,'#c49056');g.addColorStop(.32,'#332821');g.addColorStop(.72,'#745032');g.addColorStop(1,'#b27b42');return g;}
 function line(c,x,y,x2,y2,stroke,n=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=stroke;c.lineWidth=n;c.stroke();}
 function box(c,x,y,w,h,r=2){c.beginPath();c.roundRect(x,y,w,h,r);}
 function screw(c,x,y,r,turn=0){
  c.save();c.translate(x,y);
  c.beginPath();c.ellipse(0,.6,r+1.1,r+.65,0,0,Math.PI*2);c.fillStyle='#211912';c.fill();
  c.rotate(turn);c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fillStyle=metal(c,-r,-r,r*2,r*2);c.fill();c.strokeStyle='#4b3020';c.lineWidth=.85;c.stroke();
  line(c,-r*.55,0,r*.55,0,'#261e15',.9);line(c,-r*.5,-.4,r*.35,-.4,'#e4b782',.55);c.restore();
 }
 function light(c,x,y,on,amber){
  c.fillStyle='#171715';c.beginPath();c.arc(x,y,3.8,0,Math.PI*2);c.fill();c.strokeStyle='#9b6b3b';c.lineWidth=.9;c.stroke();
  c.fillStyle=on?'#76d8d1':amber?'#dca55b':'#55574c';c.beginPath();c.arc(x,y,2.1,0,Math.PI*2);c.fill();
  c.fillStyle=on?'#ccffff':amber?'#f8d294':'#8c8c76';c.beginPath();c.arc(x-.6,y-.6,.75,0,Math.PI*2);c.fill();
 }
 function drawPanel(c,s,kind,index,underConstruction){
  const sc=s.h*H/192,sx=sc*aspect;c.save();c.translate(s.x*W-sx*80,s.y*H-sc*192);c.scale(sx,sc);
  function bezel(x,y,w,h){c.shadowColor='#080a0990';c.shadowBlur=1.5;c.shadowOffsetX=1;c.shadowOffsetY=1.4;box(c,x,y,w,h,2);c.fillStyle=metal(c,x,y,w,h);c.fill();c.shadowBlur=0;c.shadowOffsetX=0;c.shadowOffsetY=0;box(c,x+2,y+2,w-4,h-4,1);c.fillStyle='#192121';c.fill();c.strokeStyle='#9f7041';c.lineWidth=.85;c.stroke();line(c,x+3,y+3,x+w-3,y+3,'#d4a36a',.6);}
  // Two compact embedded hardware fittings instead of one flat board over
  // the existing painted coil. They remain attached at the rendered reach.
  const a=tip('work',16),b=tip('work',20),lx=Math.min(a[0],b[0])-9,ly=Math.min(a[1],b[1])-9,lw=Math.max(21,Math.abs(a[0]-b[0])+18),lh=Math.max(23,Math.abs(a[1]-b[1])+18);
  bezel(lx,ly,lw,lh);screw(c,lx+3.4,ly+3.5,1.3);screw(c,lx+lw-3.4,ly+lh-3.5,1.3);
  c.lineCap='round';line(c,a[0],a[1],b[0],b[1],'#674b31',6.5);line(c,a[0],a[1],b[0],b[1],'#111719',4.2);line(c,a[0]-.9,a[1]+.3,b[0]-.9,b[1]+.3,'#9b7955',.7);
  const lever=s.lever||tip('work',16);c.beginPath();c.ellipse(lever[0]+.9,lever[1]+1,3.5,3.1,.4,0,Math.PI*2);c.fillStyle='#0a0c0c';c.fill();c.beginPath();c.ellipse(lever[0],lever[1],3.5,2.9,.4,0,Math.PI*2);c.fillStyle=metal(c,lever[0]-3,lever[1]-3,6,6);c.fill();c.strokeStyle='#dbb780';c.lineWidth=.75;c.stroke();
  light(c,lx+lw-5,ly+5,s.checked,underConstruction&&!s.checked);
  const t1=tip('tool',16),t2=tip('tool',20),tx=Math.min(t1[0],t2[0])-6,ty=Math.min(t1[1],t2[1])-6,tw=Math.max(16,Math.abs(t1[0]-t2[0])+12),th=Math.max(15,Math.abs(t1[1]-t2[1])+12);
  bezel(tx,ty,tw,th);screw(c,t1[0],t1[1],3.05,s.tight[0]);screw(c,t2[0],t2[1],3.05,s.tight[1]);
  c.restore();
 }
 function drawBase(c,s){
  if(isCredits||s.zone==='rear')return;
  const sc=s.h*H/192,sx=sc*aspect;c.save();c.translate(s.x*W-sx*80,s.y*H-sc*192);c.scale(sx,sc);
  // Two real bolts on the little bracket across the lower coupling. The
  // crouching worker's wrench reaches these, not the empty floor.
  c.shadowColor='#080a0b99';c.shadowBlur=1.6;c.shadowOffsetY=1.4;
  box(c,23,127,33,30,3);c.fillStyle=metal(c,23,127,33,30);c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
  box(c,26,130,27,24,2);c.fillStyle='#292521';c.fill();line(c,28,131,51,131,'#ce9e60',.75);
  const a=tip('kneel',5),b=tip('kneel',15);screw(c,a[0],a[1],3.1,s.lowerTight[0]);screw(c,b[0],b[1],3.1,s.lowerTight[1]);c.restore();
 }
 function resetCanvas(c){if(!c)return;c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0);c.clearRect(0,0,W,H);}
 function paint(p,kind,atlasKind,index,build){
  const rect=pane.getBoundingClientRect();aspect=rect.width>0?W/H*rect.height/rect.width:1;
  const s=target(p,build),valid=s&&atlasKind===kind&&['work','tool','kneel'].includes(kind),keyframe=valid?tip(kind,index):null;
  const contact=valid&&keyframe?s.id+':'+kind:'',first=lastContact!==contact;
  if(first)lastFrame=-1;
  let physical='none',err=null;
  if(valid&&keyframe){
   if(kind==='work'){
    if(index>=14&&index<=25){s.lever=keyframe.slice();physical='levetta';err=0;if(index>=19)s.checked=true;}
   }else{
    const b1=tip(kind,kind==='kneel'?5:16),b2=tip(kind,kind==='kneel'?15:20),b=[b1,b2];
    const d=b.map(t=>Math.hypot(t[0]-keyframe[0],t[1]-keyframe[1]));
    const i=d[0]<=d[1]?0:1;err=d[i];
    if(err<=3.3){
     const phase=kind==='kneel'?s.lowerTight:s.tight;
     if(index!==lastFrame){phase[i]+=Math.max(0,Math.min(.16,.045*(first?1:Math.abs(index-lastFrame))))}
     physical='bullone-'+(i+1);
    }
   }
  }
  pane.dataset.cf75Task=valid?kind:kind==='push'?'carrello':'riposo';
  pane.dataset.cf75Contact=physical;
  pane.dataset.cf75Station=s?String(s.id):'';
  if(err===null)delete pane.dataset.cf75Gap;else pane.dataset.cf75Gap=err.toFixed(2);
  const signature=[aspect.toFixed(5),...stations.map(t=>active(t,build)?[t.id,t.checked,t.lever,t.tight,t.lowerTight].join('/'):'-'),active(rearStation,build)?[rearStation.checked,rearStation.lever,rearStation.tight].join('/'):'-',build??'-'].join('|');
  if(signature!==lastSignature){
   lastSignature=signature;resetCanvas(fctx);resetCanvas(rctx);
   for(const t of stations)if(active(t,build)){drawPanel(fctx,t,null,0,t.id===build);drawBase(fctx,t);}
   if(!isCredits&&active(rearStation,build))drawPanel(rctx,rearStation,null,0,false);
  }
  lastContact=contact;lastFrame=valid?index:-1;
 }
 return {target,paint,dispose(){front.remove();rear.remove();}};
}

function makeCentraleResident(dialog,pane,conf){
 const [id,room,key,name,line]=conf,doc=pane.ownerDocument,win=doc.defaultView,isCredits=room==='crediti';
 const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 const actor=el(doc,'div','cf68-worker-layer');
 actor.dataset.zone='floor';actor.hidden=true;
 pane.dataset.cf68='1';
 const shadow=el(doc,'span','cf68-shadow'),button=el(doc,'button','cf68-worker');
 button.type='button';button.title=name;button.setAttribute('aria-label',name+', addetto ai depositi');button.setAttribute('aria-expanded','false');
 const imgURLs=Array.from({length:9},(_,i)=>cf68Asset(key+'-'+i));
 const sprites=imgURLs.map(src=>{const im=el(doc,'img','cf68-worker-frame');im.src=src;im.alt='';im.draggable=false;im.hidden=true;return im;});
 button.append(...sprites);actor.append(shadow,button);pane.insertBefore(actor,pane.querySelector('.fc-prop')||null);
 const detail=cf75PlantDetail(pane,actor,key,room,cf68Placements[room]);
 // Each of the original painted props remains the real production module.
 // The lower section of the *next* module is visible only while its native
 // construction timer is running; it has no state/economy of its own.
 const partial=el(doc,'div','cf68-partial');
 const partialImg=el(doc,'img','');partialImg.src=new URL('../centrale/modulo-'+room+'.webp',base).href;
 partialImg.alt='';partialImg.draggable=false;partial.append(partialImg);pane.append(partial);partial.hidden=true;
 const cartLayer=isCredits?el(doc,'div','cf68-cart-layer'):null;
 let cartImg,cartShadow;
 if(cartLayer){
  cartImg=el(doc,'img','cf68-cart');cartImg.src=cf68Asset('cart');cartImg.alt='';cartImg.draggable=false;
  cartShadow=el(doc,'span','cf68-cart-shadow');cartLayer.append(cartShadow,cartImg);cartLayer.hidden=true;pane.append(cartLayer);
 }
 // The painted metal rail remains in front of the smaller upper-floor worker.
 // Both rail strips use the original background at the native plate geometry.
 if(isCredits){
  for(const name of ['top','middle','foot']){
   const rail=el(doc,'div','cf68-rail cf68-rail-'+name);rail.setAttribute('aria-hidden','true');pane.append(rail);
  }
 }
 const bubble=el(doc,'section','vt-resident-layer vt-centrale-dialogue');bubble.hidden=true;bubble.dataset.crew=id;bubble.setAttribute('aria-label','Dialogo con '+name);
 const sheet=el(doc,'div','vt-resident-speech'),copy=el(doc,'div','vt-resident-copy'),quote=el(doc,'p','',line),done=el(doc,'button','vt-resident-next jade-key','Continua');
 const portrait=el(doc,'img','vt-resident-portrait');portrait.src=cf68Asset(key+'-portrait');portrait.alt='';
 quote.setAttribute('aria-live','polite');done.type='button';copy.append(el(doc,'h3','',name),quote,done);sheet.append(portrait,copy);bubble.append(sheet);dialog.append(bubble);

 const px=(x,y,h,zone='floor',dir=-1,visible=true)=>({x,y,h,zone,dir,visible});
 const primary=()=>{
  // Always maintain an installed deposit; never mime work into an empty slot.
  const level=Math.min(3,Math.max(0,Number(pane.dataset.miglioramento)||0));
  const x=cf68Placements[room][level][0];
  return isCredits?px(Math.min(.930,x+.096),.758,.148):px(Math.min(.923,x+.095),.676,.140);
 };
 let main=primary(),p={...main},cart={x:.626,y:.790,h:.082,dir:-1},route=[],segment=null,active=false,speaking=false,started=false,ready=false,dead=false,raf=0,previous=0,mode='deposito',lastPose=-1,lastFlip=0,build=null,workAge=0,wasReduced=false,gaitAge=0,lastGait='',lastGaitDir=0;
 // R74: whole native skeleton, original recorded human locomotion.
 const r74Manifest={"mira":{"walkCycleMetres":1.4560546875,"walkCyclePixels":286.648,"duration":1.2000000476837158,"legMethod":"original Rocketbox full-skeleton recorded clip","types":{"idle":40,"walk":48,"push":48,"work":40,"tool":40,"walk-idle":48,"walk-work":48,"walk-tool":48,"push-idle":48,"push-work":48,"idle-walk":8}},"ennio":{"walkCycleMetres":1.2138671875,"walkCyclePixels":234.152,"duration":1.2000000476837158,"legMethod":"original Rocketbox full-skeleton recorded clip","types":{"idle":40,"walk":48,"work":40,"tool":40,"kneel":40,"walk-idle":48,"walk-work":48,"walk-tool":48,"walk-kneel":48,"idle-walk":8}}};
 const r74Motion=r74Manifest[key],r74Stride=r74Motion.walkCyclePixels;
 const atlas=new Map(),types=Object.keys(r74Motion.types);
 const dense=el(doc,'canvas','cf68-worker-frame cf71-dense');
 dense.width=160;dense.height=192;dense.hidden=true;dense.setAttribute('aria-hidden','true');
 button.append(dense);const ctx=dense.getContext('2d',{alpha:true});
 let denseKey='',denseIndex=-1,gaitDistance=0,motionKind='',lastNormalIndex=0,change=null;
 const atlasImages=types.map(type=>{const im=new win.Image();im.src=abs('arte/cf74/'+key+'-'+type+'.webp');atlas.set(type,im);return im;});

 // R76: true 3D recorded turns and working view. Never mirror the new sprites; direction changes complete before displacement. Exact R74 stride remains.
 const r76Motion={"mira":{"types":{"walk-l":48,"walk-r":48,"idle-l":24,"idle-r":24,"idle-work":24,"turn-lr":32,"turn-rl":32,"turn-lw":12,"turn-wl":9,"turn-rw":17,"turn-wr":17,"work":40,"tool":40},"tips":{"work":[[69.3,114.24],[67.58,113.23],[66.01,111.71],[62.39,108.25],[56.83,98.55],[53.39,84.78],[51.16,70.67],[51.82,58.81],[51.53,52.61],[51.49,49.12],[52.12,47.45],[52.46,47.44],[52.71,47.8],[52.73,48.53],[52.77,49.17],[53.34,49.3],[52.73,49.11],[52.24,48.8],[52.27,48.97],[52.17,49.35],[52.17,49.35],[52.27,48.97],[52.24,48.8],[52.73,49.11],[53.34,49.3],[52.77,49.17],[52.73,48.53],[52.71,47.8],[52.46,47.44],[52.12,47.45],[51.49,49.12],[51.53,52.61],[51.82,58.81],[51.16,70.67],[53.39,84.78],[56.83,98.55],[62.39,108.25],[66.01,111.71],[67.58,113.23],[69.3,114.24]],"tool":[[56.52,114.82],[56.14,114.87],[55.65,114.76],[54.5,114.27],[51.99,112.95],[48.56,110.83],[44.8,108.46],[40.97,106.26],[37.3,104.55],[34.2,103.46],[31.39,103.24],[30.22,103.43],[29.31,102.82],[29.17,101.59],[29.12,100.25],[29.13,99.71],[28.9,99.02],[28.74,98.28],[28.48,97.73],[28.18,97.18],[28.18,97.18],[28.48,97.73],[28.74,98.28],[28.9,99.02],[29.13,99.71],[29.12,100.25],[29.17,101.59],[29.31,102.82],[30.22,103.43],[31.39,103.24],[34.2,103.46],[37.3,104.55],[40.97,106.26],[44.8,108.46],[48.56,110.83],[51.99,112.95],[54.5,114.27],[55.65,114.76],[56.14,114.87],[56.52,114.82]]}},"ennio":{"types":{"walk-l":48,"walk-r":48,"idle-l":24,"idle-r":24,"idle-work":24,"turn-lr":32,"turn-rl":32,"turn-lw":12,"turn-wl":9,"turn-rw":17,"turn-wr":17,"work":40,"tool":40,"kneel":40,"lower":24,"rise":24},"tips":{"work":[[61.35,116.9],[61.07,116.42],[60.69,115.79],[60.32,115.02],[60.18,114.28],[59.9,113.28],[58.79,110.9],[54.92,105.08],[50.95,96.6],[48.95,86.54],[49.09,68.71],[49.39,59.45],[47.04,55.45],[45.16,53.55],[43.63,53.04],[43,53.76],[42.47,54.88],[42.15,55.52],[41.98,56.17],[42.09,56.29],[42.09,56.29],[41.98,56.17],[42.15,55.52],[42.47,54.88],[43,53.76],[43.63,53.04],[45.16,53.55],[47.04,55.45],[49.39,59.45],[49.09,68.71],[48.95,86.54],[50.95,96.6],[54.92,105.08],[58.79,110.9],[59.9,113.28],[60.18,114.28],[60.32,115.02],[60.69,115.79],[61.07,116.42],[61.35,116.9]],"tool":[[49.02,117.46],[48.34,117.09],[47.69,116.6],[47.27,116.11],[47.06,115.62],[47.07,115.3],[46.99,114.92],[46.76,114.39],[46.17,113.8],[45.43,113.1],[44.37,111.93],[44.08,111.32],[43.5,110.71],[42.26,110],[40.62,108.97],[38.79,107.72],[37.4,106.65],[36.48,106.17],[35.6,106.48],[35.39,106.66],[35.39,106.66],[35.6,106.48],[36.48,106.17],[37.4,106.65],[38.79,107.72],[40.62,108.97],[42.26,110],[43.5,110.71],[44.08,111.32],[44.37,111.93],[45.43,113.1],[46.17,113.8],[46.76,114.39],[46.99,114.92],[47.07,115.3],[47.06,115.62],[47.27,116.11],[47.69,116.6],[48.34,117.09],[49.02,117.46]],"kneel":[[36.04,144.92],[36.1,144.93],[36.13,144.95],[36.16,144.96],[36.19,144.96],[36.27,144.91],[36.27,144.84],[36.26,144.72],[36.28,144.53],[36.35,144.37],[36.5,144.14],[36.59,143.78],[36.51,143.45],[36.17,143.05],[35.61,142.53],[35.32,141.97],[35.39,141.55],[35.62,141.24],[35.8,141.03],[35.77,140.85],[35.6,140.79],[35.51,140.89],[35.55,141.2],[35.57,141.65],[35.51,142.16],[35.44,142.68],[35.26,143.09],[35,143.27],[34.83,143.31],[34.74,143.36],[34.57,143.45],[34.27,143.52],[33.78,143.56],[33.37,143.65],[33.12,143.76],[33.03,143.83],[33.04,143.84],[33.09,143.84],[33.23,143.89],[33.51,143.99]]}}}[key],a76=new Map();let facing='l';
 const frames76=Object.keys(r76Motion.types).map(name=>{const im=new win.Image();im.src=abs('arte/cf76/'+key+'-'+name+'.webp');a76.set(name,im);return im;});
 function render76(kind,phase){
  let name;if(kind.startsWith('turn-'))name=kind;else if(kind==='walk')name='walk-'+(facing==='r'?'r':'l');else if(kind==='work'||kind==='tool'||kind==='kneel'||kind==='lower'||kind==='rise')name=kind;else if(kind==='idle'||kind.startsWith('reach-')||kind.startsWith('release-'))name='idle-'+(facing==='w'?'work':facing);else return false;
  const im=a76.get(name),count=r76Motion.types[name];if(!im||!im.complete||!im.naturalWidth||!count)return false;
  const loop=kind==='walk'||kind==='idle'||kind.startsWith('reach-')||kind.startsWith('release-');const t=loop?((phase%1+1)%1):Math.max(0,Math.min(.999,phase));const i=Math.max(0,Math.min(count-1,Math.floor(t*count)));
  if(denseKey!==name||denseIndex!==i||dense.hidden){ctx.clearRect(0,0,160,192);ctx.drawImage(im,(i%8)*160,Math.floor(i/8)*192,160,192,0,0,160,192);for(const sprite of sprites)sprite.hidden=true;dense.hidden=false;denseKey=name;denseIndex=i;button.dataset.frame=kind+':'+name+':'+i;}
  motionKind=kind;button.style.setProperty('--cf68-flip','1');lastFlip=0;pane.dataset.cf76Facing=facing;return true;
 }
 const images=[...sprites,...atlasImages,...frames76];
 function renderDense(kind,phase,force=false){
   if(!ctx)return false;
   // The R74 pre-rendered full-body transitions also provide controlled
   // bows/stand-ups and reach/withdrawal from a settled work position.
   if(kind==='lower'||kind==='rise'||kind.startsWith('reach-')||kind.startsWith('release-')){
    const action=kind==='lower'||kind==='rise'?'kneel':kind.split('-')[1];
    const t='walk-'+action,im=atlas.get(t);
    if(im?.complete&&im.naturalWidth){
     const reverse=kind==='rise'||kind.startsWith('release-');
     const part=Math.max(0,Math.min(5,Math.floor(Math.min(.999,phase)*6)));
     const i=reverse?5-part:part;
     change=null;motionKind=kind;
     if(denseKey!==t||denseIndex!==i||dense.hidden){
      ctx.clearRect(0,0,160,192);ctx.drawImage(im,(i%8)*160,Math.floor(i/8)*192,160,192,0,0,160,192);
      for(const sprite of sprites)sprite.hidden=true;
      dense.hidden=false;denseKey=t;denseIndex=i;button.dataset.frame=kind+':'+t+':'+i;
     }
     return true;
    }
    kind='idle';phase=0;force=true;
   }
   if(!atlas.has(kind)){kind='idle';phase=0;force=true;}
   const frames=r74Motion.types[kind],normalI=Math.floor(((phase%1+1)%1)*frames)%frames;
   const now=win.performance.now();
   if(kind!==motionKind){
    const from=motionKind;const tkey=from+'-'+kind;
    change=null;
    // These are pre-rendered complete 3D skeletal pose transitions, not
    // opacity blends. Eight phase groups preserve the incoming foot posture.
    if(!force&&atlas.has(tkey)&&(from==='walk'||from==='push')){
     const bin=Math.max(0,Math.min(7,Math.floor(lastNormalIndex/48*8)));
     change={key:tkey,base:bin*6,count:6,start:now,duration:230};
    }else if(!force&&from==='idle'&&kind==='walk'&&atlas.has('idle-walk')){
     change={key:'idle-walk',base:0,count:8,start:now,duration:175};
    }
    motionKind=kind;
   }
   if(force)change=null;
   let name=kind,i=normalI;
   if(change){const f=(now-change.start)/change.duration;
     if(f>=1)change=null;else{name=change.key;i=change.base+Math.min(change.count-1,Math.floor(f*change.count));}
   }
   const im=atlas.get(name);if(!im||!im.complete||!im.naturalWidth)return false;
   if(denseKey!==name||denseIndex!==i||dense.hidden){
     ctx.clearRect(0,0,160,192);ctx.drawImage(im,(i%8)*160,Math.floor(i/8)*192,160,192,0,0,160,192);
     for(const sprite of sprites) sprite.hidden=true;
     dense.hidden=false;denseKey=name;denseIndex=i;button.dataset.frame=kind+':'+name+':'+i;
   }
   lastNormalIndex=normalI;
   return true;
 }
 function displayPose(frame,dir,kind,phase){
  if(render76(kind||'idle',phase??0)){lastPose=frame;return;}
  if(renderDense(kind||"idle",phase===undefined?0:phase,phase===undefined)){lastPose=frame;}
  else {
   const wasDense=!dense.hidden;dense.hidden=true;
   if(frame!==lastPose||wasDense){if(lastPose>=0)sprites[lastPose].hidden=true;sprites[frame].hidden=false;button.dataset.frame=String(frame);lastPose=frame;}
  }
  if(dir!==lastFlip){button.style.setProperty('--cf68-flip',dir===1?'-1':'1');lastFlip=dir;}
 }
 const at=(node,loc)=>{
  node.style.setProperty('--cf68-x',loc.x*100+'%');node.style.setProperty('--cf68-y',loc.y*100+'%');
  node.style.setProperty('--cf68-h',loc.h*100+'%');
 };
 function paint(frame,kind,phase){
  if(cf75ActionKinds.has(kind)&&!detail.target(p,build)){kind='idle';frame=0;phase=0;}
  const show=p.visible&&active;
  actor.hidden=!show;actor.dataset.zone=p.zone;actor.dataset.action=kind;
  actor.style.zIndex=p.zone==='upper'?'3':p.zone==='rear'?'0':kind==='push'?'5':'4';
  if(show){at(actor,p);displayPose(frame,p.dir,kind,phase);}
  detail.paint(p,show?kind:'idle',denseKey,denseIndex,build);
  button.tabIndex=show?0:-1;
  if(cartLayer){
   if(kind==='push'){
    // Sprite sheet poses have hands extended at waist height. Cart width,
    // height and horizontal anchor put its actual painted handle at the hands.
    cart={x:p.x+p.dir*.141,y:p.y,h:p.h*.55,dir:p.dir};
   }
   at(cartLayer,cart);cartLayer.style.setProperty('--cf68-cart-flip',cart.dir===1?'-1':'1');
   cartLayer.hidden=!active;cartLayer.style.zIndex=kind==='push'?'4':'5';
  }
  pane.dataset.cf68Mode=mode;pane.dataset.cf68Zone=p.zone;pane.dataset.cf68Action=kind;
  pane.dataset.cf68X=p.x.toFixed(3);pane.dataset.cf68Y=p.y.toFixed(3);
 }
 // The native .fc-pane attributes are the only authoritative construction
 // state. While its completion art is visible, retain the same work target.
 function buildTarget(){
  const level=Number(pane.dataset.miglioramento)||0;
  if(pane.hasAttribute('data-in-lavorazione'))return Math.min(3,level+1);
  if(pane.hasAttribute('data-caricamento'))return Math.min(3,level);
  return null;
 }
 function syncPartial(target){
  if(target===null||!pane.hasAttribute('data-in-lavorazione')){partial.hidden=true;return;}
  if(!cf68Placements[room][target]){partial.hidden=true;return;}
  const [x,y,w,h]=cf68Placements[room][target];
  for(const [k,v] of [['x',x],['y',y],['w',w],['h',h]])partial.style.setProperty('--cf68-'+k,100*v+'%');
  const ratio=Number(pane.dataset.cf75Progress)||0;
  partial.style.clipPath='inset('+Math.max(18,50-32*Math.min(1,ratio))+'% 0 0 0)';
  partial.hidden=false;
 }
 const seg=(to,duration,kind='walk')=>({to,duration,kind});
 const hold=(duration,kind='work')=>({to:null,duration,kind});
 const hideAt=to=>({snap:to,duration:1,kind:'transit'});
 const tr=(...items)=>items;
 const moveTo=(target,speed=0.135)=>{
  let from={...p},out=[];
  // Walking is always on the ground shown in the drawing; vertical transfer
  // is outside the viewport. The worker never climbs empty space.
  if(from.zone==='upper'){
   const right=from.x>=.5,edge=right?.81:.19;
   out.push(seg(px(edge,.474,.074,'upper',right?1:-1),Math.max(800,Math.abs(from.x-edge)*6500)));
   out.push(hideAt(px(right?1.14:-.14,.783,.148,'floor',right?-1:1,false)),hold(1700,'transit'));
   out.push(hideAt(px(right?1.14:-.14,.783,.148,'floor',right?-1:1,true)));from=px(right?1.14:-.14,.783,.148,'floor',right?-1:1);
  }else if(!from.visible){
   const right=from.x>=.5;
   from=isCredits?px(right?1.14:-.14,.783,.148,'floor',right?-1:1):px(right?.95:.05,.665,.140,'floor',right?-1:1);
   out.push(hideAt({...from,visible:false}),hold(600,'transit'),hideAt(from));
  }else if(from.zone==='rear'&&!isCredits){
   // Energy room: on the right service aisle, behind its deposits.
   out.push(seg(px(.935,.587,.116,'rear',1),1200),seg(px(.945,.667,.140,'floor',-1),1500));
   from=px(.945,.667,.140,'floor',-1);
  }
  let dir=target.x>=from.x?1:-1;
  const walkY=isCredits?.783:.690;
  const lane=px(from.x,walkY,from.h,'floor',dir);
  if(Math.abs(from.y-walkY)>.013)out.push(seg(lane,Math.max(380,Math.abs(from.y-walkY)*6200)));
  const endpoint=px(target.x,walkY,target.h,'floor',dir);
  if(Math.abs(from.x-target.x)>.015)out.push(seg(endpoint,Math.max(550,Math.abs(from.x-target.x)/speed*1000)));
  out.push(seg({...target,dir},Math.max(350,Math.abs(walkY-target.y)*6400)));
  out.push({snap:{...target},duration:180,kind:'idle'});
  return out;
 };
 const probeCycle=()=>[hold(270,'reach-work'),hold(3400,'work'),hold(270,'release-work'),hold(680,'idle')];
 const wrenchCycle=()=>[hold(270,'reach-tool'),hold(3300,'tool'),hold(270,'release-tool'),hold(850,'idle')];
 const checkCycle=()=>[...probeCycle(),...wrenchCycle()];
 const buildCycle=()=>isCredits?[...wrenchCycle(),...probeCycle(),hold(1150,'idle')]:[hold(360,'lower'),hold(3900,'kneel'),hold(360,'rise'),hold(850,'idle'),...wrenchCycle(),hold(1300,'idle')];
 const normalCredit=()=>{
  // Cart stays parked on the ground at the front of the third bay while
  // Mira checks the machinery elsewhere; her passage behind the upper rail
  // is a physically separate visible corridor.
  return [
   ...moveTo(main),...checkCycle(),
   seg(px(main.x,.789,.148,'floor',1),500),
   seg(px(.774,.789,.148,'floor',main.x<=.774?1:-1),Math.max(700,Math.abs(main.x-.774)/.135*1000)),
   {snap:px(.774,.789,.148,'floor',-1),duration:180,kind:'idle'},hold(900,'idle'),
   seg(px(1.15,.783,.148,'floor',1),3000),
   hideAt(px(1.15,.783,.148,'floor',1,false)),hold(1800,'transit'),
   hideAt(px(.81,.474,.074,'upper',-1,false)),hold(500,'transit'),
   hideAt(px(.81,.474,.074,'upper',-1,true)),
   seg(px(.19,.474,.074,'upper',-1),5900),
   hideAt(px(.19,.474,.074,'upper',-1,false)),hold(2600,'transit'),
   hideAt(px(-.15,.783,.148,'floor',1,true)),
   seg(px(.295,.783,.148,'floor',1),4000),seg(px(.295,.758,.148,'floor',-1),650),
   ...checkCycle(),
   seg(px(.295,.785,.148,'floor',1),550),seg(px(main.x,.785,.148,'floor',main.x>=.295?1:-1),Math.max(500,Math.abs(main.x-.295)/.135*1000)),
   seg(main,650),{snap:main,duration:150,kind:'idle'}
  ];
 };
 const normalEnergy=()=>[
  ...moveTo(main),...probeCycle(),hold(360,'lower'),hold(3650,'kneel'),hold(360,'rise'),hold(850,'idle'),
  seg(px(main.x,.691,.140,'floor',1),500),seg(px(.925,.690,.140,'floor',1),Math.max(800,Math.abs(main.x-.925)/.135*1000)),
  seg(px(.943,.652,.132,'floor',1),750),seg(px(.933,.583,.115,'rear',-1),1180),
  seg(px(.847,.547,.105,'rear',-1),1350),...checkCycle(),
  seg(px(.933,.583,.115,'rear',1),1300),seg(px(.945,.667,.138,'floor',-1),1500),
  seg(px(main.x,.690,.140,'floor',-1),Math.max(850,Math.abs(main.x-.945)/.135*1000)),seg(main,620),hold(700,'idle')
 ];
 function installRoute(steps,nextMode){route=steps;segment=null;previous=0;mode=nextMode;workAge=0;}
 function beginRoutine(){
  build=null;main=primary();delete pane.dataset.cf68BuildSlot;
  const rise=!isCredits&&['kneel','lower'].includes(pane.dataset.cf68Action)?[hold(360,'rise')]:[];
  installRoute([...rise,...(isCredits?normalCredit():normalEnergy())],'deposito');
 }
 function construct(slot){
  build=slot;pane.dataset.cf68BuildSlot=String(slot);
  const x=cf68Placements[room][slot][0];
  const target=isCredits?px(Math.min(.930,x+.096),.758,.148,'floor',-1):px(Math.min(.923,x+.095),.676,.140,'floor',-1);
  const rise=!isCredits&&['kneel','lower'].includes(pane.dataset.cf68Action)?[hold(360,'rise')]:[];
  installRoute([...rise,...moveTo(target,.19),...buildCycle()],'costruzione');
 }
 function setupEntry(){
  main=primary();facing='l';
  if(isCredits&&modeSeen(id)){
   p=px(1.15,.790,.148,'floor',-1);
   cart={x:1.009,y:.790,h:.0814,dir:-1};
   installRoute([seg(px(.767,.790,.148,'floor',-1),3200,'push'),hold(450,'idle'),seg(px(main.x,.790,.148,'floor',main.x>=.767?1:-1),Math.max(680,Math.abs(main.x-.767)/.135*1000)),seg(main,550),...probeCycle()],'carrello');
  }else if(isCredits){
   p=px(.880,.790,.148,'floor',-1);
   cart={x:.739,y:.790,h:.0814,dir:-1};
   installRoute([seg(px(.767,.790,.148,'floor',-1),1150,'push'),hold(450,'idle'),seg(main,760),...probeCycle()],'carrello');
   setSpeech(true);
  }else{
   p={...main};beginRoutine();
   if(!modeSeen(id))setSpeech(true);
  }
 }
 const ease=t=>t; // gait speed is constant; no jerky accelerations mid-step
 function startNext(){
  if(!route.length){
   if(build!==null){route=buildCycle();}
   else{beginRoutine();}
  }
  const n=route.shift();if(n.snap){p={...n.snap};if(!p.visible)facing=p.dir===1?'r':'l';}
  const to=n.to?{...n.to}:{...p};
  const dx=to.x-p.x;const actualDir=Math.abs(dx)>.001?(dx>0?1:-1):p.dir;
  const desired=n.kind==='walk'||n.kind==='push'?(actualDir===1?'r':'l'):cf75ActionKinds.has(n.kind)?'w':facing;
  if(desired!==facing&&p.visible&&n.kind!=='transit'){const turn='turn-'+facing+desired;if(a76.has(turn)){route.unshift(n);segment={kind:turn,from:{...p},to:{...p},desired,duration:Math.min(800,Math.max(340,r76Motion.types[turn]*30)),age:0};return;}facing=desired;}
  if(n.kind==='walk'||n.kind==='push')to.dir=actualDir;
  segment={...n,from:{...p},to,age:0};
 }
 function frameFor(kind,age){
  if(kind==='walk')return [3,4,5,4][Math.floor(age/150)%4];
  if(kind==='push')return [6,7,8,7][Math.floor(age/155)%4];
  if(kind==='kneel')return [6,7,8,7][Math.floor(age/530)%4];
  if(kind==='tool')return isCredits?[2,1,2,2][Math.floor(age/800)%4]:[2,1,2,2][Math.floor(age/850)%4];
  if(kind==='work')return [1,2,1,0][Math.floor(age/900)%4];
  return 0;
 }
 function tick(ts){
  raf=0;if(dead||!active||!ready)return;
  const target=buildTarget();syncPartial(target);
  if(target!==build){if(target===null)beginRoutine();else construct(target);}
  const dt=previous?Math.min(80,Math.max(0,ts-previous)):0;previous=ts;
  if(doc.hidden||speaking){
   paint(lastPose<0?0:lastPose,'idle');raf=win.requestAnimationFrame(tick);return;
  }
  if(reduced.matches){
   const x=target===null?main.x:Math.min(isCredits?.93:.923,cf68Placements[room][target][0]+.095);
   p=px(x,isCredits?.758:.676,isCredits?.148:.140);
   wasReduced=true;paint(target===null?1:isCredits?2:6,target===null?'work':'tool');
   raf=win.requestAnimationFrame(tick);return;
  }
  if(wasReduced){wasReduced=false;if(target===null)beginRoutine();else construct(target);}
  if(!segment)startNext();
  if(segment){
   segment.age+=dt;workAge+=dt;
   const before={...p};
   const t=Math.min(1,segment.age/segment.duration),f=ease(t),a=segment.from,b=segment.to;
   p={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,h:a.h+(b.h-a.h)*f,zone:t<.55?a.zone:b.zone,
      dir:b.dir,visible:segment.kind==='transit'?false:b.visible};
   const kind=segment.kind;
   // Work and tool animation remains attached to one contact position.
   if(kind.startsWith('turn-')){lastGait='';paint(0,kind,t);}
   else if(kind==='walk'||kind==='push'){
    if(lastGait!==kind||lastGaitDir!==p.dir){gaitAge=0;gaitDistance=0;}
    gaitAge+=dt;lastGait=kind;lastGaitDir=p.dir;
    // The cadence is driven by actual distance, not just a timer:
    // native root-motion pixels measured from the recorded cycle = two planted strides.
    const rect=pane.getBoundingClientRect();
    const length=Math.hypot((p.x-before.x)*rect.width,(p.y-before.y)*rect.height);
    gaitDistance+=length*384/Math.max(1,p.h*rect.height);
    paint(frameFor(kind,gaitAge),kind,gaitDistance/r74Stride);
   }else{lastGait='';
    paint(frameFor(kind,segment.age),kind,cf75PoseTime(kind,segment.age,segment.duration));}
   if(t>=1){p={...b};if(segment.desired){facing=segment.desired;p.dir=facing==='r'?1:-1;}segment=null;}
  }
  raf=win.requestAnimationFrame(tick);
 }
 function setSpeech(on){
  speaking=on;bubble.hidden=!active||!on;
  button.setAttribute('aria-expanded',String(on));
  if(on){displayPose(0,p.dir);previous=0;}
  else previous=0;
 }
 button.addEventListener('click',()=>{if(!active||!p.visible)return;if(speaking)markSeen(id);setSpeech(!speaking);});
 done.addEventListener('click',()=>{markSeen(id);setSpeech(false);button.focus({preventScroll:true});});
 function update(on){
  if(dead||active===on)return;
  active=on;previous=0;
  if(!active){win.cancelAnimationFrame(raf);raf=0;actor.hidden=true;if(cartLayer)cartLayer.hidden=true;bubble.hidden=true;return;}
  if(speaking)bubble.hidden=false;
  if(ready){if(!started){started=true;setupEntry();}paint(lastPose<0?0:lastPose,'idle');raf=win.requestAnimationFrame(tick);}
 }
 Promise.all(images.map(im=>im.decode())).then(()=>{
  if(dead)return;ready=true;
  if(active){started=true;setupEntry();paint(0,'idle');raf=win.requestAnimationFrame(tick);}
 }).catch(()=>{
  // Preserve the resident and native controls if an image fails to decode.
  if(dead)return;ready=true;started=true;p={...main};beginRoutine();paint(0,'idle');if(active)raf=win.requestAnimationFrame(tick);
 });
 return {update,dispose(){dead=true;win.cancelAnimationFrame(raf);bubble.remove();detail.dispose();actor.remove();cartLayer?.remove();partial.remove();for(const n of pane.querySelectorAll('.cf68-rail'))n.remove();delete pane.dataset.cf68;}};
}
function syncCentraleResidents(){
 const dialog=document.querySelector('.fc-room[open]');
 if(dialog!==centralDialog){for(const person of centralActors.values())person.dispose();centralActors.clear();centralDialog=dialog;}
 if(!dialog)return;
 for(const conf of centralPeople){
  const [id,room]=conf,pane=dialog.querySelector('.fc-pane[data-room="'+room+'"]');
  if(!pane)continue;
  if(!centralActors.has(id))centralActors.set(id,makeCentraleResident(dialog,pane,conf));
  centralActors.get(id).update(pane.getAttribute('aria-hidden')==='false');
 }
}



function sync(){
 syncCentraleResidents();
 for(const conf of rooms){
  const [id,selector]=conf,dialog=document.querySelector(selector);
  const old=active.get(id);
  if(old?.dialog!==dialog&&old){old.dispose?.();active.delete(id);}
  if(!dialog||active.has(id))continue;
  const frame=dialog.querySelector(':scope > '+frameSelector);
  if(frame){
   let dispose=null;
   const loaded=()=>{
    try{
     const doc=frame.contentDocument;
     if(!doc||!doc.body||frame.contentWindow.location.origin!==location.origin||doc.URL==='about:blank')return;
     dispose?.();dispose=setUp(doc.body,doc,conf);
    }catch{}
   };
   frame.addEventListener('load',loaded);loaded();
   active.set(id,{dialog,dispose:()=>{frame.removeEventListener('load',loaded);dispose?.();}});
  }else{
   const dispose=setUp(dialog,document,conf);
   if(dispose)active.set(id,{dialog,dispose});
  }
 }
}
let raf=0;
function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync();});}
const observer=new MutationObserver(schedule);
observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','data-fase','aria-hidden']});
window.VolteraResidents=Object.freeze({
 reset(){for(const [id] of [...rooms,...centralPeople])try{localStorage.removeItem(statusKey+id);}catch{}}
});
link(document);sync();
})();
