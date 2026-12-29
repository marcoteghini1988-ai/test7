import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const pin=process.env.R190_SHA;
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
let map;
for(let attempt=0;attempt<7&&!map;attempt++){
 try{const r=await fetch(root+'asset-map.json',{signal:AbortSignal.timeout(20000),cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(j?.paths&&j?.shared)map=j;}catch(e){console.log('manifest retry',attempt+1,String(e));await new Promise(r=>setTimeout(r,700*(attempt+1)));}
}
assert.ok(map,'Pinned manifest unavailable');
const observed=new Set();
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';
 const local=join(dir,'dist-stage',f);if(existsSync(local)&&statSync(local).isFile()){observed.add(f);res.setHeader('content-type',type[extname(f)]||'application/octet-stream');createReadStream(local).pipe(res);return;}
 const remote=map.shared[f]?.[0]||root+f.split('/').map(encodeURIComponent).join('/');
 const mime=map.shared[f]?.[1]||map.paths[f]||type[extname(f)]||'application/octet-stream';
 let rsp;for(let i=0;i<3;i++){rsp=await fetch(remote,{signal:AbortSignal.timeout(30000)}).catch(()=>null);if(rsp?.ok||rsp?.status===404)break}
 if(!rsp?.ok){res.writeHead(rsp?.status||502).end();return}
 const buf=Buffer.from(await rsp.arrayBuffer());observed.add(f);res.setHeader('content-type',mime);res.end(buf)
}catch(e){res.writeHead(502).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-first-run','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'torre80-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const exceptions=[];const inf=new Map();let seq=0;socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''));if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}});const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 async function wait(fn,label,ms=35000){const t=Date.now();while(Date.now()-t<ms){try{const x=await fn();if(x)return x}catch{}await sleep(120)}throw Error('Missing '+label+': '+String(await ev('document.body?.innerText?.slice(0,2000)')))}
 const tap=async(r)=>{assert.ok(r);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
 const point=sel=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e||e.disabled||e.hidden)return null;const r=e.getBoundingClientRect();for(let x=Math.round(Math.max(0,r.left)+5);x<Math.min(innerWidth,r.right)-4;x+=7)for(let y=Math.round(Math.max(0,r.top)+5);y<Math.min(innerHeight,r.bottom)-4;y+=7){let o=document.elementFromPoint(x,y);if(o===e||e.contains(o))return {x,y}}return null})()`);
 const selectTower=()=>ev(`(()=>{const e=document.querySelector('#e-torre');if(!e?.complete||!e.naturalWidth)return null;const r=e.getBoundingClientRect(),c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext('2d');g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(innerHeight-2,r.bottom);y+=4){const at=document.elementFromPoint(x,y);if(at?.closest('button'))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x,y,dist};}return best})()`);
 const center=sel=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();const x=r.x+r.width*.5,y=r.y+r.height*.5;const t=document.elementFromPoint(x,y);return e.contains(t)?{x,y}:null})()`);
 const openConversation=async(i)=>{
  const s='.tf-floor[data-piano="'+i+'"] .tf-presenza',visible=()=>ev("!!document.querySelector('.tf-room .tf-vignetta:not([hidden])')");
  if(await visible())return;
  await tap(await wait(()=>center(s),'center of native actor '+i));await sleep(600);
  if(!await visible()){console.log("Actor touch did not show dialogue, trying native listen center",i);await tap(await wait(()=>center('.tf-listen'),'listen button center'));await sleep(600);}
  assert.equal(await visible(),true,'actual touch opens speech on floor '+i);
 };
 const named=label=>ev(`(()=>{const label=${JSON.stringify(label)};for(const e of document.querySelectorAll('button')){if(![e.innerText?.trim(),e.getAttribute('aria-label')].includes(label))continue;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&e.contains(document.elementFromPoint(x,y))&&!e.disabled)return {x,y}}return null})()`);
 const enter=()=>ev(`(()=>{function locate(root){const e=root.querySelector('button.enter');if(e){const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&!e.hidden&&!e.disabled){let hit=root.elementFromPoint(x,y);if(e===hit||e.contains(hit))return {x,y}}}for(const host of root.querySelectorAll('*'))if(host.shadowRoot){const p=locate(host.shadowRoot);if(p)return p}return null}return locate(document)})()`);


 await send('Page.enable');await send('Runtime.enable');
 const [w,h]=Number(process.env.R190_WIDTH)===720?[720,920]:[393,852];
 await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 const qa=resolve(process.argv[3]||'qa-r195-custodi');mkdirSync(qa,{recursive:true});
 async function shot(n){const z=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(qa,w+'-'+n+'.png'),Buffer.from(z.data,'base64'));}
 async function noTrial(){
  const controls=await ev(`(()=>[...document.querySelectorAll('dialog[open] button')].filter(e=>!e.hidden&&!e.disabled&&e.getClientRects().length&&e.checkVisibility({checkVisibilityCSS:true,checkOpacity:true})&&/^(Sfida|Ripeti prova|Riprova|Rivedi premi)$/.test(e.textContent.trim())).map(e=>e.textContent))()`);
  assert.deepEqual(controls,[]);
 }
 const use=async(sel,name)=>tap(await wait(()=>point(sel),name,60000));
 const ledger=async c=>ev(`(()=>{const s=window.EclissiAnelloCripta.read();return [!!s.fragments?.[${JSON.stringify(c)}],!!s.clues?.['anello-indizio-'+${JSON.stringify(c)}]]})()`);
 // Native map entry and real touch controls for the approved Tower.
 await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'fulmine/index.html'});
 await wait(()=>ev('!!window.VolteraEconomia&&!!window.FulmineTorre?.open'),'native city map');
 const seeded=await ev(`(()=>{const v=window.VolteraEconomia;for(let i=1;i<=9;i++)if(!v.simulate(i,3).ok)return false;return v.simulate('boss',3).ok&&v.snapshot().boss===true})()`);
 assert.equal(seeded,true);
 await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'fulmine/index.html'});
 await wait(()=>ev('window.FulmineDialoghi?.after()===true && !!window.FulmineTorre?.open'),'native city after Soreno');
 await tap(await wait(selectTower,'opaque tower sprite'));await wait(()=>ev('document.querySelector("#app")?.dataset.selezione==="torre"'),'tower selected through city touch');
 await tap(await wait(enter,'native Enter in city'));await wait(()=>ev('!!document.querySelector("dialog.tf-room[open]")'),'tower open');
 const before=await ev('JSON.stringify(window.VolteraEconomia.snapshot().wins)');
 for(let i=0;i<4;i++){
   await wait(()=>ev(`document.querySelector('.tf-room')?.dataset.piano==='${i}'`),'floor '+i);
   await wait(()=>ev(`document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza')?.dataset.r80Mode==='activity'`),'existing approved post-state activity');
   await noTrial();await shot('fulmine-floor-'+i);
   if(i<3)await use('.tf-floor[data-piano="'+i+'"] .tf-stair-up','stair '+i);
 }
 assert.deepEqual(await ledger('fulmine'),[false,false]);await use('.tf-baule-vetta','physical summit chest');
 await wait(()=>ev('document.querySelectorAll(".tf-r74-reward:not(:disabled)").length===2'),'two rewards');await shot('fulmine-prizes');
 for(const k of ['fragment','clue']){await use('.tf-r74-reward[data-kind="'+k+'"]','fulmine '+k);await sleep(1000);}
 assert.deepEqual(await ledger('fulmine'),[true,true]);assert.equal(await ev('JSON.stringify(window.VolteraEconomia.snapshot().wins)'),before);
 console.log('Fulmine native map entry, four post-state activity rooms, pickups PASS');
 const configurations=[
  ['luce','CasaSpecchiLuce','#casa-degli-specchi',['.r133-next','.r133-next'],['[data-reward="fragment"]','[data-reward="clue"]']],
  ['acqua','LoggiaMaree','#loggia-delle-maree',['.loggia-passo','.loggia-passo'],['.loggia-gem-button','.loggia-clue-button']],
  ['ombra','CastelloSoglia','#castello-della-soglia',['.castello-varco'],['.r170-fragment','.r170-clue']],
  ['metallo','TerminaleMetallo','dialog[open]',['.term-forward','.term-forward','.term-container'],['.term-gem-button','.term-clue-button']],
  ['ghiaccio','GhiaccioLandmark','#belvedere-del-prisma',['.ib-passage','.ib-passage'],['.ib-gem','.ib-clue']],
  ['vento','VentoLandmark','#belvedere-arpe-eolie',[],['.wl-gem','.wl-note']],
  ['gravita','GravitaLandmark','#pendolo-due-cieli',[],['.r170-fragment','.r170-clue']],
  ['fuoco','FuocoBraciere','#braciere-della-soglia',[],['.r170-fragment','.r170-clue']],
  ['terra','TerraLandmark','dialog[open]',['.tr-passage','.tr-passage'],['.r170-fragment','.r170-clue']]
 ];
 const results=[];for(const [city,api,dialog,steps,prizes] of configurations.filter(x=>!process.env.R195_CITY||x[0]===process.env.R195_CITY)){
  try{
   await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'campagna/territorio.html?c='+city});
   await wait(()=>ev(`document.querySelector('#app')?.dataset.citta===${JSON.stringify(city)}&&!!window.${api}?.open&&document.querySelector('#stato')?.hidden`),city+' native map ready',60000);
   assert.deepEqual(await ledger(city),[false,false]);
   await use('[data-edificio="landmark"]',city+' building tap');
   const entryPoint=await wait(()=>ev(`(()=>{function locate(root){for(const e of root.querySelectorAll('button.enter, button.inspect')){const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&!e.hidden&&!e.disabled){let hit=root.elementFromPoint(x,y);if(e===hit||e.contains(hit))return {x,y}}}for(const host of root.querySelectorAll('*'))if(host.shadowRoot){const p=locate(host.shadowRoot);if(p)return p}return null}return locate(document)})()`),city+' native entry',45000);
   await tap(entryPoint);await wait(()=>ev(`!!document.querySelector(${JSON.stringify(dialog)})?.open`),city+' actual native dialog',60000);
   await noTrial();await shot(city+'-entry');
   for(let j=0;j<steps.length;j++){await use(dialog+' '+steps[j],city+' room passage '+j);await sleep(700);await noTrial();await shot(city+'-passage-'+j);}
   assert.deepEqual(await ledger(city),[false,false],city+' no grants before physical pickup');
   for(let i=0;i<2;i++){await use(dialog+' '+prizes[i],city+' official prize '+i);await sleep(1800);await noTrial();await shot(city+'-pickup-'+i);}
   assert.deepEqual(await ledger(city),[true,true],city+' both picked into official ledger');
   const collected=await ledger(city);
   // No exposed replay allows duplicates.
   assert.deepEqual(collected,[true,true]);
   results.push([city,'PASS']); console.log(city,'native map entry, mechanism, rewards PASS');
  }catch(e){results.push([city,String(e)]);console.error(city,String(e));await shot(city+'-failure').catch(()=>{});}
 }
 console.log(JSON.stringify(results));assert.ok(results.every(x=>x[1]==='PASS'));assert.equal(exceptions.length,0,JSON.stringify(exceptions));
}finally{socket?.close();proc.kill();server.close()}
