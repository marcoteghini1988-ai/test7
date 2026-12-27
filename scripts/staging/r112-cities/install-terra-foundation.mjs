import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import {spawnSync} from 'node:child_process';
const root=path.resolve(process.argv[2]||'');if(process.env.ECLISSI_STAGE_ONLY!=='1'||!/stag|collaud|fixture/i.test(path.basename(root)))throw Error('R112 Terra foundation stage-only');
const input=path.resolve(process.argv[3]||new URL('./terra-foundation.png',import.meta.url).pathname);assert(fs.existsSync(input),'Authored transparent Terra buttress missing');
const dst=path.join(root,'campagna/citta/terra/art/fondazione-r112.webp');fs.mkdirSync(path.dirname(dst),{recursive:true});
const p=spawnSync('python3',['-c',`from PIL import Image
import sys
im=Image.open(sys.argv[1]).convert('RGBA')
assert im.size==(1774,887), im.size
alpha=im.getchannel('A'); bbox=alpha.point(lambda x:255 if x>22 else 0).getbbox(); assert bbox
im=im.crop(bbox); im.thumbnail((680,340), Image.Resampling.LANCZOS)
im.save(sys.argv[2], 'WEBP', quality=92, method=6, alpha_quality=100)
print('Terra buttress: ', im.size)`,input,dst],{encoding:'utf8'});assert.equal(p.status,0,p.stderr);assert(fs.statSync(dst).size>5000);
const ts=path.join(root,'campagna/territorio.js');let s=fs.readFileSync(ts,'utf8');const old='await imageReady(backdrop,cfg.background);';assert.equal(s.split(old).length,2,'R112 Terra stage backdrop anchor');
const add=`await imageReady(backdrop,cfg.background);
     if(slug==='terra'&&window.__eclissiStageStorage===true){
       // Authored transparent rocky buttress directly below the existing timber
       // terrace. Original slate/copper rock, bridge, stairway and all volumes stay fixed.
       const support=document.createElement('img');support.id='terra-foundation-r112';support.alt='';support.draggable=false;support.setAttribute('aria-hidden','true');
       Object.assign(support.style,{position:'absolute',left:'1.4%',top:'66.2%',width:'32.4%',height:'auto',zIndex:'1',pointerEvents:'none',maskImage:'linear-gradient(to bottom, #000 0%, #000 90%, transparent 100%)'});
       support.onerror=()=>support.remove();support.src=new URL('./citta/terra/art/fondazione-r112.webp',location.href).href;stage.insertBefore(support,layer);
     }`;
s=s.replace(old,add);fs.writeFileSync(ts,s);console.log(p.stdout.trim(),fs.statSync(dst).size+' bytes. No map/encounter coordinates changed.');
