import {mkdir,writeFile,readFile,readdir,stat} from 'node:fs/promises';
import {resolve,join,relative} from 'node:path';

const BASE='/test7/collaudo-gioco/';
const [mode,dir,ref,folderArg]=process.argv.slice(2);
if(!['manifest','bootstrap'].includes(mode)||!dir)throw Error('Usage: remote-bootstrap.mjs manifest <artifact> OR bootstrap <pages-staging> <remote artifact Git commit SHA> [tree folder]');
const root=resolve(dir),folder=folderArg||'dist-stage';
const mime={
 '.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.mjs':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
 '.json':'application/json; charset=utf-8','.map':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.webmanifest':'application/manifest+json',
 '.wasm':'application/wasm','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.avif':'image/avif','.gif':'image/gif',
 '.ico':'image/x-icon','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.otf':'font/otf','.glb':'model/gltf-binary','.gltf':'model/gltf+json',
 '.mp4':'video/mp4','.webm':'video/webm','.ogg':'audio/ogg','.mp3':'audio/mpeg','.wav':'audio/wav'
};

if(mode==='manifest'){
 const index=await readFile(join(root,'index.html'),'utf8');
 if(!index.includes(BASE+'__collaudo-storage.js')||!index.includes('type="module"'))throw Error('Run STAGE_REMOTE_PACK=1 postbuild first'); 
 const paths={};
 let bytes=0;
 const rawShared=JSON.parse(await readFile(join(root,'__collaudo-shared.json'),'utf8'));
 const shared={};
 for(const [rel,url] of Object.entries(rawShared)){
  if(typeof url!=='string'||!url.startsWith('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/')||
   !/^[a-f0-9]{40}$/.test(url.split('/')[5]||'')||url!==url.split('/').slice(0,6).join('/')+'/public/'+rel.split('/').map(encodeURIComponent).join('/'))
   throw Error('Not pinned to approved public binary: '+rel);
  const type=mime[/\.([a-z0-9]+)$/i.exec(rel)?.[0]?.toLowerCase()];
  if(!type||!type.match(/^(?:image|video|audio|model|font)\//))throw Error('Invalid shared binary MIME: '+rel);
  shared[rel]=[url,type];
 }
 async function list(dir){
  for(const entry of await readdir(dir,{withFileTypes:true})){
   const current=join(dir,entry.name);
   if(entry.isDirectory()){await list(current);continue;}
   if(!entry.isFile()||entry.name.startsWith('.')||['asset-map.json','__collaudo-shared.json'].includes(entry.name))continue;
   const rel=relative(root,current);if(rel.split('/').some(part=>['.','..'].includes(part)))throw Error('Unsafe path '+rel);
   const length=(await stat(current)).size;
   if(length>=100_000_000)throw Error('GitHub file size limit: '+rel);
   bytes+=length;
   paths[rel]=mime[/\.([a-z0-9]+)$/i.exec(rel)?.[0]?.toLowerCase()]||'application/octet-stream';
  }
 }
 await list(root);
 if(!paths['index.html']||!paths['campagna/territorio.html']||!paths['fulmine/index.html']||!paths['__collaudo-storage.js'])throw Error('Not a complete game artifact');
 paths['gioco.html']='text/html; charset=utf-8';
 await writeFile(join(root,'asset-map.json'),JSON.stringify({paths,shared}));
 console.log('remote files:',Object.keys(paths).length,'bytes:',bytes,'production binaries:',Object.keys(shared).length);
}else{
 if(!/^[a-f0-9]{40}$/.test(ref||'')||!/^[-a-zA-Z0-9_.]+(?:\/[-a-zA-Z0-9_.]+)*$/.test(folder)||folder.split('/').some(x=>x==='.'||x==='..'))throw Error('Specify exact staging asset Git commit SHA and safe folder');
 const raw='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+ref+'/'+folder+'/';
 await mkdir(root,{recursive:true});
 const worker=`'use strict';
const PREFIX=${JSON.stringify(BASE)}, RAW=${JSON.stringify(raw)};
const load=()=>fetch(RAW+'asset-map.json',{mode:'cors',credentials:'omit',cache:'force-cache'}).then(async r=>{if(!r.ok)throw Error('Catalogo '+r.status);const m=await r.json();if(!m?.paths||!Object.hasOwn(m.paths,'gioco.html'))throw Error('Catalogo non valido');return m;});
let stored;
const catalog=()=>stored||=(load().catch(error=>{stored=null;throw error;}));
self.addEventListener('install',e=>e.waitUntil(catalog().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(!['GET','HEAD'].includes(req.method)||u.origin!==self.location.origin||!u.pathname.startsWith(PREFIX))return;
 let path;
 try{path=u.pathname.slice(PREFIX.length).split('/').map(decodeURIComponent).join('/');}catch{return;}
 if(!path||path==='index.html'||(path==='stage-worker.js'||/^stage-worker-[a-f0-9]{40}\\.js$/.test(path))||path.includes('\\\\')||path.split('/').some(part=>part==='.'||part==='..'))return;
 if(path.endsWith('/'))path+='index.html';
 event.respondWith((async()=>{
  try{
   const m=await catalog();const headers=new Headers();
   if(req.headers.has('Range'))headers.set('Range',req.headers.get('Range'));
   const remote=path.split('/').map(encodeURIComponent).join('/');
   const [shared,sharedMime]=Object.hasOwn(m.shared,path)?m.shared[path]:[];
   const immutable=typeof shared==='string'&&shared.startsWith('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/')&&
    /^[a-f0-9]{40}$/.test(shared.split('/')[5]||'')&&shared===shared.split('/').slice(0,6).join('/')+'/public/'+remote;
   if(!Object.hasOwn(m.paths,path)&&!immutable)return new Response('File non disponibile',{status:404});
   const source=await fetch(immutable?shared:RAW+(path==='gioco.html'?'index.html':remote),{method:req.method,mode:'cors',credentials:'omit',headers,cache:'force-cache'});
   if(!source.ok)return new Response('File non disponibile',{status:source.status});
   const out=new Headers({'Content-Type':immutable?sharedMime:m.paths[path],'X-Content-Type-Options':'nosniff'});
   for(const key of ['Accept-Ranges','Content-Range'])if(source.headers.has(key))out.set(key,source.headers.get(key));
   return new Response(req.method==='HEAD'?null:source.body,{status:source.status,headers:out});
  }catch{return new Response('Il collaudo non è riuscito a caricare questa risorsa.',{status:503});}
 })());
});
`;
 const boot=`<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Eclissi Stellare · Collaudo</title><style>body{background:#121c22;color:white;font:16px system-ui;margin:2em}</style></head><body><p id="status">Avvio di Eclissi Stellare…</p><script>
 (async()=>{
 const status=document.getElementById('status');
 try{
  if(!navigator.serviceWorker)throw Error();
  const expected = new URL('./stage-worker-${ref}.js',location.href).href;
  const sw = navigator.serviceWorker;
  await sw.register(expected,{scope:'./',updateViaCache:'none'});
  await new Promise((ready,fail)=>{
   const timeout=setTimeout(()=>{sw.removeEventListener('controllerchange',check);fail(Error('Timeout'));},24000);
   function check(){
    if(sw.controller?.scriptURL!==expected)return;
    clearTimeout(timeout);sw.removeEventListener('controllerchange',check);ready();
   }
   sw.addEventListener('controllerchange',check);
   check();
  });
  const entry = new URLSearchParams(location.search).has('demoValigia') ? './valigia3d/index.html' : './gioco.html';
  location.replace(entry+location.search+location.hash);
 }catch{status.textContent='Non riesco ad avviare il collaudo. Ricarica la pagina o prova un altro browser.';}
 })();</script></body></html>`;
 await writeFile(join(root,'index.html'),boot);
 await writeFile(join(root,'stage-worker.js'),worker); // Older loader compatibility.
 await writeFile(join(root,'stage-worker-'+ref+'.js'),worker);
 console.log('Pages bootstrap only:',Buffer.byteLength(boot)+Buffer.byteLength(worker),'bytes');
}

