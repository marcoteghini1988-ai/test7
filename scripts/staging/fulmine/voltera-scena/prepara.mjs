import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo sorgente di collaudo.');
const dir=join(resolve(process.argv[2]||'.'),'src/overhaul');
const p=join(dir,'CampagnaCollaudo.jsx');
let s=await readFile(p,'utf8');
const one=(a,b)=>{if(s.split(a).length!==2)throw Error('Voltèra mappa: '+a.slice(0,100));s=s.replace(a,b);};
one(" ['fulmine','Fulmine','I',608,194]"," ['fulmine','Voltèra','I',608,194]");
one("mark+' · Città '+label+(official?'':' · Collaudo')","mark+' · '+(id==='fulmine'?label:'Città '+label)+(official||id==='fulmine'?'':' · Collaudo')");
one('<span>Città {label}</span>','<span>{id===\'fulmine\'?label:\'Città \'+label}</span>');
one('{mark} · Città {label}','{mark} · {id===\'fulmine\'?label:\'Città \'+label}');
one('   if(back){',"   if(back&&active!=='fulmine'){");
one(' const [inside,setInside]=useState(false);',' const [inside,setInside]=useState(false),[volteraExterior,setVolteraExterior]=useState(false);');
one('if(!frame||suspended){setInside(false);return;}','if(!frame||suspended){setInside(false);setVolteraExterior(false);return;}');
one('if(!app){setInside(false);return;}','if(!app){setInside(false);setVolteraExterior(false);return;}');
one("const update=()=>setInside(app.dataset.scena!=='citta'||app.hasAttribute('data-mercato-aperto')||!!doc.querySelector('dialog[open]'));",`const update=()=>{
    const interior=app.dataset.scena!=='citta'||['mercatoAperto','officinaAperta','salaFrammento','centraleInterno','torreInterno','arenaInterno','decisioniInterno'].some(key=>app.dataset[key]!==undefined);
    const exterior=!interior;
    setVolteraExterior(active==='fulmine'&&exterior);
    setInside(!exterior||!!doc.querySelector('dialog[open]'));
   };`);
one("   observer.observe(app,{attributes:true,attributeFilter:['data-scena','data-mercato-aperto']});",`   observer.observe(app,{attributes:true,attributeFilter:['data-scena','data-mercato-aperto','data-officina-aperta','data-sala-frammento','data-centrale-interno','data-torre-interno','data-arena-interno','data-decisioni-interno']});
   observer.observe(doc.body,{childList:true});`);
one('  let observer;',`  let observer,hudSize,unmeasure;
  const stage=frame.closest('.collaudo2040-stage');
  const hud=stage?.closest('.approved-village-home')?.querySelector('.helios-thread')||document.querySelector('.helios-thread');
  if(stage&&hud&&active==='fulmine'){
   const measure=()=>{
    if(!stage.offsetParent)return;
    const floor=stage.offsetParent.getBoundingClientRect().top;
    const edge=hud.getBoundingClientRect().bottom;
    stage.style.setProperty('--voltera-hud-bottom',Math.max(0,Math.ceil(edge-floor))+'px');
   };
   hudSize=new ResizeObserver(measure);hudSize.observe(hud);
   if(stage.offsetParent)hudSize.observe(stage.offsetParent);
   window.addEventListener('resize',measure);
   window.visualViewport?.addEventListener('resize',measure);
   window.visualViewport?.addEventListener('scroll',measure);
   unmeasure=()=>{
    window.removeEventListener('resize',measure);
    window.visualViewport?.removeEventListener('resize',measure);
    window.visualViewport?.removeEventListener('scroll',measure);
   };
   measure();
  }`);
one("return ()=>{observer?.disconnect();frame.removeEventListener('load',connect);};","return ()=>{observer?.disconnect();hudSize?.disconnect();unmeasure?.();stage?.style.removeProperty('--voltera-hud-bottom');frame.removeEventListener('load',connect);};");
one("data-inside={inside} aria-label","data-inside={inside} data-voltera-exterior={volteraExterior&&active==='fulmine'} aria-label");
one('return {active,inside,renderMap,risorse:<RisorseCollaudo ready={ready} pending={pending} official={!!cityBattles}/>,dialoghi};','return {active,inside,volteraExterior:active===\'fulmine\'&&volteraExterior,renderMap,risorse:<RisorseCollaudo ready={ready} pending={pending} official={!!cityBattles} globals={globals} inVoltera={active===\'fulmine\'}/>,dialoghi};');
one('suspended=false}={}){','suspended=false,globals}={}){');
one('function RisorseCollaudo({ready,pending,official}){','function RisorseCollaudo({ready,pending,official,globals,inVoltera}){');
one(' },[ready,official]);',' },[ready,official,inVoltera]);');
one("title={'Città '+towns.find(t=>t[0]===id)[1]+(cityBattles?'':' · Collaudo')}","title={id==='fulmine'?'Voltèra':'Città '+towns.find(t=>t[0]===id)[1]+(cityBattles?'':' · Collaudo')}");
one(' const [wallets,setWallets]=useState([]);',` const [wallets,setWallets]=useState([]);
 const [voltera,setVoltera]=useState(null);`);
one('  const refresh=()=>setWallets(window.CampagnaEconomia.snapshots({official}));',`  const refresh=()=>{
   setWallets(window.CampagnaEconomia.snapshots({official}));
   const city=document.querySelector('#collaudo-fulmine iframe[data-territorio="fulmine"]')?.contentWindow;
   try{setVoltera(city?.VolteraEconomia?.snapshot?.()??null);}catch{setVoltera(null);}
  };`);
one('<header><small>Campagna 2040{official?\'\':\' · Collaudo\'}</small><h2 id={scope+\'-risorse\'}>Risorse delle centrali</h2></header>',`<header><h2 id={scope+'-risorse'}>Risorse</h2></header>
  <ol className="vt-generali" aria-label="Risorse generali"><li><h3>Risorse generali</h3>
   <dl>{[
    ['Crediti normali',inVoltera?(voltera?number(voltera.normal)+' / '+number(voltera.normalCapacity):'—'):amount(globals?.credits)],
    ['Materiali da costruzione',amount(globals?.buildingMaterials)],
    ['Minerale',amount(globals?.minerals)],
    ['Prismi',inVoltera?(voltera?(voltera.unlimitedPrisms?'∞':number(voltera.prisms)):'—'):amount(globals?.prisms)],
    ['Riparazioni',number(globals?.repair?.units)+' / '+number(globals?.repairCap)],
   ].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </li></ol>`);
one("function RisorseCollaudo({ready,pending,official,globals,inVoltera}){",`const number=value=>Number.isFinite(value)?new Intl.NumberFormat('it-IT').format(value):'—';
const amount=value=>value>=999000000?'Illimitati':number(value);
function RisorseCollaudo({ready,pending,official,globals,inVoltera}){`);
one("<p>I crediti di ogni centrale si spendono solo nello Shop del suo territorio.</p>","<p>Le risorse elementali si usano nel proprio territorio.</p>");
one("   try{setVoltera(city?.VolteraEconomia?.snapshot?.()??null);}catch{setVoltera(null);}","   try{setVoltera(inVoltera?city?.VolteraEconomia?.snapshot?.()??null:null);}catch{setVoltera(null);}");
await writeFile(p,s);

async function edit(filename,pairs,extra=''){
 const file=join(dir,filename);let data=await readFile(file,'utf8');
 for(const [from,to] of pairs){
  const count=data.split(from).length-1;
  if(!count)throw Error('Voltèra interfaccia: '+filename+' '+from);
  data=data.replaceAll(from,to);
 }
 await writeFile(file,data+extra);
}
await edit('ApprovedVillageHome.jsx',[
 ["const collaudo=useCampagnaCollaudo({locale,cityBattles,onCityBattle,suspended:citySuspended});",
  "const collaudo=useCampagnaCollaudo({locale,cityBattles,onCityBattle,suspended:citySuspended,globals:{credits:inventory.credits,buildingMaterials:inventory.buildingMaterials,minerals:inventory.minerals,prisms:inventory.village?.specialCurrency,repair:view.village.repairs,repairCap:APPROVED_REPAIR_UNIT_CAP}});"],
 ["<HomeMapPull exterior={exterior}","<HomeMapPull transparent={collaudo.volteraExterior} exterior={exterior}"],
 ["(repair.bonus?' (+'+repair.bonus+')':'')","(repair.bonus>0&&repair.bonus<999000000?' (+'+repair.bonus+')':'')"],
 ["    {wallet}\n    <div className=\"approved-village-panel-scroll\">","    <div className=\"approved-village-panel-scroll\">"],
]);
await edit('HomeMapPull.jsx',[
 ['renderMap,children,text,exterior})','renderMap,children,text,exterior,transparent})'],
 ['className="pull-home-hud" inert','className="pull-home-hud" data-transparent={transparent||undefined} inert'],
]);
await edit('HomePilotMark.jsx',[
 ['repair.bonus>0&&<text','repair.bonus>0&&repair.bonus<999000000&&<text'],
]);
await edit('CampagnaCollaudo.css',[],`
/* La scena passa dietro la barra durante la visita esterna di Voltèra. */
.collaudo2040-stage[data-voltera-exterior=true]{inset:0}
.collaudo2040-stage[data-voltera-exterior=false]:has(iframe[data-territorio=fulmine]:not([hidden])){
 inset-block-start:max(var(--thread-inset),var(--voltera-hud-bottom,0px));
}
.approved-village-home .pull-home-hud[data-transparent=true]{background:none}
.collaudo2040-risorse ol.vt-generali{margin:8px 0 12px}
.collaudo2040-risorse ol.vt-generali>li{grid-column:1/-1}
.collaudo2040-risorse .vt-generali dd{font-size:clamp(10px,2.7vw,12px)}
@media(max-width:350px){.collaudo2040-risorse .vt-generali dl{grid-template-columns:1fr}}
`);
