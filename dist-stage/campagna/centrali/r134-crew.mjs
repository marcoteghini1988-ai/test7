/* R134 + r147-luce-aisle: stage-only regional plant technicians. Same whole-body R79/R80
   native motion captures as Voltèra; localized original appearance, no
   skeletal cutouts or frame stretching. Economy remains native. */
const base=new URL('./r134-crew/',import.meta.url);
const luceHDBase=new URL('../r161-central-special16/luce/',base);
const luceHD=await (new URL(location.href).searchParams.get('c')==='luce'?Promise.all(['mira','ennio'].map(rig=>fetch(new URL('motion-'+rig+'.json',luceHDBase)).then(r=>{if(!r.ok)throw Error('Registro Luce HD');return r.json()}))).then(([mira,ennio])=>({mira,ennio})).catch(()=>null):Promise.resolve(null));
const acquaBase=new URL('../r161-central-special16/acqua/',base);
const acquaHD=await (/(?:[?&](?:c|city|slug)=acqua(?:&|$))|acqua/i.test(location.search+location.pathname)?Promise.all(['mira','ennio'].map(rig=>fetch(new URL('motion-'+rig+'.json',acquaBase)).then(r=>{if(!r.ok)throw Error('Registro Acqua HD');return r.json()}))).then(([mira,ennio])=>({mira,ennio})).catch(()=>null):Promise.resolve(null));
const meta=await fetch(new URL('motion.json',base)).then(r=>{if(!r.ok)throw Error('Registro movimenti della centrale');return r.json()});
// R151: Mira complete, fixed-scale native rotational rig only.
const r151Motion={"tips":{"work":[[74.434,107.018],[74.433,107.018],[74.429,107.015],[74.422,107.006],[74.408,106.988],[74.364,106.953],[74.264,106.898],[74.033,106.801],[73.587,106.631],[72.847,106.287],[71.776,105.606],[70.325,104.396],[68.458,102.535],[66.107,99.809],[63.467,95.996],[60.988,91.137],[59.104,85.605],[57.989,80.017],[57.366,74.949],[57.063,70.496],[57.233,66.413],[57.668,63.211],[58.24,60.676],[58.907,58.826],[59.529,57.705],[59.971,57.139],[60.231,57.114],[60.48,57.207],[60.635,57.428],[60.781,57.725],[60.839,58.168],[60.891,57.78],[60.877,58.305],[60.818,58.791],[60.925,59.185],[61.097,59.433],[61.326,59.657],[61.445,59.985],[61.231,60.331],[60.745,60.692],[59.921,60.942],[59.171,60.997],[58.46,61.043],[57.927,61.156],[57.539,61.251],[57.203,61.386],[57.127,61.532],[57.114,61.661],[57.049,61.947],[56.911,62.184],[56.817,62.325],[56.752,62.429],[56.741,62.507],[56.802,62.646],[56.784,62.892],[56.63,63.009],[56.017,63.029],[54.882,62.999],[53.343,63.013],[51.527,62.826],[49.635,62.661],[47.949,62.504],[46.576,62.369],[45.715,62.259],[45.219,62.244],[44.874,62.242],[44.549,62.247],[44.363,62.182],[44.224,62.102],[44.069,61.929],[43.889,61.81],[43.648,61.769],[43.418,61.713],[43.152,61.709],[42.916,61.736],[42.747,61.717],[42.561,61.646],[42.361,61.642],[42.193,61.675],[42.062,61.621],[42.09,61.601],[42.222,61.528],[42.369,61.55],[42.504,61.578],[42.672,61.646],[42.832,61.709],[42.978,61.751],[43.0,61.791],[42.927,61.858],[42.754,61.961],[42.464,61.983],[42.237,62.0],[42.063,61.987],[41.929,61.987],[41.875,62.064],[42.04,62.06],[42.297,62.019],[42.498,61.992],[42.58,62.004],[42.607,61.966],[42.518,61.969],[42.482,61.919],[42.344,61.996],[42.228,62.189],[42.037,62.455],[41.837,62.849],[41.786,63.238],[41.796,63.629],[41.829,63.914],[41.868,64.05],[41.9,64.133],[41.932,64.166],[41.966,64.179],[41.927,64.368],[41.891,64.572],[41.857,64.759],[41.93,64.924],[42.006,65.429],[42.143,66.45],[42.296,67.808],[42.524,69.649],[42.858,71.884],[43.419,74.432],[44.13,77.259],[45.059,80.248],[46.216,83.23],[47.615,86.129],[49.25,88.902],[51.105,91.493],[53.184,93.942],[55.307,96.308],[57.583,98.464],[59.877,100.33],[62.222,101.908],[64.583,104.029],[66.885,105.019],[68.992,105.764],[70.835,106.294],[72.354,106.647],[73.492,106.864],[74.195,106.981],[74.434,107.018]],"tool":[[74.434,107.018],[74.208,106.967],[73.551,106.812],[72.496,106.555],[71.073,106.172],[69.327,105.619],[67.34,104.833],[65.187,103.764],[62.918,101.549],[60.597,99.832],[58.281,97.779],[56.004,95.376],[53.849,92.701],[51.926,89.716],[50.266,86.571],[49.003,83.388],[52.806,89.974],[51.326,87.24],[50.19,84.591],[49.197,82.067],[48.6,79.723],[47.996,77.509],[47.411,75.557],[46.987,73.904],[46.659,72.603],[46.503,71.774],[46.464,71.376],[46.482,71.278],[46.659,71.326],[46.827,70.973],[46.856,70.319],[46.542,69.399],[45.914,68.402],[45.139,67.459],[44.207,66.592],[43.02,65.793],[41.902,65.125],[41.08,64.246],[40.716,62.672],[40.676,61.682],[41.088,61.718],[41.651,62.214],[42.488,62.991],[43.314,63.722],[43.993,64.518],[44.642,65.008],[45.126,65.315],[45.534,65.588],[45.898,65.766],[46.263,65.975],[46.585,66.142],[46.87,66.313],[47.259,66.54],[47.629,66.668],[48.048,66.833],[48.494,66.992],[48.957,67.092],[49.423,67.226],[49.704,67.335],[49.959,67.476],[50.159,67.653],[50.177,67.873],[50.048,68.205],[50.105,68.489],[50.222,68.75],[50.35,68.981],[50.418,69.297],[50.442,69.674],[50.602,69.906],[50.758,69.979],[51.082,69.955],[51.684,69.779],[52.414,69.589],[53.123,69.333],[53.713,69.129],[53.959,69.142],[53.97,69.279],[53.947,69.443],[53.798,69.573],[53.533,69.574],[53.216,69.609],[52.936,68.716],[52.397,68.41],[51.932,68.833],[51.661,68.539],[51.353,68.49],[51.046,68.513],[50.794,68.433],[50.658,68.185],[50.48,67.846],[50.282,67.544],[50.025,67.254],[49.808,67.086],[49.615,67.077],[49.395,67.221],[49.05,67.513],[48.709,67.849],[48.411,68.21],[48.302,68.382],[48.446,68.306],[48.784,67.981],[49.146,67.465],[49.501,66.903],[49.964,66.475],[50.45,65.957],[50.554,65.676],[50.577,65.511],[50.411,65.45],[50.255,64.831],[50.073,65.324],[49.859,65.834],[49.645,66.398],[49.428,67.066],[49.108,67.737],[48.859,68.333],[48.808,68.881],[48.647,69.263],[48.51,70.298],[48.479,70.534],[48.617,70.649],[48.737,70.74],[48.942,70.964],[49.217,71.631],[49.581,72.708],[50.089,74.125],[50.615,75.86],[51.208,77.834],[51.871,80.077],[52.558,82.653],[53.517,85.371],[54.798,88.021],[56.357,90.54],[51.219,86.371],[52.461,89.218],[53.935,91.923],[55.619,94.447],[57.49,96.751],[59.488,98.797],[61.568,100.558],[63.681,102.879],[65.772,104.086],[67.763,105.039],[69.596,105.76],[71.211,106.283],[72.552,106.638],[73.569,106.862],[74.211,106.981],[74.434,107.018]]},"contacts":{"work":{"first":65,"last":114,"track":[[44.874,62.242],[44.549,62.247],[44.363,62.182],[44.224,62.102],[44.069,61.929],[43.889,61.81],[43.648,61.769],[43.418,61.713],[43.152,61.709],[42.916,61.736],[42.747,61.717],[42.561,61.646],[42.361,61.642],[42.193,61.675],[42.062,61.621],[42.09,61.601],[42.222,61.528],[42.369,61.55],[42.504,61.578],[42.672,61.646],[42.832,61.709],[42.978,61.751],[43.0,61.791],[42.927,61.858],[42.754,61.961],[42.464,61.983],[42.237,62.0],[42.063,61.987],[41.929,61.987],[41.875,62.064],[42.04,62.06],[42.297,62.019],[42.498,61.992],[42.58,62.004],[42.607,61.966],[42.518,61.969],[42.482,61.919],[42.344,61.996],[42.228,62.189],[42.037,62.455],[41.837,62.849],[41.786,63.238],[41.796,63.629],[41.829,63.914],[41.868,64.05],[41.9,64.133],[41.932,64.166],[41.966,64.179],[41.927,64.368],[41.891,64.572]]},"tool":{"first":58,"last":107,"bolts":[[49.704,67.335],[49.959,67.476],[50.159,67.653],[50.177,67.873],[50.048,68.205],[50.105,68.489],[50.222,68.75],[50.35,68.981],[50.418,69.297],[50.442,69.674],[50.602,69.906],[50.758,69.979],[51.082,69.955],[51.684,69.779],[52.414,69.589],[53.123,69.333],[53.713,69.129],[53.959,69.142],[53.97,69.279],[53.947,69.443],[53.798,69.573],[53.533,69.574],[53.216,69.609],[52.936,68.716],[52.397,68.41],[51.932,68.833],[51.661,68.539],[51.353,68.49],[51.046,68.513],[50.794,68.433],[50.658,68.185],[50.48,67.846],[50.282,67.544],[50.025,67.254],[49.808,67.086],[49.615,67.077],[49.395,67.221],[49.05,67.513],[48.709,67.849],[48.411,68.21],[48.302,68.382],[48.446,68.306],[48.784,67.981],[49.146,67.465],[49.501,66.903],[49.964,66.475],[50.45,65.957],[50.554,65.676],[50.577,65.511],[50.411,65.45]]}}};
// R158_NATIVE_CENTRAL_REGISTRY: lazy per-city native pose assets. Never
// touches the separately approved water or optical paths. Both role ledgers
// decode before creating a regional actor, eliminating old/new image flashes.
const r158Base=new URL('../r161-central-detail/',base);
let r158Registry;
const r158Loads=new Map();
async function loadR158Crew(slug){
 if(!['ombra','metallo','ghiaccio','vento','fuoco','terra','gravita'].includes(slug))return null;
 r158Registry??=fetch(new URL('manifest.json',r158Base)).then(r=>r.ok?r.json():null).catch(()=>null);
 const registry=await r158Registry;if(!registry?.cities?.includes(slug))return null;
 if(!r158Loads.has(slug)){
  const cityRoot=new URL(slug+'/',r158Base);
  r158Loads.set(slug,Promise.all(['crediti','energia'].map(async side=>{
   const m=await fetch(new URL('motion-'+side+'.json',cityRoot)).then(r=>{if(!r.ok)throw Error('Registro tecnico '+slug);return r.json()});
   if(m.qa?.wholeCels!==682||m.tips?.work?.length!==142||m.tips?.tool?.length!==148)throw Error('Registro nativo non valido');
   return [side,m];
  })).then(parts=>Object.fromEntries(parts)).catch(error=>{console.warn('Registro tecnico HD regionale',slug,error);r158Loads.delete(slug);return null;}));
 }
 return r158Loads.get(slug);
}
const RIG={
 acqua:['mira','ennio'],luce:['ennio','mira'],ombra:['mira','ennio'],metallo:['ennio','mira'],ghiaccio:['ennio','mira'],vento:['mira','ennio'],fuoco:['ennio','mira'],terra:['mira','ennio'],gravita:['ennio','mira']
};
// Hand/feet sites measured against the actual painted room registration.
// x coordinates identify existing valves, lower frames and control housings.
// For raised work platforms, the exact painted rail strips remain foreground.
const P={
 acqua:{
  crediti:{x:[.322,.478,.638,.791],floor:.556,scale:.107,wide:{x:[.322,.478,.638,.791],floor:.703,scale:.158},role:'valvole e tubi di ciascun deposito'},
  energia:{x:[.37,.48,.60,.71],floor:.423,scale:.102,machine:.52,entry:.80,rail:[[.28,.80,.421,.430]],wide:{x:[.37,.48,.60,.71],floor:.516,scale:.145,machine:.52,entry:.82,rail:[[.28,.85,.516,.526]]},role:'turbina sulla passerella posteriore'}},
 ombra:{
  // R160: the brass lower ring and the copper collars are actual reachable
  // fittings, not the floor-level decorative vents. In both formats the
  // foot line is just in front of the painted plinth (393: at 562/579,
  // Fold: at 632/654); the existing native scale is retained.
  crediti:{x:[.215,.421,.625,.827],floor:.660,control:.570,role:'giunti in ottone dell’anello inferiore'},
  energia:{x:[.218,.396,.576,.754],floor:.680,control:.583,role:'collari in rame delle camere di energia'}},
 metallo:{
  crediti:{x:[.205,.414,.622,.828],floor:.664,control:.594,rail:[[.055,.893,.627,.633],[.055,.893,.646,.651],[.055,.893,.658,.664]],role:'comandi della colata'},
  energia:{x:[.205,.410,.609,.812],floor:.792,control:.700,role:'recupero termico e flange'}},
 ghiaccio:{
  crediti:{x:[.193,.403,.608,.818],floor:.733,control:.635,role:'ventole e condensatori'},
  energia:{x:[.192,.400,.609,.816],floor:.672,control:.601,rail:[[.065,.925,.629,.635],[.065,.925,.647,.652],[.065,.925,.664,.670]],role:'scambiatori sul camminamento'}},
 vento:{
  // The actual lower deposit frame is at y=.599 and its footing at y=.669.
  // Stand just in front of the rack, keeping the native body scale (.087 hand/foot delta).
  crediti:{x:[.189,.401,.611,.82],floor:.686,control:.599,role:'regolatori della pressione'},
  energia:{x:[.188,.405,.620,.828],floor:.621,control:.546,rail:[[.065,.925,.578,.584],[.065,.925,.596,.602],[.065,.925,.613,.621]],role:'telai esterni delle turbine'}},
 fuoco:{
  // R172: physical new refractory brick furnace controls and flat lava hall.
  crediti:{x:[.201,.406,.608,.808],floor:.735,control:.643,role:'volanti dei quattro crogioli in basalto'},
  energia:{x:[.190,.403,.615,.825],floor:.677,control:.608,rail:[],foreground:'fuoco-r172-energia-foreground.webp',role:'flange dei regolatori termici sulla passerella'}},
 terra:{
  // R172: mineral chambers carved into rock; touch actual upper valve flange,
  // stand on the real deck; separate true brass rail alpha (not room strips).
  crediti:{x:[.190,.403,.610,.821],floor:.688,control:.615,rail:[],foreground:'terra-r172-crediti-foreground.webp',role:'flange delle valvole dei depositi minerali'},
  energia:{x:[.164,.387,.612,.834],floor:.731,control:.637,role:'condotti geotermici verticali sotto i cristalli'}},
 gravita:{
  crediti:{x:[.211,.405,.605,.800],floor:.662,control:.589,rail:[],foreground:'gravita-real-brass-rail',role:'regolatori dei contrappesi'},
  energia:{x:[.162,.385,.611,.836],floor:.700,control:.628,rail:[[.065,.93,.645,.652],[.065,.93,.666,.672],[.065,.93,.692,.699]],role:'camere di massa sospesa'}},
 luce:{
  crediti:{role:'cartucce ottiche e collettori'},
  energia:{role:'incastri dei prismi e circuito luminoso'}}
};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a+(b-a)*t;
// R147: prime both whole-body entrance poses while the exterior is on screen.
// The Luce panels stay painted even when outside the viewport during a swipe.
const luceWarmPages=new Map();
function makePage(url){
 const img=new Image(),entry={img,ready:false,failed:false,used:performance.now()};
 img.src=url.href;
 entry.done=img.decode().then(()=>{entry.ready=true;return true},error=>{entry.failed=true;entry.reason=String(error);return false});
 return entry;
}
// The 16-frame HD special sheets are decoded serially to prevent stalled
// simultaneous HTMLImageElement.decode() tasks on a wide mobile viewport.
// Each result is half the original decoded page size; source RGBA remains
// identical to the true 480×576 native renderer.
let safeDecodeQueue=Promise.resolve();
function makeSafePage(url){
 const entry={img:null,ready:false,failed:false,used:performance.now(),queued:performance.now()};
 const work=async()=>{
  entry.started=performance.now();let timer,expired=false,bitmap=null;
  try{
   const controller=new AbortController();
   const job=(async()=>{
    const r=await fetch(url.href,{signal:controller.signal,cache:'force-cache'});if(!r.ok)throw Error('HTTP '+r.status);
    const data=await r.blob();const im=await createImageBitmap(data);
    if(expired){im.close();throw Error('late decoded page');}return im;
   })();
   bitmap=await Promise.race([job,new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;controller.abort();reject(Error('decode timeout'))},12000)})]);
   entry.img=bitmap;entry.ready=true;return true;
  }catch(e){entry.failed=true;entry.reason=String(e);return false;}
  finally{clearTimeout(timer);entry.completed=performance.now();}
 };
 entry.done=safeDecodeQueue.then(work,work);safeDecodeQueue=entry.done.catch(()=>false);return entry;
}
export async function prepareLuceCrews(){
 const art=new URL('../r143-luce/art/',base);
 const entries=['crediti','energia'].map(id=>{
  const key='luce-'+id+'-0';let e=luceWarmPages.get(key);
  if(!e||e.failed){e=(luceHD?.[id==='energia'?'mira':'ennio']?.atlas?.pageFrames===16?makeSafePage:makePage)(new URL(key+'.webp',luceHD?.[id==='energia'?'mira':'ennio']?new URL('art/',luceHDBase):id==='energia'?new URL('../r151-mira/art/',base):art));luceWarmPages.set(key,e);}
  return e;
 });
 return (await Promise.all(entries.map(e=>e.done))).every(Boolean);
}
const style=document.querySelector('[data-r134-central-style]')||document.createElement('style');
style.dataset.r134CentralStyle='1';
style.textContent=`
.cdt-pane:has(.r134-crew-layer[data-r134-ready=true]) .r7-deposito-operator,.cdt-pane:has(.r134-crew-layer[data-r134-ready=true]) .r7-foundry-npc{display:none!important}\n.r134-crew-layer{position:absolute;inset:0;pointer-events:none;z-index:5;isolation:isolate;overflow:hidden}
.r134-central-worker{position:absolute;left:var(--worker-x);top:var(--worker-y);height:var(--worker-h);width:auto;aspect-ratio:192/230;transform:translate(-50%,-100%);pointer-events:none}
.r134-central-worker canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}
.r134-central-shadow{position:absolute;left:var(--worker-x);top:var(--worker-y);height:calc(var(--worker-h)*.065);width:calc(var(--worker-h)*.47);transform:translate(-50%,-52%);background:radial-gradient(ellipse,#151310a0 0%,#17130e55 45%,transparent 73%);filter:blur(.5px)}
.r134-crew-layer[data-city=ombra] canvas{filter:brightness(.80) saturate(.88) drop-shadow(0 1px 1px #08080b90)}
.r134-crew-layer[data-city=gravita] canvas{filter:brightness(.88) saturate(.93) drop-shadow(0 1px 1px #100a1390)}
.r134-crew-layer[data-city=acqua] canvas{filter:brightness(.94) saturate(.94) drop-shadow(0 1px 1px #07131780)}
.r134-crew-layer[data-city=fuoco] canvas{filter:sepia(.14) brightness(.93) drop-shadow(0 1px 1px #21130b85)}
.r134-crew-layer[data-city=terra] canvas{filter:sepia(.09) brightness(.95) drop-shadow(0 1px 1px #23190c88)}
.r134-crew-layer[data-city=luce] canvas{filter:sepia(.08) brightness(1.02) drop-shadow(0 1px 1px #24170b85)}
.r134-crew-layer[data-city=ghiaccio] canvas{filter:brightness(.99) saturate(.93) drop-shadow(0 1px 1px #10212d88)}
.cdt-pane[data-view=crediti]:has(.r134-crew-layer[data-city=ghiaccio][data-r161-detail]) :is(.r7-deposito-operator,.r7-foundry-npc){display:none!important}
.r134-rail-strip{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:2}
.r134-central-worker,.r134-central-shadow{z-index:1}
.luce-plant .luce-operatore{display:none!important}
/* The animated canvas has its native 192:230 ratio at every frame. No
   scale/transform interpolation (or inherited transition) alters anatomy. */
.luce-plant .r134-central-worker,.luce-plant .r134-central-worker canvas,.r134-crew-layer[data-r157-rig] .r134-central-worker,.r134-crew-layer[data-r157-rig] canvas{transition:none!important;animation:none!important}
.luce-plant .r134-central-worker canvas{object-fit:contain;transform:none!important}
.r134-crew-layer[data-r158-rig] .r134-central-worker,.r134-crew-layer[data-r158-rig] canvas{transition:none!important;animation:none!important}
.r134-crew-layer[data-r158-rig] canvas{object-fit:contain;transform:none!important}
.luce-plant .r134-crew-layer:not([data-r134-ready=true]) .r134-central-shadow{visibility:hidden}
`;
if(!style.isConnected)document.head.append(style);
function profile(slug,id,pane){
 let p=P[slug]?.[id];if(!p)return null;
 if(slug==='acqua'&&!acquaHD)p=id==='crediti'?{x:[.322,.478,.638,.791],floor:.646,control:.548,wide:{floor:.741,control:.645},role:'valvole delle vasche'}:{x:[.153,.392,.627,.861],floor:.731,control:.638,wide:{x:[.148,.395,.637,.863],floor:.827,control:.751},role:'chiuse e telaio dei canali'};
 if(slug==='acqua'&&pane.clientWidth/pane.clientHeight>0.75&&p.wide)return {...p,...p.wide};
 return p;
}
function createCrew(dialog,pane,slug,id,pageCache,disposeList,regionalMotion=null){
 const rig=RIG[slug]?.[id==='crediti'?0:1],mira2=slug==='luce'&&id==='energia',waterHD=slug==='acqua'&&!!acquaHD?.[rig],luceNativeHD=slug==='luce'&&!!luceHD?.[rig],ennioHD=luceNativeHD&&id==='crediti',regionalHD=!!regionalMotion,nativeWhole=mira2||waterHD||luceNativeHD||regionalHD,motion=regionalHD?{...meta.rigs[rig],clips:meta.rigs.mira.clips,...regionalMotion}:luceNativeHD?{...meta.rigs[rig],...luceHD[rig]}:waterHD?{...meta.rigs[rig],clips:meta.rigs.mira.clips,...acquaHD[rig]}:mira2?{...meta.rigs[rig],...r151Motion}:meta.rigs[rig];
 const detailAtlas=motion?.atlas?.tile?.[0]===480&&motion.atlas.tile[1]===576&&motion.atlas.rows===4&&((motion.atlas.columns===8&&motion.atlas.pageFrames===32)||(motion.atlas.columns===4&&motion.atlas.pageFrames===16))?motion.atlas:null;
 const iceRoute=slug==='ghiaccio'&&id==='crediti'&&!!detailAtlas;
 const specialDetail=detailAtlas?.pageFrames===16&&(waterHD||luceNativeHD);
 // Native additional 128 stair cels occupy pages 22–25; original 682
 // role cels and contact metadata remain intact. No other chamber changes.
 if(iceRoute){motion.clips={...motion.clips,...Object.fromEntries(['left-up','up-right','right-down','down-left'].map((key,i)=>['ice-'+key,{offset:704+i*16,count:16,duration:.72}])), 'ice-stairs-up':{offset:768,count:32,duration:1.55},'ice-stairs-down':{offset:800,count:32,duration:1.55}};}
 const atlas=detailAtlas||(waterHD||luceNativeHD||regionalHD?{tile:[320,384],columns:8,rows:8,pageFrames:64}:{tile:[192,230],columns:meta.columns,rows:meta.rows,pageFrames:meta.pageFrames}),[tw,th]=atlas.tile;
 if(!motion)return null;
 const register=pane.querySelector('.cdt-shadow-register,.cdt-foundry-register,.cdt-element-register,.cdt-hyd-picture,.luce-superficie')||pane;
 const roomImg=pane.querySelector('.cdt-paint,.luce-paint');
 const layer=document.createElement('div');layer.className='r134-crew-layer';layer.dataset.city=slug;layer.dataset.station=id;layer.dataset.rig=rig;if(detailAtlas)layer.dataset.r161Detail='native-480x576';layer.setAttribute('aria-hidden','true');
 const shadow=document.createElement('span');shadow.className='r134-central-shadow';
 const worker=document.createElement('div');worker.className='r134-central-worker';
 const canvas=document.createElement('canvas');canvas.width=tw;canvas.height=th;worker.style.aspectRatio=tw+'/'+th;canvas.setAttribute('aria-hidden','true');worker.append(canvas);layer.append(shadow,worker);register.append(layer);
 const ctx=canvas.getContext('2d',{alpha:true});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 // Render the HD source into an absolutely stable backing sized for the actual
 // on-screen DPR. 480x576 source art is preserved; 65px scene actor no longer
 // redraws a 276k-pixel offscreen tile per frame.
 let backingH=detailAtlas?0:th;
 function fitBacking(loc){
  if(!detailAtlas)return false;
  const cssH=loc.h*register.clientHeight;
  const target=Math.min(th,Math.max(96,Math.ceil(cssH*Math.min(3,devicePixelRatio||1)*1.18/12)*12));
  if(target===backingH)return false;
  backingH=target;canvas.height=target;canvas.width=Math.round(target*tw/th);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  layer.dataset.r161Backing=canvas.width+'x'+canvas.height;return true;
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const local=slug+'-'+id;
 // R143 Luce-only whole-body native material frames, no transferred neutral limb textures.
 const artBase=regionalHD?new URL(slug+'/',r158Base):luceNativeHD?luceHDBase:waterHD?acquaBase:mira2?new URL('../r151-mira/',base):slug==='luce'?new URL('../r143-luce/',base):base;if(slug==='luce')layer.dataset.r143Art='native-whole-pose';if(mira2)layer.dataset.r151Rig='native-whole-rotational-3d';if(luceNativeHD)layer.dataset.r158LuceRig='native-whole-rotational-3d-hd';if(waterHD)layer.dataset.r157Rig='native-whole-rotational-3d-hd';if(regionalHD)layer.dataset.r158Rig='native-whole-rotational-3d-hd';
 let dead=false,raf=0,previous=0,frameDebt=0,route=[],segment=null,mode='deposito',build=null,activeLevel=-1,p=null,facing=3,gaitDistance=0,pendingPhase=0,fromTurn=false,lastClip='',lastFrame=-1,lastActive=false,railKey='',geometryKey='',pendingBuild=null,entryPending=slug==='luce'||waterHD,iceTransitPending=false;
 const retryAt=new Map();let exactPage='';
 function page(n,required=false){
  const key=local+'-'+n;if(required&&specialDetail)exactPage=key;let e=pageCache.get(key);
  if(specialDetail&&e?.failed){
   // A decode cancelled by pre-warming (or one transient delivery fault)
   // must not freeze the actor permanently. Retain the last painted cel
   // while this exact native page is retried.
   const last=retryAt.get(key)||0;
   if(performance.now()-last>350){
    retryAt.set(key,performance.now());pageCache.delete(key);e=null;
   }
  }
  if(!e){
   e=slug==='luce'&&n===0?luceWarmPages.get(key):null;
   if(!e||e.failed)e=(specialDetail?makeSafePage:makePage)(new URL('art/'+key+'.webp',artBase));
   pageCache.set(key,e);
   e.done.then(ok=>{if(!ok)layer.dataset.r134AssetError=key;else if(layer.dataset.r134AssetError===key){delete layer.dataset.r134AssetError;delete layer.dataset.r161PageError;}if(!ok&&specialDetail)layer.dataset.r161PageError=e.reason||'decode';});
  }
  e.used=performance.now();
  // Dual rooms prepaint their entrance while off-screen. Pin the actually
  // painted page of each room; never clear an Image.src that is still in
  // use by an active draw or pending decoder. Ready pages become GC-eligible
  // on eviction, with a fixed resident cache budget.
  while(pageCache.size>(specialDetail?6:4)){
   const pinned=specialDetail?new Set([...dialog.querySelectorAll('.r134-crew-layer[data-r161-page]')].map(x=>x.dataset.r161Page)):null;
   const old=[...pageCache.entries()].filter(([k,v])=>k!==key&&k!==exactPage&&(!pinned||!pinned.has(k))&&(v.ready||v.failed)).sort((a,b)=>a[1].used-b[1].used)[0];
   if(!old)break;pageCache.delete(old[0]);if(specialDetail&&!luceWarmPages.has(old[0]))old[1].img?.close?.();else if(detailAtlas&&!specialDetail&&!luceWarmPages.has(old[0]))old[1].img.src='';
  }
  if(specialDetail)layer.dataset.r161Pager=JSON.stringify([...pageCache].map(([k,v])=>[k,v.ready?'ready':v.failed?'failed':v.started?'decoding':'queued',Math.round(performance.now()-(v.started||v.queued||v.used))]));
  return e;
 }
 function frameRef(name,i,required=false){
  const clip=motion.clips[name];if(!clip)return null;
  const n=clip.offset+clamp(Math.floor(i),0,clip.count-1),pageId=Math.floor(n/atlas.pageFrames),localIndex=n%atlas.pageFrames;
  return {pageId,localIndex,entry:page(pageId,required),clip};
 }
 function prewarm(name,i=0){const r=frameRef(name,i);if(r&&r.localIndex>atlas.pageFrames-12&&motion.clips[name].offset+motion.clips[name].count>(r.pageId+1)*atlas.pageFrames)page(r.pageId+1);}
 function handTip(kind){
  const pts=kind==='tool'?motion.contacts.tool.bolts:motion.contacts.work.track;
  return [pts.reduce((a,x)=>a+x[0],0)/pts.length,pts.reduce((a,x)=>a+x[1],0)/pts.length];
 }
 function dimensions(){
  const r=register.getBoundingClientRect(),v=pane.getBoundingClientRect();
  return {r,v,width:r.width,height:r.height};
 }
 function geo(slot,kind='work'){
  const dim=dimensions(),pr=profile(slug,id,pane);if(!pr||!dim.width||!dim.height)return null;
  const {r,v,width:W,height:H}=dim,tip=handTip(kind),workTip=handTip('work');
  let foot,control,x,h;
  if(slug==='luce'){
   const slots=[...pane.querySelectorAll('.luce-vano')],q=slots[slot]?.getBoundingClientRect();
   if(!q||!q.width)return null;
   // The genuine module footing is used. On Fold the portrait surface is
   // taller than the viewport, so approach its reachable upper side while
   // preserving a visible dry floor and the actual console.
   const console=dialog.querySelector('.cgc-meter')?.getBoundingClientRect();
   const limit=console?.height?(console.top-r.top-6)/H:(v.bottom-r.top-18)/H;
   // On the wider Fold the native portrait is taller than the viewport.
   // Keep the entire physical rack on the dry foreground in front of the
   // collector, rather than allowing the HUD to cover the four modules.
   const rack=pane.querySelector('.luce-moduli'),original=matchMedia('(max-aspect-ratio:1/1)').matches?.64:.61;
   if(rack){const top=Math.min(original,Math.max(.43,limit-.036));rack.style.top=top*100+'%';}
   const actual=slots[slot]?.getBoundingClientRect()||q;
   h=clamp(H*.128,92,150)/H;
   foot=clamp((actual.bottom-r.top)/H+.012,.43,Math.min(.665,Math.max(.43,limit)));
   control=foot-h*(1-workTip[1]/192);
   const upper=(actual.top-r.top)/H,lower=(actual.bottom-r.top)/H;
   if(control<upper+.04){control=upper+.04;foot=Math.min(limit,control+h*(1-workTip[1]/192));}
   if(control>lower-.02)control=lower-.02;
   x=(actual.left+actual.width*.48-r.left)/W;
  }else if(waterHD){
   foot=pr.floor;h=pr.scale;x=id==='energia'&&kind!=='tool'?pr.machine:pr.x[slot];control=foot-h*(1-tip[1]/192);
  }else if(iceRoute){
   // Front service grates at y=.625; the floor begins y=.700. The
   // technician stands on that actual threshold, not in the open floor.
   foot=.704;control=.624;x=pr.x[slot];
   h=(foot-control)/(1-workTip[1]/192);
  }else{
   foot=pr.floor;control=pr.control;x=pr.x[slot];
   h=clamp((foot-control)/(1-workTip[1]/192),.096,.165);
  }
  if(!Number.isFinite(x)||!Number.isFinite(foot)||!Number.isFinite(h))return null;
  const cow=h*H*(tw/th)/W;
  const tx=x,ty=kind==='tool'?foot-h*(1-tip[1]/192):control;
  let px=tx-(tip[0]/160-.5)*cow;
  const left=(v.left-r.left)/W+.037,right=(v.right-r.left)/W-.037;
  px=clamp(px,Math.max(.045,left),Math.min(.955,right));
  return {x:px,y:foot,h,tx,ty,slot,kind,role:pr.role,zone:waterHD&&id==='energia'?'passerella posteriore rialzata':(pr.rail?.length||pr.foreground)?'passerella':'pavimento'};
 }
 // R147 Luce aisle: start on the painted dry paving to the side of
 // the modules, rather than materialising on top of the selected machine.
 // The upper work site is registered against real bronze pipe housings
 // directly behind each corresponding condensator. Whole actor perspective
 // changes uniformly between the ground and the rear catwalk.
 function iceUpper(slot,kind='work'){
  const dim=dimensions(),tip=handTip(kind),foot=516/1536,h=.089,
   tx=[.224,.412,.587,.775][slot],ty=foot-h*(1-tip[1]/192),
   cow=h*dim.height*(tw/th)/dim.width;
  return {x:tx-(tip[0]/160-.5)*cow,y:foot,h,tx,ty,slot,kind,role:'valvole superiori del condensatore',zone:'passerella superiore'};
 }
 const iceLowH=.125;
 function iceAt(x,y,h,zone){return{x,y,h,slot:-1,kind:'idle',role:'accesso ai condensatori',zone};}
 const iceLeft=()=>iceAt(.031,1077/1536,iceLowH,'piede scala sinistra');
 const iceRight=()=>iceAt(.969,1077/1536,iceLowH,'piede scala destra');
 const iceTopLeft=()=>iceAt(.120,516/1536,.089,'passerella superiore');
 const iceTopRight=()=>iceAt(.880,516/1536,.089,'passerella superiore');
 // Trace centers of actual tread flights and the two small landings.
 // All movements stay within the physical stair corridor.
 const iceStairPts=[[31,1077],[30,1035],[49,985],[61,930],[78,875],[89,837],[51,812],[49,795],[61,750],[76,700],[84,673],[42,651],[36,628],[53,585],[78,540],[98,521],[123,516]];
 function iceStair(up){
  const pts=up?iceStairPts:[...iceStairPts].reverse().map(([x,y])=>[1024-x,y]);
  const path=pts.map(([x,y])=>iceAt(x/1024,y/1536,mix(.089,iceLowH,clamp((y-516)/561,0,1)),up?'scala sinistra in salita':'scala destra in discesa'));
  const to=up?iceTopLeft():iceRight();path[path.length-1]=to;
  return {kind:up?'ice-stairs-up':'ice-stairs-down',to,path,iceHeading:up?2:6,duration:up?14500:12500};
 }
 function iceTurn(name,to,heading,endFacing){return{kind:'ice-'+name,to,iceHeading:heading,endFacing,duration:720};}
 function entrySite(target){
  if(iceRoute)return iceLeft();
  if(slug==='ombra'){
   const {r,v,width:W}=dimensions();
   const x=clamp((v.left-r.left)/W+.09,.07,.17);
   return {...target,x,slot:-1,kind:'idle',zone:'corridoio dei macchinari'};
  }
  if(slug!=='luce'&&!waterHD)return target;
  if(waterHD){const pr=profile(slug,id,pane);return {...target,x:id==='energia'?pr.entry:.15,slot:-1,kind:'idle',zone:id==='energia'?'accesso laterale alla passerella':'corridoio dei depositi'};}
  const {r,v,width:W,height:H}=dimensions();
  const margin=Math.max(.026,target.h*H*(192/230)*.29/W);
  const left=clamp((v.left-r.left)/W+margin,.035,.94),right=clamp((v.right-r.left)/W-margin,.06,.965);
  const x=id==='crediti'?left:right;
  return {...target,x,slot:-1,kind:'idle',zone:'corridoio laterale'};
 }
 function installRail(){
  const pr=profile(slug,id,pane),strips=pr?.rail||[],src=roomImg?.currentSrc||roomImg?.src,key=src+JSON.stringify(strips)+(pr?.foreground||'');
  if(key===railKey)return;railKey=key;layer.querySelectorAll('.r134-rail-strip').forEach(n=>n.remove());
  if(iceRoute){
   const im=new Image();im.src=new URL('ghiaccio-stairs-foreground.webp',artBase).href;im.alt='';im.draggable=false;im.className='r134-rail-strip';im.dataset.r161IceRail='true';layer.append(im);return;
  }
  if(!src)return;
  /* R165 Gravity credit-room foreground matte traced against the exact
     1024x1536 authored room. The old y=.602 strip painted the background
     reservoir across the technician; rectangular bands also filled the
     open railing gaps. Copy ONLY source pixels of the physical brass
     members into an alpha canvas, aligned to the original floor/rail.
     This changes neither body geometry nor contact / locomotion routes. */
  if(pr?.foreground==='gravita-real-brass-rail'){
   const fg=document.createElement('canvas');fg.className='r134-rail-strip';fg.dataset.r165GravityRail='true';fg.width=1024;fg.height=1536;fg.style.filter='none';const artStyle=getComputedStyle(roomImg);fg.style.setProperty('object-fit',artStyle.objectFit||'fill','important');fg.style.setProperty('object-position',artStyle.objectPosition||'50% 50%','important');fg.setAttribute('aria-hidden','true');layer.append(fg);
   const draw=()=>{
    if(!fg.isConnected||railKey!==key||!roomImg?.naturalWidth)return;
    const c=fg.getContext('2d',{alpha:true});c.clearRect(0,0,1024,1536);
    // Fail transparent if a different room backdrop is supplied: no fake
    // foreground over the worker. The official HD texture is immutable.
    if(!/(?:^|\/)gravita-hd-r1-crediti\.webp(?:[?#]|$)/i.test(src)||roomImg.naturalWidth!==1024||roomImg.naturalHeight!==1536){fg.dataset.r165RailReady='false';return;}
    c.save();c.beginPath();
    // Gold top, mid and bottom rails; lower continuous brass deck lip.
    for(const [x0,x1,y0,y1] of [[83.5,942.5,957.2,961.5],[86.6,941.7,977.8,981.1],[86.6,942.1,996.6,1001.1],[86,942,1003.6,1012.8]])c.rect(x0,y0,x1-x0,y1-y0);
    // Actual individual posts (not the rear deposit columns or lamps).
    for(const [x0,x1] of [[85.8,89.7],[136.7,141.1],[174.9,179.1],[208.6,212.5],[247.5,250.9],[271.8,275.2],[300.2,304.2],[328.8,333.1],[344.3,348],[383.4,387.1],[449.6,453.0],[488.8,493],[544.2,548],[585.7,589.8],[614.9,619.3],[652.7,656.3],[698.9,703.3],[731.2,735.3],[820.3,824.6],[858.2,863],[900.4,904.8],[938.5,943.1]])c.rect(x0,959.3,x1-x0,43.2);
    // Slightly slanted dark-bronze member at the third / fourth bay join.
    c.moveTo(784.6,959.3);c.lineTo(789,959.3);c.lineTo(785.8,1002.5);c.lineTo(781.7,1002.5);c.closePath();
    c.clip();c.drawImage(roomImg,0,0,1024,1536);c.restore();
    fg.dataset.r165RailReady='true';fg.dataset.r165RailSource=src;fg.dataset.r165RailGeometry='alpha-native-1024x1536';
   };
   if(roomImg.complete&&roomImg.naturalWidth)draw();else roomImg.addEventListener('load',draw,{once:true});return;
  }
  if(pr?.foreground?.endsWith('-r172-energia-foreground.webp')||pr?.foreground?.endsWith('-r172-crediti-foreground.webp')){
   const im=new Image();im.src=new URL('../arte/'+pr.foreground,base).href;im.alt='';im.draggable=false;im.className='r134-rail-strip';im.dataset.r172NativeRail='true';
   const style=getComputedStyle(roomImg);im.style.setProperty('object-fit',style.objectFit||'fill','important');im.style.setProperty('object-position',style.objectPosition||'center','important');layer.append(im);return;
  }
  for(const [x0,x1,y0,y1] of strips){
   const im=new Image();im.src=src;im.alt='';im.draggable=false;im.className='r134-rail-strip';
   im.style.clipPath='inset('+y0*100+'% '+(1-x1)*100+'% '+(1-y1)*100+'% '+x0*100+'%)';layer.append(im);
  }
 }
 function level(){return clamp(Number(pane.dataset.r134Level)||0,0,4)}
 function desiredBuild(){return pane.dataset.r134Build!==''&&pane.dataset.r134Build!==undefined?clamp(Number(pane.dataset.r134Build),0,3):null}
 const enabled=()=>!dead&&dialog.open&&!document.hidden&&pane.dataset.r134Current==='true';
 const paused=()=>!!document.querySelector('dialog.stage-prism-compact[open]')||dialog.querySelector('[data-vt-resident-dialogue][open]');
 function move(to){return {kind:'walk',to}}
 function action(kind,to,duration){return {kind,to,duration}}
 function heading(to){if(!p||Math.abs(to.x-p.x)<.001)return facing;return to.x>p.x?6:2;}
 function normalPlan(){
  build=null;mode=level()>0?'deposito':'attesa';
  if(iceRoute){
   const lv=Math.max(1,level()),slot=p?.slot>=0?(p.slot+1)%lv:0,target=geo(slot),upper=iceUpper(slot);
   if(!target||!upper)return;
   if(!p){p=iceLeft();facing=2;}
   const elevated=p.zone==='passerella superiore';
   const steps=elevated?[]:[move(iceLeft()),iceTurn('left-up',iceLeft(),2,2),iceStair(true),iceTurn('up-right',iceTopLeft(),2,6)];
   steps.push(move(upper),action(level()>0?'work':'idle',upper,level()>0?undefined:2200),action('idle',upper,600));
   steps.push(move(iceTopRight()),iceTurn('right-down',iceTopRight(),6,6),iceStair(false),iceTurn('down-left',iceRight(),6,2));
   steps.push(move(target),action(level()>0?'work':'idle',target,level()>0?undefined:2200),action('idle',target,700));
   route=steps;segment=null;return;
  }
  const lv=Math.max(1,level()),slot=p?.slot>=0&&p.slot<lv?p.slot:0,target=geo(slot);
  if(!target)return;
  if(!p)p=entrySite(target);
  const toward=geo(lv>1?(slot+1)%lv:3);const destination=toward||target;
  const visit=lv>1?destination:{...destination,slot:-1,kind:'idle'};
  // The Ombra worker inspects only powered deposits and never idles in
  // the empty area at the opposite end of the hall. Upgrades continue to
  // override this route and use the native tool action on the next cell.
  const ombraSteps=(slug==='ombra'||slug==='fuoco'||slug==='terra'||(slug==='vento'&&id==='crediti'))?Array.from({length:lv},(_,j)=>geo((slot+j)%lv)).filter(Boolean).flatMap(site=>[move(site),action(level()>0?'work':'idle',site,level()>0?undefined:2200),action('idle',site,700)]):null;
  const steps=ombraSteps|| (waterHD?(id==='energia'?[move(target),action(level()>0?'work':'idle',target,level()>0?undefined:2200),action('idle',target,1000)]:[move(target),action(level()>0?'work':'idle',target,level()>0?undefined:2200),...(lv>1?[move(destination),action('work',destination)]:[]),action('idle',lv>1?destination:target,700)]):[move(target),action(level()>0?'work':'idle',target,level()>0?undefined:2200),move(visit),action(lv>1?'work':'idle',visit,lv>1?undefined:1200),move(target),action('idle',target,400)]);
  if((slug==='luce'||waterHD)&&entryPending){
   layer.dataset.r147Entry='aisle';
   steps.unshift({...action('idle',p,480),heading:facing});
  }
  route=steps;segment=null;
 }
 function buildPlan(slot){
  const target=iceRoute&&p?.zone==='passerella superiore'?iceUpper(slot,'tool'):geo(slot,'tool');if(!target)return;
  if(!p)p=entrySite(target);build=slot;mode='costruzione';
  route=[move(target),action('tool',target),action('idle',target,500)];
  if((slug==='luce'||waterHD)&&entryPending)route.unshift({...action('idle',p,480),heading:facing});
  segment=null;
 }
 function sequence(){
  const currentBuild=desiredBuild();
  if(currentBuild!==null)buildPlan(currentBuild);
  else normalPlan();
  activeLevel=level();pendingBuild=null;
 }
 function distance(a,b){const {width,height}=dimensions();return Math.hypot((b.x-a.x)*width,(b.y-a.y)*height)}
 function turn(desired,next){
  if(slug==='luce'||waterHD||regionalHD){
   // Match the END of each recorded turn to its actual facing, using the
   // intact original cels. The old yaw cutoff could land Mira facing front
   // before a jump to rear-view work. Reverse the same measured sequence
   // for the return turn; left/right reversals pass through facing 3.
   if(facing!==3&&desired!==3)desired=3;
   const side=facing===3?desired:facing,reverse=facing!==3;
   const name=side===2?'turn-minus-3':'turn-plus-3';
   const cut=nativeWhole?23:side===2?5:rig==='mira'?12:13;
   route.unshift(next);
   segment={kind:'turn',name,desired,cut,reverse,duration:ennioHD?(side===2?325:845):nativeWhole?(side===2?650:940):Math.max(300,Math.round(cut*65)),age:0,startPhase:0,from:{...p},to:{...p}};
   return true;
  }
  let delta=((desired-facing+12)%8)-4;if(delta===-4)delta=4;
  const name='turn-'+(delta>0?'plus':'minus')+'-'+facing,m=motion.clips[name];
  if(!m){facing=desired;return false;}
  const goal=Math.abs(delta)*45;let cut=m.yaw.findIndex(y=>y>=goal-1.8);if(cut<0)cut=m.count-1;
  cut=Math.max(3,cut);route.unshift(next);
  segment={kind:'turn',name,desired,cut,duration:Math.max(300,Math.round(m.duration*1000*cut/(m.count-1))),age:0,startPhase:m.startPhase?.[cut]||0,from:{...p},to:{...p}};
  return true;
 }
 function next(){
  if(!route.length)sequence();
  if(!route.length||!p)return;
  let n=route.shift(),to=n.to||p;
  if(n.kind==='walk'&&distance(p,to)<1.6){p={...to};return next();}
  const desired=n.iceHeading??n.heading??(n.kind==='walk'?heading(to):3);
  if(desired!==facing&&turn(desired,n))return;
  const kind=n.kind,name=kind==='walk'?'walk-'+facing:kind==='idle'?'idle-'+facing:kind;
  const clip=motion.clips[name];if(!clip)return;
  let duration=n.duration||clip.duration*1000;
  if(kind==='walk'){
    const a=dimensions(),stridePx=motion.stride/384*(p.h*a.height);
    duration=Math.max(480,distance(p,to)/Math.max(1,stridePx)*1200);
    gaitDistance=pendingPhase*motion.stride;pendingPhase=0;
  }
  if(iceRoute&&['ice-left-up','ice-right-down'].includes(kind))iceTransitPending=true;
  segment={kind,name,from:{...p},to:{...to},age:0,duration,fromTurn,stopBin:null,startBin:null,path:n.path,endFacing:n.endFacing};fromTurn=false;
 }
 const ease=(t,s)=>{if(s.kind!=='walk')return t;const a=.12,b=.12,v=1/(1-(a+b)/2);if(t<a)return v*t*t/(2*a);if(t>1-b)return 1-v*(1-t)*(1-t)/(2*b);return v*(t-a/2);};
 const gaitBin=d=>(Math.round((((d/motion.stride)%1+1)%1)*16)+16)%16;
 function frameFor(seg,age,travel){
  const m=motion.clips[seg.name],t=clamp(age/seg.duration,0,.999);
  if(seg.kind==='turn'){
   const i=Math.min(seg.cut,Math.floor(t*(seg.cut+1)));
   return {name:seg.name,index:seg.reverse?seg.cut-i:i};
  }
  if(seg.kind==='ice-stairs-up'||seg.kind==='ice-stairs-down'){
   const cycles=14;
   return {name:seg.name,index:Math.min(31,Math.floor(((t*cycles)%1)*32))};
  }
  if(seg.kind==='walk'){
   const phase=((travel/motion.stride)%1+1)%1,window=Math.min(ennioHD?145:nativeWhole?190:145,seg.duration*.27),stopName='stop-'+facing;
   if(!seg.fromTurn&&age<=window){
    if(seg.startBin===null)seg.startBin=gaitBin(travel);
    return {name:stopName,index:seg.startBin*4+3-Math.min(3,Math.floor(age/Math.max(1,window)*4))};
   }
   if(age>=seg.duration-window){
    if(seg.stopBin===null)seg.stopBin=gaitBin(travel);
    return {name:stopName,index:seg.stopBin*4+Math.min(3,Math.floor(clamp((age-(seg.duration-window))/Math.max(1,window),0,.999)*4))};
   }
   return {name:seg.name,index:Math.min(m.count-1,Math.floor(phase*m.count))};
  }
  if(seg.kind==='idle')return {name:seg.name,index:Math.floor((age% (m.duration*1000))/(m.duration*1000)*m.count)};
  return {name:seg.name,index:Math.min(m.count-1,Math.floor(t*m.count))};
 }
 function paint(name,i,loc,task){
  const r=frameRef(name,i,true);if(!r?.entry.ready)return false;
  const im=r.entry.img,k=r.localIndex;if(specialDetail)layer.dataset.r161Page=local+'-'+r.pageId;
  const backingChanged=fitBacking(loc);
  if(backingChanged||name!==lastClip||i!==lastFrame){
   let dx=0,dy=0;
   // Match original feet at the two endpoint poses. No limb or body
   // scaling: every cel is translated together, at native pixel size.
   if(slug==='luce'&&!mira2&&!ennioHD&&/^turn-(?:minus|plus)-3$/.test(name)){
    const left=name==='turn-minus-3',cut=left?5:rig==='mira'?12:13;
    const delta=rig==='mira'?(left?[-9,3]:[17,2]):(left?[-4,3]:[3,3]);
    const f=clamp(i/cut,0,1),t=f*f*(3-2*f);
    dx=Math.round(delta[0]*t);dy=Math.round(delta[1]*t);
   }
   ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(im,(k%atlas.columns)*tw,Math.floor(k/atlas.columns)*th,tw,th,dx,dy,canvas.width,canvas.height);
   lastClip=name;lastFrame=i;
   if(specialDetail&&k>=atlas.pageFrames-5&&r.clip.offset+r.clip.count>(r.pageId+1)*atlas.pageFrames)page(r.pageId+1);
  }
  if(iceRoute){
   layer.dataset.r161IcePhase=loc.zone;shadow.style.opacity=loc.zone.includes('scala')||loc.zone==='passerella superiore'?'.25':'1';
   // Show the real foreground rail only while behind or on it; a worker
   // standing at the ground-level grates must not be masked by a pipe.
   const fg=layer.querySelector('[data-r161-ice-rail]');if(fg)fg.hidden=loc.zone==='pavimento';
  }
  for(const node of [worker,shadow]){
   node.style.setProperty('--worker-x',loc.x*100+'%');node.style.setProperty('--worker-y',loc.y*100+'%');node.style.setProperty('--worker-h',loc.h*100+'%');
  }
  layer.dataset.r134Ready='true';layer.dataset.r134Frame=name+':'+i;layer.dataset.r134Task=task;layer.dataset.r134Mode=mode;layer.dataset.r134Facing=String(facing);layer.dataset.r134X=loc.x.toFixed(5);layer.dataset.r134Y=loc.y.toFixed(5);layer.dataset.r134Height=loc.h.toFixed(5);layer.dataset.r134Zone=loc.zone;layer.dataset.r134Station=String(loc.slot);layer.dataset.r134Role=loc.role;
  const contact=motion.contacts[name],tip=motion.tips[name]?.[i];
  if(contact&&tip&&i>=contact.first&&i<=contact.last&&loc.slot>=0){
    const d=dimensions(),w=loc.h*d.height*(tw/th);
    const hx=loc.x+(tip[0]/160-.5)*w/d.width,hy=loc.y-loc.h*(1-tip[1]/192);
    const gap=Math.hypot((hx-loc.tx)*d.width,(hy-loc.ty)*d.height);
    layer.dataset.r134HandX=hx.toFixed(5);layer.dataset.r134HandY=hy.toFixed(5);layer.dataset.r134ContactGap=gap.toFixed(2);
    layer.dataset.r134Contact=name==='tool'?'fissaggio':'controllo';
  }else {delete layer.dataset.r134Contact;delete layer.dataset.r134ContactGap;}
  prewarm(name,i);
  return true;
 }
 function schedule(){if(!raf&&!dead)raf=requestAnimationFrame(tick)}
 function tick(ts){
  raf=0;if(dead||!dialog.isConnected)return;
  const on=enabled(),mountedLuce=(slug==='luce'||waterHD)&&dialog.open&&!document.hidden;
  layer.hidden=!on&&!mountedLuce;
  // Prepaint the second room while it is off-screen (not yet moving) so
  // the technician is present as the camera slides across; never re-spawn.
  if(mountedLuce&&!p){
   const b=desiredBuild(),target=geo(b??0,b!==null?'tool':'work');
   if(target){
    p=entrySite(target);facing=id==='crediti'?6:2;mode=level()>0?'deposito':'attesa';
    layer.dataset.r147Entry='aisle';paint('idle-'+facing,0,p,'idle');sequence();
   }
  }
  if(!on){
   if(mountedLuce&&p&&!lastClip)paint('idle-'+facing,0,p,'idle');
   lastActive=false;previous=0;frameDebt=0;schedule();return;
  }
  if(!lastActive){lastActive=true;previous=0;frameDebt=0;installRail();if(slug==='luce'&&!specialDetail){prewarm('stop-'+facing);prewarm('work');}}
  const d=dimensions(),sz=[d.width,d.height,id,slug].join(':');
  if(geometryKey!==sz){
   geometryKey=sz;const keep=geo(p?.slot>=0?p.slot:0,p?.kind||'work');
   if(p&&keep&&!iceRoute){p={...p,y:keep.y,h:keep.h,zone:entryPending?'corridoio laterale':keep.zone};}
   if(!iceRoute||!segment){route=[];segment=null;}
  }
  const targetBuild=desiredBuild(),lv=level();
  if(!p){
   const target=geo(targetBuild??0,targetBuild!==null?'tool':'work');if(!target){schedule();return;}
   p=entrySite(target);if(iceRoute)facing=2;else if(slug==='luce'||waterHD)facing=id==='crediti'?6:2;
   sequence();
  }
  if((slug==='luce'||waterHD)&&entryPending&&!route.length&&!segment)sequence();
  if(targetBuild!==build||lv!==activeLevel){pendingBuild=targetBuild;if((!segment||segment.kind==='idle')&&!iceTransitPending){sequence();}}
  if(paused()){previous=0;frameDebt=0;schedule();return;}
  if(reduced.matches){
    const target=geo(targetBuild??0,targetBuild!==null?'tool':'work');if(target){
     p=target;facing=3;mode=targetBuild===null?'deposito':'costruzione';entryPending=false;
     if(slug==='luce')layer.dataset.r147Entry='arrived';paint('idle-3',0,p,'idle');
    }
    schedule();return;
  }
  if(!segment)next();if(!segment){schedule();return;}
  const raw=previous?Math.max(0,ts-previous):0;previous=ts;let dt=Math.min(42,raw);
  if(raw>42)frameDebt=Math.min(96,frameDebt+raw-42);else if(raw<=25&&frameDebt){const repay=Math.min(5,frameDebt);dt+=repay;frameDebt-=repay;}
  const s=segment,nextAge=Math.min(s.duration,s.age+dt),t=nextAge/s.duration,progress=ease(t,s),a=s.from,b=s.to;
  let loc=s.kind==='walk'?{...b,x:mix(a.x,b.x,progress),y:mix(a.y,b.y,progress),h:iceRoute?mix(a.h,b.h,t*t*(3-2*t)):(slug==='luce'||waterHD||regionalHD)?a.h:mix(a.h,b.h,t*t*(3-2*t)),slot:-1}:{...p};
  if(s.path){
   const lengths=s.path.slice(1).map((q,i)=>distance(s.path[i],q)),total=lengths.reduce((x,y)=>x+y,0);
   let pos=t*total,k=0;while(k<lengths.length-1&&pos>lengths[k]){pos-=lengths[k++];}
   const aa=s.path[k],bb=s.path[k+1],u=clamp(pos/Math.max(1,lengths[k]),0,1);
   loc={...aa,x:mix(aa.x,bb.x,u),y:mix(aa.y,bb.y,u),h:mix(aa.h,bb.h,u),slot:-1,zone:s.kind==='ice-stairs-up'?'scala sinistra in salita':'scala destra in discesa'};
  }
  if((slug==='luce'||waterHD)&&entryPending&&s.kind==='walk')layer.dataset.r147Entry='approach';
  const stride= s.kind==='walk'?gaitDistance+distance(p,loc)*384/Math.max(1,p.h*d.height):gaitDistance;
  const q=frameFor(s,nextAge,stride);
  if(!specialDetail)prewarm(s.name,Math.floor(t*motion.clips[s.name].count)+5);
  const upcoming=route[0];if(upcoming&&!specialDetail){const clip=upcoming.kind==='walk'?'walk-'+(upcoming.to.x>=b.x?6:2):upcoming.kind==='idle'?'idle-3':upcoming.kind;prewarm(clip)}
  if(!paint(q.name,q.index,loc,s.kind)){layer.dataset.r134Waiting='true';previous=ts;frameDebt=0;schedule();return;}
  delete layer.dataset.r134Waiting;s.age=nextAge;p=loc;gaitDistance=stride;
  if(t>=1){
   if(s.kind==='turn'){facing=s.desired;pendingPhase=s.startPhase;fromTurn=slug!=='luce'&&!waterHD&&!regionalHD;}
   else if(s.path||s.kind.startsWith('ice-')){
    p={...s.to};pendingPhase=0;if(s.endFacing!==undefined)facing=s.endFacing;if(['ice-up-right','ice-down-left'].includes(s.kind))iceTransitPending=false;
   }
   else if(s.kind==='walk'){
    p={...s.to};pendingPhase=0;
    if((slug==='luce'||waterHD)&&entryPending){entryPending=false;layer.dataset.r147Entry='arrived';}
   }
   segment=null;
   if(pendingBuild!==null||targetBuild!==build||lv!==activeLevel){
    if(!iceTransitPending)sequence();
   }
  }
  schedule();
 }
 // Prime all clips relevant to the first actual action before movement.
 if(specialDetail){prewarm('idle-'+(id==='crediti'?6:2));}else{page(0);if(slug!=='luce'){prewarm('work');prewarm('tool');}}if(iceRoute){prewarm('ice-left-up');prewarm('ice-stairs-up');}
 installRail();schedule();
 const clean=()=>{dead=true;cancelAnimationFrame(raf);layer.remove();};disposeList.push(clean);
 return {dispose:clean,layer};
}
export function mountRegionalCrews(dialog,panes,slug){
 if(window.__eclissiStageStorage!==true||!dialog?.isConnected||!RIG[slug]||dialog.dataset.r134Crews==='true')return null;
 dialog.dataset.r134Crews='true';const pageCache=new Map(),clean=[];let disposed=false;
 const mount=hd=>{if(disposed||!dialog.isConnected)return;for(const p of panes){const id=p.dataset.view;if(id==='crediti'||id==='energia')createCrew(dialog,p,slug,id,pageCache,clean,hd?.[id]||null);}};
 if(['ombra','metallo','ghiaccio','vento','fuoco','terra','gravita'].includes(slug))void loadR158Crew(slug).then(mount);else mount(null);
 const dispose=()=>{disposed=true;for(const fn of clean)fn();for(const [k,e]of pageCache)if(!luceWarmPages.has(k))e.img?.close?.();pageCache.clear();delete dialog.dataset.r134Crews;};
 dialog.addEventListener('close',dispose,{once:true});return {dispose};
}

