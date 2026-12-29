#!/usr/bin/env node
// Apply only the R171 semantic HTML/source anchors to a fresh dist-stage tree.
// Copy r171-visual-gate.js exact reviewed blob before running. Never replace
// the compiled React bundle, any art, or another agent's scene source.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';import assert from 'node:assert/strict';
const root=resolve(process.argv[2]||'dist-stage');
const read=f=>readFileSync(resolve(root,f),'utf8'),write=(f,s)=>writeFileSync(resolve(root,f),s);
function replaceOnce(f,a,b){let s=read(f);if(s.includes(b))return;assert.equal(s.split(a).length,2,'R171 anchor changed: '+f);write(f,s.replace(a,b));}
assert.ok(existsSync(resolve(root,'r171-visual-gate.js')),'copy exact verified gate runtime first');
for(const [f,url] of [['index.html','./r171-visual-gate.js'],['campagna/territorio.html','../r171-visual-gate.js'],['fulmine/index.html','../r171-visual-gate.js']]){
 const s=read(f);if(!s.includes('data-r171-visual-commit'))replaceOnce(f,'</head>','<script data-r171-visual-commit src="'+url+'"></script>\n</head>');
}
replaceOnce('campagna/loggia/loggia.js',"through.onclick=()=>{if(!pending&&cleared>index&&index<2){load(index+1);actor.focus({preventScroll:true});}};","through.onclick=async()=>{if(pending||cleared<=index||index>=2||through.disabled||closed)return;const next=index+1;through.disabled=true;const assets=['sala-'+(next+1),reduce.matches?'custode-'+(next+1):'r163-custode-'+(next+1)+'-motion'];try{await Promise.all(assets.map(name=>{const im=new Image();im.src=url(name);return im.decode();}));if(closed||index+1!==next)return;load(next);actor.focus({preventScroll:true});}catch{if(!closed){note='La sala successiva non è ancora pronta: riprova.';render();}}finally{through.disabled=false;}};");
replaceOnce('world2475/scripts/overhaul/helios-home.html',"  // The embedded Hangar has its own workshop. Never render the old 3D room.\n  if(pending==='shop'){","  // R171: native Arena is rendered by the parent. Never start the obsolete 3D opening.\n  if(pending==='arena'){\n   event.stopImmediatePropagation();pending=null;\n   window.parent.postMessage({type:'eclissi:open-building',building:'arena'},location.origin);\n   return;\n  }\n  // The embedded Hangar has its own workshop. Never render the old 3D room.\n  if(pending==='shop'){");
const map=JSON.parse(read('asset-map.json'));map.paths['r171-visual-gate.js']='text/javascript';write('asset-map.json',JSON.stringify(map));console.log('R171 visual gate semantic anchors applied');
