import fs from 'node:fs/promises';
import {resolve,dirname,join,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(process.argv[2]||'.');
if(!/stag|collaud/i.test(basename(root)))throw Error('Use staging output only');
const here=join(dirname(fileURLToPath(import.meta.url)),'fuoco');
const town=join(root,'campagna/citta/fuoco');
const config=join(town,'city.json');
const meta=JSON.parse(await fs.readFile(config,'utf8'));
const w=meta.landmarks.find(x=>x.id==='workshop');
if(!w||!w.volume?.states?.ruin)throw Error('Official Fuoco facade anchors unavailable');
const sides=JSON.parse(await fs.readFile(join(here,'planes.json'),'utf8'));
const shadow=w.volume.states[1].find(x=>x.ground);
if(!shadow||w.volume.w!==406||w.volume.h!==355||sides.length!==3)throw Error('Official layered dimensions changed');
w.restoredArt='art/workshop-termica.webp';
w.volume.states[1]=[shadow,...sides];
for(const filename of await fs.readdir(here)){
 if(filename.endsWith('.webp'))await fs.copyFile(join(here,filename),join(town,'art',filename));
}
await fs.writeFile(config,JSON.stringify(meta));

const engine=join(root,'campagna','territorio.js');
const code=await fs.readFile(engine,'utf8');
const selector="if(id===slug&&/^art\\/[a-zA-Z0-9_/-]+\\.webp$/.test(file))";
if(!code.includes(selector))throw Error('Missing official art router');
await fs.writeFile(engine,code.replace(selector,"if(id==='fuoco'&&slug==='fuoco'&&/^art\\/workshop-termica(?:-[a-z]+)?\\.webp$/.test(file))return u.href;\n     "+selector));
