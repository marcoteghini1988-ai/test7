import fs from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
if(process.env.ECLISSI_STAGE_ONLY!=='1'||!process.argv[2])throw Error('Use only on staging source: ECLISSI_STAGE_ONLY=1 node integra.mjs <source checkout>');
const here=dirname(fileURLToPath(import.meta.url)), dst=resolve(process.argv[2],'src/overhaul');
function get(file){return fs.readFileSync(join(dst,file),'utf8');}
function update(content,from,to){
 if(content.split(from).length!==2)throw Error('Missing/ambiguous native Cripta anchor: '+from);
 return content.replace(from,()=>to);
}
const oldGallery=get('cryptGallery.js'), oldLab=get('CryptLab.jsx'), oldGuide=get('StageHomeGuide.jsx');
const gallery=update(update(update(update(update(oldGallery,
 "import * as T from 'three';","import * as T from 'three';\nimport {curator} from './StageCryptCurator.js';"),
 ' const bays=[],z=-radius;',' const keeper=globalThis.__eclissiStageStorage===true?curator(hall,camera,shadeAt,()=>{dirty=true}):null;\n const bays=[],z=-radius;'),
 '  if(!dirty||!current||!loaded||!sized||gl.isContextLost())return;',
 '  const keepAnimating=keeper&&!reduce.matches&&!document.hidden&&now-lastKeeps>=62;\n  if((!dirty&&!keepAnimating)||!current||!loaded||!sized||gl.isContextLost())return;'),
 '  renderer.render(scene,camera);',
 "  if(keeper){lastKeeps=now;scene.updateMatrixWorld(true);keeper.update(now,position,zoom,reveal,reduce.matches);\n   const placement=keeper.snapshot();if(placement)canvas.dataset.curator=placement.map(n=>n.toFixed(3)).join(',');else delete canvas.dataset.curator;\n  }\n  renderer.render(scene,camera);"),
 ' return {sync(state){',
 ' return {custodianHit:(x,y)=>keeper?.hit(x,y,canvas),sync(state){');
const finalGallery=update(update(gallery,' let entered,previous;',' let entered,previous,lastKeeps=0;'),
 '  dispose(scene);renderer.dispose();','  keeper?.dispose();dispose(scene);renderer.dispose();');
const lab=update(update(oldLab,
 '   if(!cancel&&Math.hypot(dx,dy)<9&&Math.abs(x-.5)<.25',
 '   if(!cancel&&Math.hypot(dx,dy)<9&&engine.current?.custodianHit?.(e.clientX,e.clientY)){\n    window.dispatchEvent(new Event(\'eclissi:crypt-curator\'));return;\n   }\n   if(!cancel&&Math.hypot(dx,dy)<9&&Math.abs(x-.5)<.25'),
 "   if(e.key==='Enter'&&!e.repeat)toggle();",
 "   if(e.key==='Enter'&&!e.repeat)toggle();\n   if(!e.repeat&&e.key.toLowerCase()==='i'&&globalThis.__eclissiStageStorage===true){window.dispatchEvent(new Event('eclissi:crypt-curator'));}");
let guide=update(oldGuide,' const bookView=',
 " useEffect(()=>{\n  if(room!=='crypt')return;\n  const talk=()=>{if(!first)setHelp(v=>!v);};\n  window.addEventListener('eclissi:crypt-curator',talk);\n  return()=>window.removeEventListener('eclissi:crypt-curator',talk);\n },[room,first]);\n const bookView=");
const css=get('StageHomeGuide.css')+'\n/* Cripta custode vive nel renderer nativo, non nella UI. */\n.shg-residents[data-room=crypt] > .shg-resident{display:none!important}\n';
for(const [file,out] of Object.entries({'cryptGallery.js':finalGallery,'CryptLab.jsx':lab,'StageHomeGuide.jsx':guide,'StageHomeGuide.css':css})){
 fs.writeFileSync(join(dst,file),out);
}
fs.copyFileSync(join(here,'custode.js'),join(dst,'StageCryptCurator.js'));
