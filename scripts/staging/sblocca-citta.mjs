import {readFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const once=(text,old,next)=>{
 const first=text.indexOf(old);
 if(first<0||text.indexOf(old,first+old.length)>=0)throw Error('Staging city marker changed: '+old);
 return text.slice(0,first)+next+text.slice(first+old.length);
};

// Each actual building is still selected with its own original collision/hit
// detection. Only test-street encounter markers that can steal a tap are hidden;
// every encounter stays in its native roster and keeps the original character.
export function isStreetBlocker(parts,doors){
 return parts.some(a=>a.width>0&&a.height>0&&doors.some(b=>{
  if(!(b.width>0&&b.height>0))return false;
  const w=Math.min(a.right,b.right)-Math.max(a.left,b.left);
  const h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
  return w>=3&&h>=3&&w*h>=Math.min(96,a.width*a.height*.14);
 }));
}
function mountStreetPriority(){
 if(window.__eclissiStageStorage!==true)return;
 const stage=document.querySelector('#stage'),structures=document.querySelector('#strutture'),people=document.querySelector('#personaggi');
 if(!stage||!structures||!people)return;
 let frame=0;
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(refresh);};
 function refresh(){
  frame=0;
  // The Fulmine masks derive from the individual .edificio image bounding
  // boxes; the generic towns bind their entrance to each .edificio button.
  const doors=[...structures.querySelectorAll('.edificio[data-edificio]')].map(e=>e.getBoundingClientRect());
  if(!doors.some(r=>r.width>0&&r.height>0))return;
  for(const node of people.querySelectorAll('button.persona')){
   const parts=[node,...node.querySelectorAll('.stemma,.stemma-sfida,.area-figura')].map(e=>e.getBoundingClientRect());
   const hides=isStreetBlocker(parts,doors);
   node.toggleAttribute('data-blocca-passaggio',hides);
   node.inert=hides;
  }
 }
 const watched=new MutationObserver(schedule);
 [structures,people].forEach(node=>watched.observe(node,{childList:true,subtree:true}));
 watched.observe(stage,{attributes:true,attributeFilter:['hidden']});
 stage.addEventListener('load',schedule,true);
 if(typeof ResizeObserver==='function')new ResizeObserver(schedule).observe(stage);
 addEventListener('resize',schedule);schedule();
}

export function patchStreetHtml(src){
 if(!src.includes('data-stage="eclissi-officine"'))throw Error('Expected native staging city');
 src=src.replace('<style>#personaggi button.persona{display:none!important}</style>','');
 const css='<style>#personaggi button.persona[data-blocca-passaggio],#personaggi button.persona[data-blocca-passaggio] *{visibility:hidden!important;pointer-events:none!important}</style>';
 src=once(src,'</head>',css+'</head>');
 return once(src,'</body>','<script>'+isStreetBlocker.toString()+';('+mountStreetPriority.toString()+')();</script></body>');
}
export function patchGeneric(src){
 src=once(src,"arena||(it.role==='shop'&&done)||(it.role==='workshop'&&officinaStage?.staged)?'enter'","arena||(it.role==='shop'&&(done||officinaStage?.staged))||(it.role==='workshop'&&officinaStage?.staged)?'enter'");
 src=once(src,"if(it.role==='shop'&&restored.has(it.id)){","if(it.role==='shop'&&(restored.has(it.id)||officinaStage?.staged)){");
 src=once(src,"if(it.role==='locks'&&isRestored){","if(it.role==='locks'&&(isRestored||officinaStage?.staged)){");
 src=once(src,"if(it.role==='shop')text(body,'Restaura lo Shop per sbloccare il mercato di '+cfg.element+'. Gli acquisti usano i crediti prodotti dalla centrale locale.');","if(it.role==='shop')text(body,officinaStage?.staged?'Nel collaudo il mercato è accessibile subito, e il restauro resta disponibile.':'Restaura lo Shop per sbloccare il mercato di '+cfg.element+'. Gli acquisti usano i crediti prodotti dalla centrale locale.');");
 return src;
}
export function patchFulmine(src){
 src=once(src,"(sel==='hangar'&&officinaStage?.staged)){","(['hangar','shop','serrature','recupero'].includes(sel)&&officinaStage?.staged)){");
 src=once(src,"R.apriBotola(stato,n))render()","R.apriBotola(stato,n,officinaStage?.staged===true))render()");
 return src;
}
export function patchRules(src){
 return once(src,"function apriBotola(s,k){if(!s.riparati.has('serrature')||","function apriBotola(s,k,stage=false){if((!stage&&!s.riparati.has('serrature'))||");
}
export function patchEconomy(src){
 if(!src.includes('if(root.__eclissiStageStorage!==true)return;'))throw Error('Expected isolated city economy');
 // Sandbox can spend before rebuilding the central and exercises the same
 // quote→revision→receipt path. Restoring things is still a separate action.
 src=once(src,'if(!s.level||s.revision!==revision)return null;','if(s.revision!==revision)return null;');
 src=once(src,"   if(!s.level)return result(false,'inactive');\n   if(kind!=='pack'","   if(kind!=='pack'");
 return once(src,"   if(!s.level)return result(false,'inactive');\n   return result(true);","   return result(true);");
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=resolve(process.argv[2]||'.');
 if(!/stag|collaud/i.test(basename(root)))throw Error('Use staging output only');
 const patches=new Map([['fulmine/index.html',patchStreetHtml],['campagna/territorio.html',patchStreetHtml],['campagna/territorio.js',patchGeneric],['fulmine/prova.js',patchFulmine],['fulmine/regole.js',patchRules],['campagna/economia.js',patchEconomy]]);
 const output=new Map();
 for(const [name,patch] of patches)output.set(join(root,name),patch(await readFile(join(root,name),'utf8')));
 for(const [path,value] of output)await writeFile(path,value);
 console.log('Staging: actual city doors, optional street blockers, early markets and local actions; original restorations remain.');
}
