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
 if(f==='r195-fixture.html'){res.setHeader('content-type','text/html');res.end(`<meta name=viewport content='width=device-width,initial-scale=1'><style>html,body,iframe{margin:0;width:100%;height:100%;border:0}</style><iframe src='fulmine/index.html?battaglie=ufficiali'></iframe><script>window.bridgeMessages=[];window.addEventListener('message',e=>{if(e.source!==document.querySelector('iframe').contentWindow)return;window.bridgeMessages.push(e.data);if(e.data.type==='campagna2040:richiesta-stato')e.source.postMessage({type:'campagna2040:stato-battaglie',status:{available:[],won:[],bossAvailable:true,bossDefeated:false}},location.origin)})</script>`);return;}
 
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
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const exceptions=[];const inf=new Map();let seq=0;socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''));if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}});const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});let frameMode=false;const ev=async expression=>{if(frameMode)expression='document.querySelector(\'iframe\').contentWindow.eval('+JSON.stringify(expression)+')';const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 async function wait(fn,label,ms=35000){const t=Date.now();while(Date.now()-t<ms){try{const x=await fn();if(x)return x}catch{}await sleep(120)}throw Error('Missing '+label+': '+String(await ev('document.body?.innerText?.slice(0,2000)')))}
 const tap=async(r)=>{assert.ok(r);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
 const point=sel=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();for(let x=Math.round(Math.max(0,r.left)+5);x<Math.min(innerWidth,r.right)-4;x+=7)for(let y=Math.round(Math.max(0,r.top)+5);y<Math.min(innerHeight,r.bottom)-4;y+=7){let o=document.elementFromPoint(x,y);if(o===e||e.contains(o))return {x,y}}return null})()`);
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
 const qa=resolve(process.argv[3]||'qa-output');mkdirSync(qa,{recursive:true});
 for(const [w,h] of (Number(process.env.R190_WIDTH)===720?[[720,920]]:[[393,852]])){
 await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'r195-fixture.html'});frameMode=true;
 await wait(()=>ev('!!window.FulmineTorre?.open && !!document.querySelector("#e-torre") && !!window.FulmineDialoghi?.exteriorPaused'),'native city map');
 await sleep(350);
 const hidden=await ev(`(()=>{const app=document.querySelector('#app');return {flag:app.dataset.fulmineDefinitiveExterior,raw:app.querySelectorAll('#personaggi .persona').length,visible:[...app.querySelectorAll('#personaggi .persona,#apri-sfidanti,#azzera,#suggerimento,.fd-stage,.numero-sfida')].filter(e=>e.getBoundingClientRect().width>0).length,admin:app.querySelectorAll('[aria-label="Opzioni di prova"]').length,boss:window.VolteraEconomia.snapshot().boss,wins:Object.keys(window.VolteraEconomia.snapshot().wins).length,building:app.querySelectorAll('#strutture img.edificio').length,arena:!!app.querySelector('#e-arena')}})()`);console.log('Map checks',hidden);assert.equal(hidden.flag,'true');assert.equal(hidden.raw,9);assert.equal(hidden.visible,0);assert.equal(hidden.admin,0);assert.equal(hidden.boss,false);assert.equal(hidden.wins,0);assert.equal(hidden.arena,true);
 async function shot(n){const z=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(qa,w+'-'+n+'.png'),Buffer.from(z.data,'base64'));}
 await shot('city');
 await tap(await wait(selectTower,'opaque tower sprite'));
 await wait(()=>ev('document.querySelector("#app")?.dataset.selezione==="torre"'),'native tower selection');
 await tap(await wait(enter,'native Enter in city'));
 await wait(()=>ev('!!document.querySelector("dialog.tf-room[open]")'),'native tower open');
 await wait(()=>ev('!!document.querySelector(".tf-floor .tf-presenza")'),'interior custodian retained');
 await shot('tower');
 await ev('document.querySelector(".tf-room").close();true');
 // Re-enter clean city to exercise the actual arena with a parent-owned battle bridge fixture.
 frameMode=false;await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'r195-fixture.html?arena'});frameMode=true;await wait(()=>ev('!!window.FulmineArena?.open && !!window.CampagnaPonte?.available("boss")'),'actual arena bridge ready');
 const arenaPoint=()=>ev(`(()=>{const e=document.querySelector('#e-arena');if(!e?.complete||!e.naturalWidth)return null;const r=e.getBoundingClientRect(),c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext('2d');g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(innerHeight-2,r.bottom);y+=4){const at=document.elementFromPoint(x,y);if(at?.closest('button'))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x,y,dist};}return best})()`);
 await tap(await wait(arenaPoint,'opaque arena sprite'));await wait(()=>ev('document.querySelector("#app")?.dataset.selezione==="arena"'),'native arena selection');await tap(await wait(enter,'native Enter arena'));
 await wait(()=>ev('!!document.querySelector(".fa-room[open], .fa-stage[open], dialog[open] .fa-commands")'),'arena open');
 await wait(()=>ev('!!document.querySelector(".fa-boss-tap:not([hidden]),.fa-boss-interaction:not([hidden]),.fa-action:not([disabled])")'),'boss encounter available');
 const active=await ev('document.querySelector(".fa-action")?.disabled===false');assert.equal(active,true,'actual boss available with no fake preboss wins');
 assert.equal(await ev('window.VolteraEconomia.snapshot().boss'),false);assert.equal(await ev('Object.keys(window.VolteraEconomia.snapshot().wins).length'),0);
 await shot('arena');
 await tap(await wait(()=>point('.fa-boss-hit'),'native boss hit target',90000));
 await wait(()=>ev('!document.querySelector(".fa-speech").hidden'),'boss dialogue');
 await tap(await wait(()=>point('.fa-speech-next'),'next boss dialogue'));
 await tap(await wait(()=>point('.fa-speech-next'),'launch boss duel'));
 frameMode=false;
 await wait(()=>ev('window.bridgeMessages.some(m=>m.type==="campagna2040:sfida"&&m.opponent==="boss")'),'actual boss challenge message',90000);
 assert.equal(await ev('window.bridgeMessages.some(m=>m.type==="campagna2040:duello-soreno"||m.type==="campagna2040:prova-arena-fulmine")'),false,'no practice message');
 console.log('Actual boss duel bridge message verified (no simulation).');
 frameMode=true;
 console.log('PASS native map',w);
 }
 console.log('Exceptions',exceptions);
}finally{socket?.close();proc.kill('SIGTERM');server.close();}
