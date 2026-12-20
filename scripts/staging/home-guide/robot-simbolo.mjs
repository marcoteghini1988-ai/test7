import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const file=resolve(process.argv[2]||'.','src/overhaul/LibraryRoom.jsx');
let src=await readFile(file,'utf8');
const one=(before,after)=>{
 if(src.split(before).length!==2)throw Error('Biblioteca: aggancio non univoco: '+before);
 src=src.replace(before,after);
};
one("import './LibraryRoom.css';","import {ROBOT_ATTACK_ICON} from '../robotAttackArt.js';\nimport './LibraryRoom.css';");
one(' "Robot Attack": "type-robot.png",','');
if(!src.includes('const roomArt='))throw Error('Base grafica Biblioteca mancante');
one('function FloorMechanism(', "const albumSymbol=label=>label==='Robot Attack'?ROBOT_ATTACK_ICON:symbols[label]?roomArt+symbols[label]:null;\nfunction FloorMechanism(");
one('!final&&symbols[label]&&','!final&&albumSymbol(label)&&');
one('href={roomArt+symbols[label]}','href={albumSymbol(label)}');
one('symbols[x.key]?<img alt="" src={roomArt+symbols[x.key]}/>','albumSymbol(x.key)?<img alt="" src={albumSymbol(x.key)}/>');
await writeFile(file,src);
