import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo sorgente di collaudo.');
const p=join(resolve(process.argv[2]||'.'),'src/overhaul/CampagnaCollaudo.jsx');
let s=await readFile(p,'utf8');
const one=(a,b)=>{if(s.split(a).length!==2)throw Error('Voltèra mappa: '+a.slice(0,100));s=s.replace(a,b);};
one(" ['fulmine','Fulmine','I',608,194]"," ['fulmine','Voltèra','I',608,194]");
one("mark+' · Città '+label+(official?'':' · Collaudo')","mark+' · '+(id==='fulmine'?label:'Città '+label)+(official||id==='fulmine'?'':' · Collaudo')");
one('<span>Città {label}</span>','<span>{id===\'fulmine\'?label:\'Città \'+label}</span>');
one('{mark} · Città {label}','{mark} · {id===\'fulmine\'?label:\'Città \'+label}');
one('   if(back){',"   if(back&&active!=='fulmine'){");
one("title={'Città '+towns.find(t=>t[0]===id)[1]+(cityBattles?'':' · Collaudo')}","title={id==='fulmine'?'Voltèra':'Città '+towns.find(t=>t[0]===id)[1]+(cityBattles?'':' · Collaudo')}");
one(' const [wallets,setWallets]=useState([]);',` const [wallets,setWallets]=useState([]);
 const [voltera,setVoltera]=useState(null);`);
one('  const refresh=()=>setWallets(window.CampagnaEconomia.snapshots({official}));',`  const refresh=()=>{
   setWallets(window.CampagnaEconomia.snapshots({official}));
   const city=document.querySelector('#collaudo-fulmine iframe[data-territorio="fulmine"]')?.contentWindow;
   try{setVoltera(city?.VolteraEconomia?.snapshot?.()??null);}catch{setVoltera(null);}
  };`);
one('<header><small>Campagna 2040{official?\'\':\' · Collaudo\'}</small><h2 id={scope+\'-risorse\'}>Risorse delle centrali</h2></header>',`<header><h2 id={scope+'-risorse'}>Risorse</h2></header>
  {voltera&&<dl aria-label="Risorse di Voltèra"><div><dt>Crediti normali</dt><dd>{voltera.normal} / {voltera.normalCapacity??20000}</dd></div><div><dt>Prismi</dt><dd>{voltera.prisms}</dd></div></dl>}`);
one("<p>I crediti di ogni centrale si spendono solo nello Shop del suo territorio.</p>","<p>Le risorse elementali si usano nel proprio territorio.</p>");
await writeFile(p,s);
