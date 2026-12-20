import {readFile,mkdir,copyFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const dir=join(resolve(process.argv[2]||'.'),'fulmine','residenti');
const js=join(dir,'scene.js'),css=join(dir,'scene.css');
let s=await readFile(js,'utf8');
const use=(a,b)=>{if(s.split(a).length!==2)throw Error('Gesto Voltèra: '+a.slice(0,120));s=s.replace(a,b);};
const patch=await readFile(new URL('./layout.js',import.meta.url),'utf8');
use('function setUp(host,doc,conf){',patch+'\nfunction setUp(host,doc,conf){');
use(" character.append(first,second);"," character.append(first,second);\n const contact=contactFor(id,wrap,host,doc,character,second);");
use(" wrap.append(character,speech);"," wrap.append(character,speech);"); // Detect native layout drift; no replacing handlers.
use('const container=(anchor?host.querySelector(anchor):null)||host;','contact?.visibility();\n  const container=(contact?.anchor()||(anchor?host.querySelector(anchor):null))||host;');
use('const height=Math.max(42,Math.min(box.height*.29,target.height*targetHeight));','const [cx,cy,ch]=contact?.layout||[fx,fy,targetHeight];\n  const height=Math.max(42,Math.min(box.height*.29,target.height*ch));');
use('target.width*fx','target.width*cx');
use('target.height*fy','target.height*cy');
use("wrap.style.setProperty('--h',height+'px');","wrap.style.setProperty('--h',height+'px');\n  contact?.size(height);");
use("first.addEventListener('load',layout,{once:true});update();wrap.hidden=false;layout();","first.addEventListener('load',layout,{once:true});update();wrap.hidden=false;layout();\n contact?.watch(layout);");
use('observer.disconnect();wrap.remove();','observer.disconnect();contact?.clean();wrap.remove();');
await mkdir(join(dir,'arte'),{recursive:true});
await Promise.all([
 writeFile(js,s),writeFile(css,(await readFile(css,'utf8'))+'\n'+await readFile(new URL('./contatto.css',import.meta.url),'utf8')),
 ...['serrature','decisioni','shop','arena'].map(id=>copyFile(new URL('./props/'+id+'.webp',import.meta.url),join(dir,'arte','postazione-'+id+'.webp')))
]);
