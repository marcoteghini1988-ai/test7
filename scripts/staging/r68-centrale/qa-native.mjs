/* R68 browser QA: actual staged native Centrale, with real input and state.
   The fixture exercises the same component with a controlled native plant. */
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]),fixture=resolve(process.argv[3]),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const server=createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1');
 if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return;}
 const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';
 if(f==='qa-component-r68.html'){res.setHeader('content-type','text/html');res.end(readFileSync(fixture));return;}
 let p=resolve(dir,f);if(!p.startsWith(dir+'/')){res.writeHead(404).end();return;}
 if(!existsSync(p))p=resolve(publicRoot,f);
 if(!existsSync(p)||!statSync(p).isFile()){res.writeHead(404).end();return;}
 res.setHeader('content-type',type[extname(p)]||'application/octet-stream');createReadStream(p).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser','/tmp/chromium'].find(existsSync);assert.ok(chrome,'Chromium required');
const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'centrale68-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<100&&!output.includes('DevTools listening on');i++)await sleep(100);
 const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);
 const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');
 socket=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});
 const inf=new Map();let seq=0;
 socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 async function wait(fn,label,ms=12000){const t=Date.now();while(Date.now()-t<ms){try{const x=await fn();if(x)return x}catch{}await sleep(120)}throw Error('Missing '+label+': '+String(await ev('document.body?.innerText?.slice(0,2000)')))}
 const tap=async(r)=>{assert.ok(r);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
 const point=sel=>ev('(()=>{const e=document.querySelector('+JSON.stringify(sel)+');if(!e)return null;const r=e.getBoundingClientRect();for(let x=Math.round(Math.max(0,r.left)+5);x<Math.min(innerWidth,r.right)-4;x+=7)for(let y=Math.round(Math.max(0,r.top)+5);y<Math.min(innerHeight,r.bottom)-4;y+=7){let o=document.elementFromPoint(x,y);if(o===e||e.contains(o))return {x,y}}return null})()');
 const tapSel=async(sel,label)=>tap(await wait(()=>point(sel),label));
 const pane=(room,expr)=>ev('(()=>{const e=document.querySelector(".fc-pane[data-room='+room+']");return e&&('+expr+')})()');
 const motion=(room,what)=>pane(room,'e.dataset.cf68Action==='+JSON.stringify(what));
 const stage='http://127.0.0.1:'+port+prefix;
 await send('Page.enable');await send('Runtime.enable');
 for(const [w,h] of [[393,852],[720,920]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Page.navigate',{url:stage+'qa-component-r68.html'});
  await wait(()=>pane('crediti','e.getAttribute("aria-hidden")==="false"&&e.dataset.cf68Action==="push"&&Number(e.dataset.cf68X)<.90'),'arriving cart');
  await wait(()=>motion('crediti','work'),'installed credit deposit',16000);
  await tapSel('.fc-pane[data-room=crediti] .fc-command:not(.fc-speed)','native upgrade button');
  await wait(()=>pane('crediti','e.hasAttribute("data-in-lavorazione")&&e.dataset.cf68BuildSlot==="1"&&!e.querySelector(".cf68-partial").hidden'),'native credit building state');
  await wait(()=>motion('crediti','tool'),'credit construction pose');
  await tapSel('.fc-pane[data-room=crediti] .fc-speed','native speed button');
  await wait(()=>pane('crediti','e.dataset.miglioramento==="1"&&e.dataset.cf68Mode==="deposito"&&e.querySelector(".cf68-partial").hidden'),'credit completion and return');
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:w*.75,y:h*.45,id:1}]});
  await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:w*.25,y:h*.45,id:1}]});
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await wait(()=>pane('risorsa','e.getAttribute("aria-hidden")==="false"&&e.dataset.cf68Action==="work"'),'native swipe to energy room');
  await tapSel('.fc-pane[data-room=risorsa] .fc-command:not(.fc-speed)','energy upgrade');
  await wait(()=>pane('risorsa','e.hasAttribute("data-in-lavorazione")&&e.dataset.cf68BuildSlot==="1"&&e.dataset.cf68Action==="kneel"'),'native energy construction');
  await tapSel('.fc-pane[data-room=risorsa] .fc-speed','energy speed');
  await wait(()=>pane('risorsa','e.dataset.miglioramento==="1"&&e.dataset.cf68Mode==="deposito"'),'energy completion');
  await tapSel('.fc-room .fc-return','native exit');
  await wait(()=>ev('!document.querySelector("dialog.fc-room")'),'native callback close');
  console.log('R68 component native open, cart, both upgrade lifecycles, swipe and exit PASS '+w+'x'+h);
 }
 // Also try the real city entry with the already-existing restoration API
 // applied only to this ephemeral browser test save.
 await send('Emulation.setDeviceMetricsOverride',{width:393,height:852,deviceScaleFactor:1,mobile:true});
 await send('Page.navigate',{url:stage+'fulmine/index.html'});
 await wait(()=>ev('!!window.VolteraEconomia&&!!window.FulmineCentrale&&!!document.querySelector("#e-centrale")'),'native city map');
 const restored=await ev('(()=>{const a=VolteraEconomia;if(!a.snapshot().restored.includes("centrale")){a.creditNormal(500);let s=a.start("centrale",0);if(!s.ok&&s.prisms!=null)s=a.start("centrale",s.prisms);if(!s.ok&&s.reason!=="already")return false;a.advance(31);}for(const n of ["centrale","centrale-energia"])localStorage.setItem("eclissi.collaudo.voltera-residenti.v1."+n,"1");return a.snapshot().restored.includes("centrale")})()');
 assert.ok(restored,'test save restoration');await sleep(400);
 const select=()=>ev('(()=>{const e=document.querySelector("#e-centrale");if(!e?.complete||!e.naturalWidth)return null;const r=e.getBoundingClientRect(),c=document.createElement("canvas");c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext("2d");g.drawImage(e,0,0);const a=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(innerHeight-2,r.bottom);y+=4){if(document.elementFromPoint(x,y)?.closest("button"))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(a[(iy*c.width+ix)*4+3]<240)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x,y,dist};}return best})()');
 const enter=()=>ev('(()=>{for(const e of document.querySelectorAll("button")){if(!/^(entra|enter)(\\s|$)/i.test((e.innerText||e.getAttribute("aria-label")||"").trim()))continue;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&e.contains(document.elementFromPoint(x,y))&&!e.disabled)return {x,y}}return null})()');
 await tap(await wait(select,'opaque central city sprite'));
 await wait(()=>ev('document.querySelector("#app")?.dataset.selezione==="centrale"'),'central selected by touch');
 await tap(await wait(enter,'native Enter from city'));
 await wait(()=>ev('!!document.querySelector("dialog.fc-room[open]")'),'native central dialog');
 await wait(()=>pane('crediti','e.dataset.cf68==="1"&&!!e.querySelector(".cf68-worker-frame:not([hidden])").naturalWidth'),'new sprite in actual city');
 console.log('R68 real city -> native central after restoration PASS');
}finally{socket?.close();proc.kill();server.close()}
