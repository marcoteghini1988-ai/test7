import {readdir,readFile,writeFile,copyFile,stat,unlink} from 'node:fs/promises';
import {resolve,dirname,join,relative} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const root=resolve(process.argv[2]||'dist-release'),base=process.argv[3]||'/test7-collaudo/';
if(!/^\/(?:[a-z\d][a-z\d-]*\/){1,2}$/.test(base)||base==='/test7/')throw Error('Use a dedicated staging Pages base');
const index=await readFile(join(root,'index.html'),'utf8');
if(!index.includes(base)||!/script[^>]+type="module"/i.test(index))throw Error('Build the real release with VITE_PUBLIC_BASE='+base);
const remoteMode=process.env.STAGE_REMOTE_PACK==='1';
const publicDir=process.env.STAGE_OFFICIAL_PUBLIC&&resolve(process.env.STAGE_OFFICIAL_PUBLIC);
const officialSha=process.env.STAGE_OFFICIAL_SHA;
if(remoteMode&&publicDir&&!/^[a-f0-9]{40}$/.test(officialSha||''))throw Error('An immutable official SHA is required when sharing raw assets');
const baseline=remoteMode?publicDir:process.argv[4]&&resolve(process.argv[4]);
const shared={};
const unchanged=(left,right)=>createHash('sha256').update(left).digest('hex')===createHash('sha256').update(right).digest('hex');
let saved=0;
const hook='<script src="'+base+'__collaudo-storage.js"></script>';
await copyFile(join(here,'storage.js'),join(root,'__collaudo-storage.js'));
let htmlCount=0, size=0;
async function walk(dir){
 for(const node of await readdir(dir,{withFileTypes:true})){
  const path=join(dir,node.name);if(node.isDirectory()){await walk(path);continue;}
  const bytes=(await stat(path)).size;
  if(baseline&&/\.(?:png|webp|jpe?g|avif|gif|gltf|glb|mp3|wav|woff2?|ttf|webm|mp4)$/i.test(node.name)){
   const rel=relative(root,path);
   const other=await readFile(join(baseline,rel)).catch(error=>{if(error.code!=='ENOENT')throw error;});
   if(other&&other.length===bytes&&unchanged(await readFile(path),other)){
    await unlink(path);
    shared[rel]=remoteMode?'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+officialSha+'/public/'+rel.split('/').map(encodeURIComponent).join('/'):'/test7/'+rel;
    saved+=bytes;continue;
   }
  }
  size+=bytes;
  if(!/\.(?:html?|js|css)$/.test(node.name)||node.name==='__collaudo-storage.js')continue;
  const src=await readFile(path,'utf8');
  let next=src.replace(/(?<![\w/.:])\/test7\//g,(match,offset)=>src.startsWith(base,offset)?match:base);
  if(/\.html?$/.test(node.name)&&/<script\b/i.test(next)){
   const head=next.match(/<head\b[^>]*>/i)||next.match(/<html\b[^>]*>/i);if(!head)throw Error('No safe place for the storage hook: '+path);
   if(next.includes(hook))throw Error('Already processed '+path);
   next=next.replace(head[0],head[0]+hook);htmlCount++;
  }
  if(src!==next)await writeFile(path,next);
 }
}
await walk(root);
if(htmlCount<3)throw Error('Missing official game entrypoints');
if(remoteMode){
 await writeFile(join(root,'__collaudo-shared.json'),JSON.stringify(shared));
}else if(baseline){
 const direct=join(root,'gioco.html');
 const app=await readFile(join(root,'index.html'),'utf8');
 await writeFile(direct,app);
 await writeFile(join(root,'stage-worker.js'),`const shared=${JSON.stringify(shared)};
 self.addEventListener('install',()=>self.skipWaiting());
 self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
 self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url), scope=new URL(self.registration.scope);
  if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  const path=url.pathname.slice(scope.pathname.length);
  if(!Object.hasOwn(shared,path))return;
  // Maps only explicit, byte-equal static art/sound/model URLs. Never HTML,
  // account data, scripts, storage, network writes or non-staging paths.
  const source=new URL(shared[path]+url.search,scope.origin);event.respondWith(fetch(new Request(source,{credentials:'omit',cache:event.request.cache})));
 });`);
 await writeFile(join(root,'index.html'),`<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gioco di collaudo</title><style>body{background:#121c22;color:white;font:16px system-ui;margin:2em}</style></head><body><p id="status">Avvio del gioco di collaudo…</p><script>
 (async()=>{
 const status=document.getElementById('status');
 try{
  if(!navigator.serviceWorker)throw Error('Assente');
  const registration=await navigator.serviceWorker.register('./stage-worker.js',{scope:'./',updateViaCache:'none'});
  await navigator.serviceWorker.ready;
  if(!navigator.serviceWorker.controller)await new Promise((resolve,reject)=>{
    navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true});
    setTimeout(()=>reject(Error('Timeout')),8000);
   });
  if(!navigator.serviceWorker.controller?.scriptURL.endsWith('/stage-worker.js'))throw Error('Controllo non disponibile');
  location.replace('./gioco.html'+location.search+location.hash);
 }catch(e){status.textContent='Non riesco ad avviare il collaudo in questo browser. Ricarica la pagina o prova Chrome.';}
 })();</script></body></html>`);
}
if(size>1_000_000_000)throw Error('Release exceeds 1 GB: '+size);
await writeFile(join(root,'.nojekyll'),'');
console.log('Staging protected:',htmlCount,'script entry points;',size,'bytes;',saved,'bytes shared;',base);
