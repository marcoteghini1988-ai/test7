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
 for(const [w,h] of (Number(process.env.R190_WIDTH)===720?[[720,920]]:[[393,852]])){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'campagna/territorio.html?c=luce'});
  await wait(()=>ev('!!window.LuceScelte?.open && !!document.querySelector("[data-edificio=salvage]")'),'native Luce city');
  await ev('sessionStorage.removeItem("eclissi.collaudo.luce.decisioni.amici.v1");true');
  await tap(await wait(()=>point('[data-edificio="salvage"]'),'Sala delle Scelte city building'));
  await tap(await wait(enter,'native Enter in city'));
  await wait(()=>ev('!!document.querySelector("dialog.lsc-room[open]")'),'native Sala delle Scelte open');
  const qa=resolve(process.argv[3]||'qa-r193-luce');mkdirSync(qa,{recursive:true});
  async function shot(n){const z=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(qa,w+'-'+n+'.png'),Buffer.from(z.data,'base64'));}
  const dice=()=>ev("Array.from(document.querySelectorAll('.lsc-chest canvas')).map(c=>c.dataset.frame)");
  await wait(async()=>JSON.stringify(await dice())==='["0","0","0"]','three closed decoded atlases');
  await shot('all-closed');
  const result=[];
  for(let i=0;i<3;i++){
    const sel='.lsc-chest[data-chest="'+i+'"] canvas.r9-chest-art';
    await tap(await wait(()=>named("Simula l’aiuto di un amico"),'native simulated friend'));
    await tap(await wait(()=>named("Metti una moneta"),'native coin deposit'));
    const record=ev(`new Promise(resolve=>{const c=document.querySelector('${sel}'),d=c.getContext('2d',{willReadFrequently:true}),y=Math.round(c.height*.77);const sample=()=>d.getImageData(0,y,c.width,c.height-y).data;const baseline=sample();function diffs(){const a=sample();let maxOpaque=0,maxAlpha=0,visible=0,subpixel=0;for(let j=0;j<a.length;j+=4){const alpha=Math.abs(a[j+3]-baseline[j+3]);maxAlpha=Math.max(maxAlpha,alpha);if(Math.max(a[j+3],baseline[j+3])>=240){for(let k=0;k<3;k++)maxOpaque=Math.max(maxOpaque,Math.abs(a[j+k]-baseline[j+k]));}for(let k=0;k<3;k++){const premul=Math.abs(a[j+k]*a[j+3]/255-baseline[j+k]*baseline[j+3]/255);visible=Math.max(visible,premul)} if(alpha)subpixel++;}return {maxOpaque,maxAlpha,visible,subpixel};}let frames={},start=performance.now();function step(){let k=Number(c.dataset.frame);if(!frames[k])frames[k]={...diffs(),png:c.toDataURL('image/png').split(',')[1]};if(k===35||performance.now()-start>12000)resolve({frames});else requestAnimationFrame(step)}step()})`);
    await wait(()=>ev(`Number(document.querySelector('${sel}').dataset.frame)>3`),'first physical lift');
    await shot('open-step-'+i);
    const v=await record;const keys=Object.keys(v.frames).map(Number);
    assert.ok(keys.length>=12&&keys.includes(35),'animation traverses actual atlas frames');
    console.log('body metrics',i,Object.entries(v.frames).map(([k,f])=>[k,f.maxOpaque,f.maxAlpha,f.visible,f.subpixel]));
    for(const [k,f] of Object.entries(v.frames))if([0,5,11,18,26,35].some(n=>Math.abs(n-k)<=1))writeFileSync(join(qa,w+'-chest-'+i+'-'+k+'.png'),Buffer.from(f.png,'base64'));
    await shot('open-final-'+i);
    assert.ok(Object.values(v.frames).every(f=>f.maxOpaque<=1&&f.maxAlpha<=1&&f.visible<=1.5),'body stays identical throughout chest '+i);
    await wait(()=>ev("document.querySelector('.lsc-panel')?.dataset.view==='receipt'&&!document.querySelector('.lsc-panel').hidden"),'actual card/letter receipt');
    await tap(await wait(()=>named('Torna nella stanza'),'return to room'));
    result.push({i,frames:keys,bodyMetrics:Object.entries(v.frames).map(([k,f])=>({frame:k,opaque:f.maxOpaque,alpha:f.maxAlpha,premul:f.visible}))});
  }
  await wait(()=>ev("document.querySelector('.lsc-count').textContent==='3 / 3 amici'"),'all 3 native letters');
  await shot('all-open');
  // Reenter the actual city-selected room and confirm stored three open poses.
  await tap(await wait(()=>point('.lsc-exit'),'exit the room'));
  await wait(()=>ev('!document.querySelector("dialog.lsc-room[open]")'),'city restored after room exit');
  if(!await enter())await tap(await wait(()=>point('[data-edificio="salvage"]'),'Sala delle Scelte reselect'));
  await tap(await wait(enter,'native reenter'));
  await wait(()=>ev('!!document.querySelector("dialog.lsc-room[open]")'),'room reenters');
  await wait(async()=>JSON.stringify(await dice())==='["35","35","35"]','three restored open cels');
  await shot('reopened');
  assert.equal(await ev("document.querySelector('.lsc-count').textContent"),'3 / 3 amici');
  // Explicit check of the actual draw fallback, bypassing the atlas lookup only for this diagnostic.
  assert.equal(await ev(`(()=>{const api=window.EclissiRigidChests;for(let i=0;i<3;i++){const c=document.createElement('canvas'),cfg=api.CONFIG['luce'+i],root=new URL('./scelte-luce/',location.href),closed=api.img(new URL('luce-chest'+i+'-r134-closed.webp',root).href),opened=api.img(new URL('luce-chest'+i+'-open.webp',root).href);api.draw(c,cfg,closed,opened,1,'fallback-check');const live=document.querySelector('.lsc-chest[data-chest="'+i+'"] canvas'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data,b=live.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let j=0;j<a.length;j+=4){if(Math.abs(a[j+3]-b[j+3])>1)return false;for(let k=0;k<3;k++)if(Math.abs(a[j+k]*a[j+3]/255-b[j+k]*b[j+3]/255)>1.5)return false;}}return true})()`),true,'static fallback endpoint identical to live open cel');
  await tap(await wait(()=>named('Azzera gli aiuti simulati'),'native reset'));
  await wait(async()=>JSON.stringify(await dice())==='["0","0","0"]','reclose exact positions');
  await shot('all-reset');
  assert.equal(await ev("document.querySelector('.lsc-count').textContent"),'0 / 3 amici');
  writeFileSync(join(qa,w+'-report.json'),JSON.stringify({result,observed:[...observed].filter(x=>x.startsWith('campagna/r134-chests/atlas/luce'))},null,2));
  assert.equal([...observed].filter(x=>x.startsWith('campagna/r134-chests/atlas/luce')).length,6);
  console.log('R193 three visual simulated chest openings, immutable body, native receipts/reset:',w,h,JSON.stringify(result));
 }
}finally{socket?.close();proc.kill();server.close()}
