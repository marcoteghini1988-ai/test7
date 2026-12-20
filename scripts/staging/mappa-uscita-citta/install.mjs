import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const [mode,dir]=process.argv.slice(2);
const root=resolve(dir||'.');
function one(s,a,b){
 if(s.split(a).length!==2)throw Error('Navigazione Home: aggancio non univoco: '+a);
 return s.replace(a,()=>b);
}
if(mode==='source'){
 const file=join(root,'src','overhaul','CampagnaCollaudo.jsx'), map=join(root,'src','overhaul','HomeMapPull.jsx');
 let [s,m]=await Promise.all([readFile(file,'utf8'),readFile(map,'utf8')]);
 s=one(s,`   if(back&&active!=='fulmine'&&active!=='luce'){
    (back.querySelector('span')||back).textContent=home;
    back.title=home;back.setAttribute('aria-label',home);
   }`,`   if(back){
    // Leave the original control in the city's markup for its own standalone
    // renderer, but not visible/clickable in the game. Rooms have their own Back.
    back.style.setProperty('display','none','important');
    back.disabled=true;
   }`);
 s=one(s,`   const expected=active==='fulmine'?'campagna2040:fulmine':'campagna2040:territorio';
   if(event.data?.type===expected&&event.data.exit==='mappa'&&!suspended)setActive(null);
`,'');
 m=one(m,`  const dy=e.clientY-g.y,dx=e.clientX-g.x;
  if(cancel||!g.vertical||Math.abs(dy)<=Math.abs(dx)||`,`  const dy=e.clientY-g.y,dx=e.clientX-g.x;
  if(!cancel&&!g.vertical&&!g.rejected&&Math.max(Math.abs(dy),Math.abs(dx))<7){
   toggle();return;
  }
  if(cancel||!g.vertical||Math.abs(dy)<=Math.abs(dx)||`);
 await Promise.all([writeFile(file,s),writeFile(map,m)]);
}else if(mode==='stage'&&basename(root)==='dist-staging'){
 // Home's existing illustrated hitboxes and optional canvas hit test share the
 // same toggle; preserve zoom, art, selectors, highlighting and entry actions.
 const file=join(root,'world2475','scripts','overhaul','helios-home.bundle.js');
 let s=await readFile(file,'utf8');
 s=one(s,'fn==="outside"&&Ki(o)','fn==="outside"&&Ki($i===o?null:o)');
 s=one(s,'Ki(Ai.find(r=>r.id===n?.userData.site))','{let hit=Ai.find(r=>r.id===n?.userData.site);Ki($i===hit?null:hit)}');
 await writeFile(file,s);
 for(const target of ['fulmine/index.html','campagna/territorio.html']){
  const page=join(root,target);
  const html=await readFile(page,'utf8');
  // Run before any city assets are loaded, so slow mobile devices do not
  // briefly show an actionable, obsolete Back button.
  await writeFile(page,one(html,'<head>','<head><script>if(parent!==window)document.documentElement.dataset.eclissiCityMapOnly="1";</script><style>html[data-eclissi-city-map-only] #apri-home{display:none!important}</style>'));
 }
}else throw Error('Uso: install.mjs source <repo> | stage <dist-staging>');
