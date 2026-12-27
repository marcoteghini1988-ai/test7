import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import {spawnSync} from 'node:child_process';
const root=path.resolve(process.argv[2]||'');if(process.env.ECLISSI_STAGE_ONLY!=='1'||!/stag|collaud|fixture/i.test(path.basename(root)))throw Error('R112 Vento panorama stage-only');
const input=path.resolve(process.argv[3]||new URL('./vento-panorama.png',import.meta.url).pathname);assert(fs.existsSync(input),'Authored Vento panorama blob missing');
const city=path.join(root,'campagna/citta/vento'),config=path.join(city,'city.json'),art='art/citta-r3-22/terrain-panorama-r112.webp';const dst=path.join(city,art);
const d=JSON.parse(fs.readFileSync(config,'utf8'));assert(d.background==='art/citta-r3-22/terrain.webp');assert(d.wideBackground===d.background,'Expected original duplicate Vento panorama');
fs.mkdirSync(path.dirname(dst),{recursive:true});const p=spawnSync('python3',['-c',`from PIL import Image
import sys
im=Image.open(sys.argv[1]).convert('RGB')
w,h=im.size
assert (w,h)==(1672,941), (w,h)
im.save(sys.argv[2], 'WEBP', quality=92, method=6)
print(f'Vento panoramic art: {w}x{h}')`,input,dst],{encoding:'utf8'});assert.equal(p.status,0,p.stderr);assert(fs.statSync(dst).size>50000);d.wideBackground=art;
const ts=path.join(root,'campagna/territorio.js');let s=fs.readFileSync(ts,'utf8');const old="const useWide=(['luce','ghiaccio','ombra'].includes(slug)?luceWide.matches:wide.matches)&&!!cfg.wideBackground";
assert.equal(s.split(old).length,2,'R112 Vento ambient exact anchor');s=s.replace(old,"const useWide=(slug==='vento'?matchMedia('(min-aspect-ratio: 2/3)').matches:['luce','ghiaccio','ombra'].includes(slug)?luceWide.matches:wide.matches)&&!!cfg.wideBackground");
const listen="wide.addEventListener('change',updateAmbient);";assert.equal(s.split(listen).length,2);s=s.replace(listen,"wide.addEventListener('change',updateAmbient);matchMedia('(min-aspect-ratio: 2/3)').addEventListener('change',()=>{if(slug==='vento')updateAmbient()});");
// Only the ambient extension is changed. Portrait, stage geometry, all building assets, hits, and saved IDs are untouched.
fs.writeFileSync(config,JSON.stringify(d,null,2)+'\n');fs.writeFileSync(ts,s);console.log(p.stdout.trim(),fs.statSync(dst).size+' bytes. Center terrain unchanged: '+d.background);
