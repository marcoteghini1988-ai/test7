import {readFile,writeFile,copyFile,access} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo build di collaudo.');
const room=join(resolve(process.argv[2]||'.'),'fulmine','torre');
const js=join(room,'scene.js'),css=join(room,'scene.css');
const artfile=new URL('./baule-vetta.webp',import.meta.url);
await access(artfile);
let s=await readFile(js,'utf8');
const one=(before,after)=>{if(s.split(before).length!==2)throw Error('Torre: '+before.slice(0,125));s=s.replace(before,after);};
one(' const stamp=create(\'div\',\'tf-stamp\');',` // Physical rooftop chest, deliberately closed with no inventory or payout.
 const chest=button('tf-baule-vetta','Esamina il forziere dei protettori');
 chest.append(art('baule-vetta',''));
 chest.setAttribute('aria-expanded','false');
 floors[3].append(chest);
 const inspect=create('section','fa-speech tf-vignetta tf-baule-vignetta');
 inspect.hidden=true;inspect.setAttribute('aria-label','Forziere dei protettori');
 const chestPreview=art('baule-vetta','fa-speech-portrait tf-baule-anteprima');
 const details=create('div','fa-speech-copy');
 const endInspect=button('fa-speech-next tf-avanti jade-key','Chiudi l’esame del forziere','Chiudi');
 details.append(create('h3','','Forziere dei protettori'),
  create('p','fa-quote','I tre custodi vegliano su questo baule. Il sigillo è ancora intatto.'),endInspect);
 inspect.append(chestPreview,details);el.append(inspect);
 function closeChest(focus=false){
  if(inspect.hidden)return;
  inspect.hidden=true;chest.setAttribute('aria-expanded','false');
  listen.hidden=speechOpen||!rooms[floor].keeper;
  if(focus)chest.focus({preventScroll:true});
 }
 chest.addEventListener('click',()=>{
  if(ended||inOptic||floor!==3)return;
  if(!inspect.hidden){closeChest();return;}
  setSpeech(false);inspect.hidden=false;listen.hidden=true;chest.setAttribute('aria-expanded','true');
  endInspect.focus({preventScroll:true});
 });
 endInspect.addEventListener('click',()=>closeChest(true));
 const stamp=create('div','tf-stamp');`);
one("  floor=clamp(next,0,rooms.length-1);","  closeChest();\n  floor=clamp(next,0,rooms.length-1);");
one("  inOptic=on;optic.hidden=!on;","  closeChest();\n  inOptic=on;optic.hidden=!on;");
one("function setSpeech(value){speechOpen=value;", "function setSpeech(value){if(value)closeChest();speechOpen=value;");
if(s.includes("inOptic?setOptic(false):close();return;"))one("inOptic?setOptic(false):close();return;", "if(!inspect.hidden)closeChest(true);else inOptic?setOptic(false):close();return;");
const style=await readFile(new URL('./torre-baule.css',import.meta.url),'utf8');
await Promise.all([writeFile(js,s),writeFile(css,(await readFile(css,'utf8'))+'\n'+style),copyFile(artfile,join(room,'baule-vetta.webp'))]);
