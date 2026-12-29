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
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'fulmine/index.html'});
  await wait(()=>ev('!!window.FulmineTorre?.open && !!document.querySelector("#e-torre")'),'native city map');
  await sleep(350);await ev('localStorage.clear();sessionStorage.clear();true');
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'fulmine/index.html'});await wait(()=>ev('!!window.VolteraEconomia'),'clean native trial');
  // Prepare a legitimate post-Soreno state via the native stage-only simulation
  // API on the disposable browser profile. This is setup only; the tower itself
  // must be entered and traversed with the real city UI and touch controls.
  const seeded=await ev(`(()=>{const v=window.VolteraEconomia;if(!v)return false;for(let i=1;i<=9;i++)if(!v.simulate(i,3).ok)return false;return v.simulate('boss',3).ok&&v.snapshot().boss===true})()`);
  assert.equal(seeded,true,'stage trial progress preparation');
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'fulmine/index.html'});
  await wait(()=>ev('window.FulmineDialoghi?.after()===true && !!window.FulmineTorre?.open'),'native city after Soreno');
  await sleep(350);
  await tap(await wait(selectTower,'opaque tower sprite'));
  await wait(()=>ev('document.querySelector("#app")?.dataset.selezione==="torre"'),'tower selected through city touch');
  await tap(await wait(enter,'native Enter in city'));
  await wait(()=>ev('!!document.querySelector("dialog.tf-room[open]")'),'native tower open');
  const before=await ev('JSON.stringify(window.VolteraEconomia.snapshot().wins)');
  const qa=resolve(process.argv[3]||'qa-r80-torre');mkdirSync(qa,{recursive:true});
  async function shot(n){const z=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(qa,w+'-'+n+'.png'),Buffer.from(z.data,'base64'));}
  const actor='.tf-floor[data-piano="0"] .tf-presenza', floor0='.tf-floor[data-piano="0"]';
  await wait(()=>ev("document.querySelector('.tf-room')?.dataset.piano==='0'"),'floor zero');
  await wait(()=>ev(`document.querySelector('${actor}')?.dataset.r191Quality==='original-illustrated-full-cels'`),'2D decoded frame');
  assert.equal(await ev(`document.querySelector('${actor}').dataset.r189Quality`),'painted-2d-cels');
  assert.ok((await ev(`document.querySelector('${actor} img.tf-presidio-posa').src`)).includes('r191-reader-guard-poster.webp'));
  await shot('guard');
  await tap(await wait(()=>point(actor),'tap actor'));
  await wait(()=>ev("!document.querySelector('.tf-vignetta').hidden&&document.querySelector('.tf-vignetta').dataset.phase==='before'"),'before dialogue');
  assert.ok((await ev("document.querySelector('.fa-speech-portrait').src")).includes('r191-reader-portrait.webp'));
  await shot('dialog-before');
  await tap(await wait(()=>point('.tf-vignetta .tf-avanti'),'Sfida'));
  await wait(()=>ev(`document.querySelector('${floor0}').dataset.trialCustode==='walk'`),'short route');
  const fullRoute=(async()=>{for(let j=0;j<20;j++){if(await ev(`document.querySelector('${floor0}').dataset.trialCustode`)!=='walk')break;await shot('walking-scene-'+j);await sleep(80);}})();
  const route=await ev(`new Promise(resolve=>{const a=document.querySelector('${actor}'),c=a.querySelector('canvas.tf-r80-frame'),out={};let guard=0;function frame(){let k=Number(a.dataset.frame);if(a.dataset.r80Mode==='route'&&!out[k])out[k]={png:c.toDataURL('image/png').split(',')[1],x:a.dataset.r80FootX,y:a.dataset.r80FootY,root:Number(a.dataset.r192RootPixels),left:a.getBoundingClientRect().left,top:a.getBoundingClientRect().top,width:a.getBoundingClientRect().width,height:a.getBoundingClientRect().height};if(a.dataset.r80Mode!=='route'||guard++>300)resolve(out);else requestAnimationFrame(frame)}frame()})`);
  for(const [k,v] of Object.entries(route))writeFileSync(join(qa,w+'-route-'+k+'.png'),Buffer.from(v.png,'base64'));
  console.log('Route frames',Object.keys(route),Object.values(route).map(v=>[v.x,v.y]));
  assert.ok(Object.keys(route).length>=12);
  await fullRoute;
  const rear={3:203,4:204,5:217,6:245},lead={6:110,7:130,8:156,9:167,10:170,11:178};
  const anchors=(points)=>Object.entries(points).filter(([k])=>route[k]).map(([k,x])=>route[k].left+x/384*route[k].width);
  const oldFoot=anchors(rear),newFoot=anchors(lead);
  assert.ok(oldFoot.length>=3&&newFoot.length>=4);
  console.log('Planted rear shoe screen x',oldFoot,'planted lead shoe screen x',newFoot);
  assert.ok(Math.max(...oldFoot)-Math.min(...oldFoot)<1.5,'planted rear shoe stays still in screen space');
  assert.ok(Math.max(...newFoot)-Math.min(...newFoot)<1.5,'planted lead shoe stays still in screen space');
  const positions=Object.values(route);assert.ok(positions.every(v=>Number(v.y)===83),'walk is horizontal');
  assert.ok(Math.max(...positions.map(v=>v.height))-Math.min(...positions.map(v=>v.height))<.2,'no scale change');
  assert.ok(positions.every((v,i)=>!i||v.left<=positions[i-1].left+.1),'actor only moves left');
  assert.ok(positions.some(v=>v.root>100),'full step distance performed');
  writeFileSync(join(qa,w+'-contact.json'),JSON.stringify({rear:oldFoot,lead:newFoot,frames:Object.entries(route).map(([k,v])=>({k,x:v.x,y:v.y,root:v.root,left:v.left,height:v.height}))},null,2));
  await wait(()=>ev(`document.querySelector('${floor0}').dataset.trialCustode==='done'`),'victory done');
  await wait(()=>ev("!document.querySelector('.tf-vignetta').hidden&&document.querySelector('.tf-vignetta').dataset.phase==='after'"),'after dialogue');
  await shot('dialog-after');
  await tap(await wait(()=>point('.tf-vignetta .tf-avanti'),'close dialogue'));
  await wait(()=>ev(`document.querySelector('${actor}').dataset.r131Book==='painted-page-turn'`),'reading cel animation');
  assert.equal(Number(await ev(`document.querySelector('${actor}').dataset.r80FootY`)),83);
  await shot('reading');
  const frames=await ev(`new Promise(resolve=>{const a=document.querySelector('${actor}'),c=a.querySelector('canvas.tf-r80-frame'),out={};const started=performance.now();function loop(){const k=Number(a.dataset.frame);if(a.dataset.r80Mode==='activity'&&!out[k])out[k]=c.toDataURL('image/png').split(',')[1];if(performance.now()-started>6500||Object.keys(out).length===9)resolve(out);else requestAnimationFrame(loop)}loop()})`);
  assert.equal(Object.keys(frames).length,9);
  for(const [k,png] of Object.entries(frames))writeFileSync(join(qa,w+'-book-'+k+'.png'),Buffer.from(png,'base64'));
  await shot('after-book');
  await tap(await wait(()=>point(floor0+' .tf-stair-up'),'painted upward stair'));
  await wait(()=>ev("document.querySelector('.tf-room').dataset.piano==='1'"),'first floor regression');
  await wait(()=>ev("document.querySelector('.tf-floor[data-piano=\"1\"] .tf-presenza').dataset.r189Quality==='fixed-length-3d-skeleton-render'"),'other custodian unchanged');
  await tap(await wait(()=>point('.tf-floor[data-piano="1"] .tf-stair-down'),'painted downward stair'));
  await wait(()=>ev("document.querySelector('.tf-room').dataset.piano==='0'"),'return to floor zero');
  assert.equal(await ev('JSON.stringify(window.VolteraEconomia.snapshot().wins)'),before,'trial never modifies campaign wins');
  await tap(await wait(()=>point('.tf-exit'),'exit'));
  await wait(()=>ev('!document.querySelector("dialog.tf-room")'),'city restored following native exit');
  assert.equal(exceptions.length,0,JSON.stringify(exceptions));
  console.log('R192 actual touch entry, grounded lateral step, guard, fight, route, all nine reading cels, stairs, exit: PASS '+w+'x'+h);

 }
}finally{socket?.close();proc.kill();server.close()}
