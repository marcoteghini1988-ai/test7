import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const src=join(resolve(process.argv[2]||'.'),'src','overhaul');
const guide=join(src,'StageHomeGuide.jsx'),figure=join(src,'StageCryptCurator.js');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Guida Cripta: '+a);return s.replace(a,()=>b);};
let s=await readFile(guide,'utf8');
s=one(s,' const [help,setHelp]=useState(false);',` const [help,setHelp]=useState(false);
 const [cryptReady,setCryptReady]=useState(false);
 useEffect(()=>{
  if(room!=='crypt')return;
  let queued=0,painted=0,disposed=false;
  const scene=()=>document.querySelector('.crypt-lab[aria-busy="false"] :is(canvas[data-walk="done"],.crypt-cpu)');
  const check=()=>{
   if(disposed||queued||painted||!scene())return;
   queued=requestAnimationFrame(()=>{
    queued=0;
    painted=requestAnimationFrame(()=>{
     painted=0;
     if(!disposed&&scene()){setCryptReady(true);observer.disconnect();}
    });
   });
  };
  const observer=new MutationObserver(check);
  const scope=document.querySelector('.approved-village-home')||document.body;
  observer.observe(scope,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-busy','data-walk']});
  check();
  return ()=>{disposed=true;observer.disconnect();cancelAnimationFrame(queued);cancelAnimationFrame(painted);};
 },[room]);`);
s=one(s,'  {copy&&!libraryState.inspection&&<section className="shg-bubble"', '  {copy&&(room!==\'crypt\'||cryptReady)&&!libraryState.inspection&&<section className="shg-bubble"');
s=one(s,'data-speaking={!!copy}',"data-speaking={!!copy&&(room!=='crypt'||cryptReady)}");
const f=one(await readFile(figure,'utf8'),'const height=2.89,width=height*275/768;','const height=3.15,width=height*275/768;');
await Promise.all([writeFile(guide,s),writeFile(figure,f)]);
