import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const p=join(resolve(process.argv[2]||'.'),'src','overhaul','ArenaOrbit.jsx');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Ingressi arena: '+a);return s.replace(a,b);};
let s=await readFile(p,'utf8');
s=one(s,'const actorOffsets={normal:464,wagers:154,arenas:451,daily:453,elite:444};',
 'const actorOffsets={normal:408,wagers:186,arenas:409,daily:405,elite:407};');
s=one(s,'floorY=bottom+12*unit;','floorY=bottom+35*unit;');
s=one(s,'const height=108*unit,width=76,ratio=', 'const height=122*unit,width=84,ratio=');
await writeFile(p,s);
