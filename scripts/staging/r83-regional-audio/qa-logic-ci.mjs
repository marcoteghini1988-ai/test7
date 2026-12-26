import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {createHash} from 'node:crypto';
const root=process.argv[2];const runtime=fs.readFileSync(path.join(root,'soundscape-r81/runtime.js'),'utf8');const manifest=JSON.parse(fs.readFileSync(new URL('./assets.json',import.meta.url)));
const cities=['fulmine','luce','acqua','ombra','metallo','ghiaccio','vento','fuoco','terra','gravita'];const pre=runtime.slice(runtime.indexOf('const cityNames='),runtime.indexOf('function vis('));const identify=runtime.slice(runtime.indexOf('function identify(){'),runtime.indexOf('function actions(){'));
const visible=(dataset={},extras={})=>({dataset,hasAttribute:k=>false,...extras});
function mode(pathname,search,nodes){const box={location:{pathname,search},URLSearchParams,q:k=>nodes[k]||null,vis:n=>!!n&&!n.hidden};return Array.from(vm.runInNewContext(pre+identify+'identify();',box));}
const same=(args,want)=>assert.deepEqual(mode(...args),want);
for(const c of cities){
 same(['/test7/collaudo-gioco/','?mercatoTerritorio='+c,{'.market-room':visible()}],['shop','r83-'+c+'-shop']);
 const wpath=c==='fulmine'?'/test7/collaudo-gioco/fulmine/officina/index.html':'/test7/collaudo-gioco/collaudo/officine/';
 same([wpath,'?c='+c,{'#inside':visible()}],['workshop','r83-'+c+'-workshop']);
 same([wpath,'?c='+c,{'#inside':visible({r83NativeWorking:'true'})}],['workshop','']);
 same([wpath,'?c='+c,{'#inside':visible({}, {hidden:true})}],['','']);
 let cityPath=c==='fulmine'?'/test7/collaudo-gioco/fulmine/index.html':'/test7/collaudo-gioco/campagna/territorio.html';
 same([cityPath,'?c='+c,{'#app':visible({citta:c}),[c==='fulmine'?'.fa-room[open]':'.arena-elementare-native[open],.arena-luce-native[open]']:visible()}],['arena','r83-'+c+'-arena']);
 if(c==='fulmine')same([cityPath,'',{}],['','']);
 if(c==='fulmine')same([cityPath,'',{'.fc-room[open]':visible()}],['central','']);
 else if(c==='luce')same([cityPath,'?c=luce',{'.luce-plant':visible()}],['central','']);
 else {for(const [phase,want] of [['produzione','r83-'+c+'-central'],['spento','']])same([cityPath,'?c='+c,{'#app':visible({citta:c}),'.cdt-room[open]':visible({city:c,phase})}],['central',want]);}
 if(['terra','ombra'].includes(c))same([cityPath,'?c='+c,{'#app':visible({citta:c,interno:'locks'}),'dialog[open]':visible()}],['locks','r83-'+c+'-special']);
 if(c==='fulmine')same([cityPath,'',{'.fd-room[open]':visible()}],['decision','r83-fulmine-special']);
}
const assetRoot=path.join(root,'soundscape-r81/assets'),hashes=new Set;for(const [name,m] of Object.entries(manifest)){const filepath=path.join(assetRoot,name+'.ogg');assert(fs.existsSync(filepath));assert(m.peak<=.95&&m.rms>.12&&m.rms<.33);assert(!hashes.has(m.sha256));hashes.add(m.sha256);const b=fs.readFileSync(filepath);assert(b.length>100);assert.equal(b.length,m.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),m.sha256);const ident=b.indexOf(Buffer.from([1,118,111,114,98,105,115]));assert(ident>=0);const rate=b.readUInt32LE(ident+12);assert(rate>0);let off=0,last=0n,eos=false;while(off<b.length){assert(off+27<=b.length);assert.equal(b.toString('ascii',off,off+4),'OggS');const n=b[off+26],end=off+27+n;assert(end<=b.length);let bytes=0;for(let i=off+27;i<end;i++)bytes+=b[i];const g=b.readBigUInt64LE(off+6);if(g!==0xffffffffffffffffn)last=g;eos=Boolean(b[off+5]&4);off=end+bytes;}assert.equal(off,b.length);assert(eos);const duration=Number(last)/rate;assert(Math.abs(duration-16)<.06);}
assert.equal(hashes.size,41);console.log('PASS 10 shops, 10 arenas, 10 workshop idle/working/exit, 8 central running/off, native Fulmine/Luce retained, 3 special; 41 distinct original Ogg loops validated. Route/state fixtures; no audible native browser test.');
