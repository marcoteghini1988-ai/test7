import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const src=join(resolve(process.argv[2]||'.'),'src','overhaul');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Addetti Mercato: aggancio non univoco: '+a.slice(0,125));return s.replace(a,b);};
const shop='ShopTrialRoom.jsx',guide='StageHomeGuide.jsx';
let s=await readFile(join(src,shop),'utf8'),g=await readFile(join(src,guide),'utf8');
s=one(s,"import './ShopTrialRoom.css';","import './ShopTrialRoom.css';\nimport {HomeMarketClerks} from './marketStaff.jsx';");
s=one(s,
 '    <img draggable="false" src={market?.panorama??shopBackdrop} alt=""/>',
 '    <img draggable="false" src={market?.panorama??shopBackdrop} alt=""/>\n    {!market&&!shopTrial&&<><HomeMarketClerks stop={stations[position]} overlay={page} canTalk={()=>performance.now()>=ignore.current}/>{!page&&<img className="home-market-glass-rail" src={shopBackdrop} alt="" draggable="false" aria-hidden="true"/>}</>}');
g=one(g,' const [help,setHelp]=useState(false);',` const [help,setHelp]=useState(false);
 const [homeStaff,setHomeStaff]=useState(null),[shopCovered,setShopCovered]=useState(false);
 useEffect(()=>{
  if(room!=='shop')return;
  const onStaff=e=>setHomeStaff(prev=>prev?.stop===e.detail?.stop?null:e.detail);
  const onMarket=()=>{
   const market=document.querySelector('.approved-village-home .market-room');
   const covered=!!market?.querySelector('.ledger,[data-prism-quote][open]');
   setShopCovered(covered);
   const stop=market?.querySelector('.market-walk')?.dataset.stop;
   setHomeStaff(old=>old&&(covered||old.stop!==stop)?null:old);
  };
  window.addEventListener('eclissi:home-market-clerk',onStaff);
  const o=new MutationObserver(onMarket);
  o.observe(document.querySelector('.approved-village-home')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-stop','data-page','open']});
  onMarket();
  return ()=>{window.removeEventListener('eclissi:home-market-clerk',onStaff);o.disconnect();};
 },[room]);`);
g=one(g," const copy=first||help?(help&&room==='shop'?'Come posso aiutarti oggi?':line):null;",` const activeShopStaff=room==='shop'&&!first?homeStaff:null;
 const displayName=activeShopStaff?.name||name,displayRole=activeShopStaff?.role||role;
 const copy=room==='shop'&&shopCovered?null:activeShopStaff?.line||(first||help?line:null);`);
g=one(g,'setGuide(null);}setHelp(false);};','setGuide(null);}setHelp(false);setHomeStaff(null);};');
g=one(g,"{copy&&!libraryState.inspection&&<section className=\"shg-bubble\" aria-label={'Parla '+name}>\n   <img className=\"shg-portrait\" src={poseB||poseA} alt=\"\" draggable=\"false\"/>\n   <div className=\"shg-dialog-copy\"><h3>{name} · {role}</h3>",`{copy&&!libraryState.inspection&&<section className="shg-bubble" data-staff-home={activeShopStaff?true:undefined} aria-label={'Parla '+displayName}>
   {activeShopStaff?.portrait?.column?<span className="shg-shop-portrait" aria-hidden="true" style={{backgroundImage:'url('+activeShopStaff.portrait.url+')',backgroundPosition:activeShopStaff.portrait.column+' 16%'}}/>:
    <img className="shg-portrait" src={activeShopStaff?.portrait?.url||poseB||poseA} alt="" draggable="false"/>}
   <div className="shg-dialog-copy"><h3>{displayName} · {displayRole}</h3>`);
await Promise.all([writeFile(join(src,shop),s),writeFile(join(src,guide),g),...['marketStaff.jsx','marketStaff.css','marketStaff.webp'].map(f=>copyFile(new URL('./'+f,import.meta.url),join(src,f)))]);
