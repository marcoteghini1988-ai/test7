import {readFile,copyFile,writeFile,access} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1'&&process.env.STAGE_NATIVE_UNLOCKS!=='1')throw Error('Solo nel gioco di collaudo.');
const dir=join(resolve(process.argv[2]||'.'),'src','overhaul');
const jsx=join(dir,'StageHomeGuide.jsx');
const asset=new URL('./album-finestra.webp',import.meta.url), css=new URL('./finestra.css',import.meta.url);
await Promise.all([access(asset),access(css)]);
let s=await readFile(jsx,'utf8');
if(s.includes('stage-biblioteca-finestra.css'))throw Error('Biblioteca già modificata');
const one=(before,after)=>{if(s.split(before).length!==2)throw Error('Biblioteca: '+before.slice(0,120));s=s.replace(before,after);};
one("import './StageHomeGuide.css';","import './StageHomeGuide.css';\nimport './stage-biblioteca-finestra.css';");
one("work:'riordina gli album'","work:'osserva il lago'");
one(" const [libraryState,setLibraryState]=useState({selected:false,book:false,inspection:false});"," const [libraryState,setLibraryState]=useState({selected:false,book:false,inspection:false});\n const [libraryWindow,setLibraryWindow]=useState(null);");
one("   const scene=document.querySelector('.rr-scene.gallery');","   const scene=document.querySelector('.rr-scene.gallery');\n   setLibraryWindow(scene?.querySelector('.g-environment')??null);");
const from=s.indexOf('  <button className="shg-resident" type="button"');
const to=s.indexOf('  </button>',from)+'  </button>'.length;
if(from<0||to<from)throw Error('Manca controllo della guida');
const original=s.slice(from,to);
let variant=original
 .replace('className="shg-resident"','className="shg-resident shg-lookout"')
 .replace('aria-expanded={!!copy}', 'aria-expanded={!!copy} disabled={bookView}')
 .replace(/   <img className="shg-pose-a"[^\n]*\n[^\n]*\n/,`   <img src={path('album','finestra')} alt="" draggable="false"/>\n`);
if(!variant.includes("path('album','finestra')"))throw Error('Manca immagine residente');
s=s.slice(0,from)+`  {room==='album'?(libraryWindow&&createPortal(\n${variant},libraryWindow)):\n${original}}\n`+s.slice(to);
one("const poseA=path(room,'a'),poseB=path(room,'b');","const poseA=path(room,'a'),poseB=room==='album'?null:path(room,'b');");
await Promise.all([
 writeFile(jsx,s),copyFile(asset,join(dir,'residenti','album-finestra.webp')),copyFile(css,join(dir,'stage-biblioteca-finestra.css'))
]);
