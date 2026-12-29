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
 const enter=()=>ev(`(()=>{function locate(root){for(const e of root.querySelectorAll('button.enter, button.inspect')){const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&!e.hidden&&!e.disabled){let hit=root.elementFromPoint(x,y);if(e===hit||e.contains(hit))return {x,y}}}for(const host of root.querySelectorAll('*'))if(host.shadowRoot){const p=locate(host.shadowRoot);if(p)return p}return null}return locate(document)})()`);

 await send('Page.enable');await send('Runtime.enable');
 const width=Number(process.env.R190_WIDTH)||393,height=width===720?920:852;
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 const specs={
  luce:['dialog[data-luce-prismi]','.f1-world[data-sala="centro"]','.f1-world[data-sala="quarta"]','.f1-frammento','.f1-alloggio','.f1-return','eclissi.collaudo.luce.frammento-quarto.v1','eclissi.collaudo.luce.prismi-locks.v1'],
  acqua:['#camera-della-conchiglia','.cc-pane:nth-child(1)','.cc-pane:nth-child(2)','.cc-key','.cc-seat','.cgc-exit','eclissi.collaudo.acqua.frammento-speciale.v1','eclissi.collaudo.acqua.conchiglia.sblocco.v1'],
  ombra:['#sala-quattro-suggelli','.cc-pane:nth-child(1)','.cc-pane:nth-child(2)','.os-key','.os-seat','.cgc-exit','eclissi.collaudo.ombra.frammento-quarto.v1','eclissi.collaudo.ombra.suggelli.v1'],
  metallo:['#caveau-delle-leghe','.cc-pane:nth-child(1)','.cc-pane:nth-child(2)','.cv-key','.cv-seat','.cgc-exit','eclissi.collaudo.metallo.frammento-quarto.v1','eclissi.collaudo.metallo.caveau.v1'],
  ghiaccio:['#cassaforte-del-permafrost','.cc-pane:nth-child(1)','.cc-pane:nth-child(2)','.ig-key','.ig-seat','.cgc-exit','eclissi.collaudo.ghiaccio.frammento-quarto.v1','eclissi.collaudo.ghiaccio.caveau.v1'],
  vento:['#camera-rosa-venti','.cc-pane:nth-child(1)','.cc-pane:nth-child(2)','.vw-key','.vw-seat','.cgc-exit','eclissi.collaudo.vento.frammento-quarto.v1','eclissi.collaudo.vento.camera.v1'],
  gravita:['#cassaforte-gravita','.cc-pane:nth-child(1)','.cc-pane:nth-child(2)','.gv-key','.gv-seat','.cgc-exit','eclissi.collaudo.gravita.frammento-quarto.v1','eclissi.collaudo.gravita.cassaforte.v1'],
  fuoco:['#camera-dischi-rame','.cc-pane:nth-child(1)','.cc-pane:nth-child(2)','.fd-key','.fd-seat','.cgc-exit','eclissi.collaudo.fuoco.frammento-quarto.v1','eclissi.collaudo.fuoco.dischi.v1'],
  terra:['#cassaforte-faglia','.cc-pane:nth-child(1)','.cc-pane:nth-child(2)','.os-key','.os-seat','.cgc-exit','eclissi.collaudo.terra.frammento-quarto.v1','eclissi.collaudo.terra.cassaforte.v1']
 };
 const qa=resolve(process.argv[3]||'qa-r195-locks');mkdirSync(qa,{recursive:true});
 const result=[];
 const shot=async n=>{const z=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(qa,n+'.png'),Buffer.from(z.data,'base64'))};
 const click=async(sel,label)=>tap(await wait(()=>center(sel).then(x=>x||point(sel)),label||sel,12000));
 const dismissGuide=async()=>{const sel='.r134-speech:not([hidden]) .vt-resident-next';await sleep(250);const pos=await point(sel);if(pos){await tap(pos);await sleep(300);}};
 const visible=sel=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});return !!e&&!e.hidden&&!e.disabled&&e.getClientRects().length>0})()`);
 for(const [city,[dlg,common,special,key,seat,exit,marker,lock]] of Object.entries(specs).filter(([city],i)=>i%3===Number(process.env.R195_GROUP??i%3))){
  try{
   console.log('CITY',city,width);
   await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'campagna/territorio.html?c='+city});
   const map=()=>ev("document.querySelector('#app')?.dataset.scena==='citta'");
   await wait(()=>ev(`document.querySelector('#app')?.dataset.citta===${JSON.stringify(city)}&&document.querySelector('#stato')?.hidden&&!!document.querySelector('[data-edificio=locks]')`),'native city '+city,45000);
   async function open(){
    await wait(map,'map');
    if(!await ev("document.querySelector('[data-edificio=locks]').getAttribute('aria-pressed')==='true'"))await tap(await wait(()=>point('[data-edificio="locks"]'),'native lock building'));await wait(()=>ev("document.querySelector('[data-edificio=locks]').getAttribute('aria-pressed')==='true'"),'native building selected');
    await tap(await wait(enter,'native Enter or Inspect',30000));await wait(()=>ev(`!!document.querySelector(${JSON.stringify(dlg+'[open]')})`),'four locks dialog');
    await sleep(600);await dismissGuide();
   }
   const q=which=>dlg+' '+which;
   const navSpecial=city==='luce'?'.lp-step:nth-child(3)':'.cc-nav button:nth-child(2)';
   const navReserve=city==='luce'?'.lp-step:nth-child(4)':'.cc-nav button:nth-child(4)';
   const state=()=>ev(`document.querySelector(${JSON.stringify(dlg)})?.dataset.${city==='luce'?'stanza':'room'}`);
   assert.equal(await ev(`localStorage.getItem(${JSON.stringify(marker)})`),null);
   await open();
   assert.equal(await ev("!!document.querySelector('.lp-preview,.lp-direct,.lp-preview-note')"),false);
   assert.equal(await visible(q(common+' '+key)),true,'common key available before any fight');
   await click(q(common+' '+key),'select common');await click(q(common+' '+seat),'seat common');
   await wait(()=>ev(`document.querySelector(${JSON.stringify(q(common))})?.dataset.${city==='luce'?'fase':'phase'}!==${JSON.stringify(city==='luce'?'inizio':'0')}`),'common phase changed',10000);
   await sleep(1200);await shot(city+'-common');
   await click(q(navSpecial),'special navigation');await sleep(600);await dismissGuide();
   assert.equal(await state(),city==='luce'?'quarta':'2');
   assert.equal(await visible(q(special+' '+key)),false,'special key absent');
   await shot(city+'-special-missing');
   await click(q(navReserve),'reserve navigation');await sleep(350);
   assert.equal(await state(),city==='luce'?'quarta':'2','reserve remains gated offline');
   await click(q(exit),'exit locks');await wait(map,'map after close');
   // Fixture substitutes a physically collected key marker only in the isolated QA browser.
   await ev(`localStorage.setItem(${JSON.stringify(marker)},'trovato');true`);
   await open();
   assert.equal(await visible(q(common+' '+key)),false,'common key permanently consumed');
   await click(q(navSpecial),'reopen special');await sleep(500);await dismissGuide();
   assert.equal(await visible(q(special+' '+key)),true,'collected key available');
   await click(q(special+' '+key),'select real special fragment');await click(q(special+' '+seat),'seat special offline');
   await wait(()=>ev(`document.querySelector(${JSON.stringify(q(special))})?.dataset.${city==='luce'?'fase':'phase'}!==${JSON.stringify(city==='luce'?'inizio':'0')}`),'special phase changed',10000);
   await sleep(900);await shot(city+'-special-open');
   await click(q(exit),'exit special');await wait(map,'map again');await open();
   await click(q(navSpecial),'special persistence');await sleep(350);await dismissGuide();assert.equal(await visible(q(special+' '+key)),false,'special remains consumed');
   await click(q(exit),'final exit');
   result.push({city,common:true,specialGate:true,reserveGate:true,persisted:true});console.log('PASS',city);
  }catch(error){result.push({city,error:String(error)});console.log('FAIL',city,String(error));try{await shot(city+'-failure')}catch{};}
 }
 writeFileSync(join(qa,'result.json'),JSON.stringify({width,result,exceptions},null,2));console.log(JSON.stringify(result));
 assert.equal(result.filter(x=>x.common).length,result.length);assert.equal(result.length,3);
}finally{socket?.close();proc.kill();server.close();}
