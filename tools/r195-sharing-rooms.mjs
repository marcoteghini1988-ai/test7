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
 const width=Number(process.env.R190_WIDTH)||393,height=width===720?920:852;
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 const cases=[
 ['fulmine','FulmineDecisioni','.fd-chest','decisioni.amici',[1,2,3]],['luce','LuceScelte','.lsc-chest','decisioni.amici',[1,2,3]],['acqua','RimessaAcqua','.rai-chest','rimessa',[1,2,3]],['ombra','OmbraCustode','.oc-chest','custode',[1,3,5]],['metallo','MetalloCantiere','.mc-chest','cantiere',[1,3,5]],['ghiaccio','GhiaccioSalvage','.iturb-chest','custode',[1,3,5]],['vento','VentoSalvage','.wr-chest','rimessa',[1,3,5]],['fuoco','FuocoCantiere','.fc-chest','cantiere',[1,3,5]],['terra','TerraSalvage','.tr-chest','pozzo',[1,3,5]],['gravita','GravitaSalvage','.gvcs-chest','cantiere',[1,3,5]]];
 const subset=process.env.QA_CITIES?.split(',')||cases.map(c=>c[0]), qa=resolve(process.argv[3]||'qa-r195-share');mkdirSync(qa,{recursive:true});
 async function shot(n){const z=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(qa,width+'-'+n+'.png'),Buffer.from(z.data,'base64'));}
 let reports=[];
 for(const [city,api,selector,suffix,counts] of cases.filter(c=>subset.includes(c[0]))){
  console.log('CITY',city,width);
  const url=city==='fulmine'?'fulmine/index.html':'campagna/territorio.html?c='+city;
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+url});
  await wait(()=>ev('!!window.'+api+'?.open && !!window.EclissiShareKeys'),'native city and real wallet',60000);
  const key='eclissi.collaudo.'+city+'.'+suffix+'.v1';
  await ev(`localStorage.removeItem(${JSON.stringify(key)});sessionStorage.removeItem(${JSON.stringify(key)});true`);
  for(let i=1;i<=3;i++)assert.equal(await ev(`window.EclissiShareKeys.claimed('letter:${city}:${i}')`),false);
  const before=await ev('window.EclissiShareKeys.snapshot()');assert.equal(before.unlimited,true);
  // Real room open() is the same API invoked by native building entry; all chest inputs use device touch.
  await ev(`void window.${api}.open({onClose:()=>{}});true`);
  await wait(()=>ev(`document.querySelectorAll(${JSON.stringify(selector+' .eclissi-share-key-cost')}).length>=3`),'three visible sharing costs',60000);
  const badges=()=>ev(`Array.from(document.querySelectorAll(${JSON.stringify(selector+' .eclissi-share-key-cost')})).slice(0,3).map(e=>({label:e.textContent,visible:!e.hidden&&getComputedStyle(e).display!=='none',loaded:e.querySelector('img')?.complete&&e.querySelector('img')?.naturalWidth>0}))`);
  await wait(async()=> (await badges()).every(b=>b.label==='10'&&b.visible&&b.loaded),'all key icons decoded');
  await shot(city+'-closed');
  const openedSelector=i=>selector+'[data-chest="'+i+'"]';
  // Acqua data attribute names differ, select first three visible chest buttons.
  const touch=async i=>{const attempt=async()=>{for(const title of ['Continua','Entra in città']){const dlg=await named(title);if(dlg){await tap(dlg);await sleep(250);}}let chosen=await point(openedSelector(i));if(!chosen){const sel=await ev(`(()=>{const e=Array.from(document.querySelectorAll(${JSON.stringify(selector)})).filter(e=>!e.hidden)[${i}];if(!e||e.disabled)return null;const r=e.getBoundingClientRect();for(let x=r.x+8;x<r.right-5;x+=9)for(let y=r.y+8;y<r.bottom-5;y+=9)if(e.contains(document.elementFromPoint(x,y)))return{x,y};return null})()`);chosen=sel;}return chosen;};const chosen=await wait(attempt,'native chest touch point '+city+'/'+i,30000);await tap(chosen);};
  for(let i=0;i<3;i++){
   await touch(i);
   for(let retry=0;retry<3&&!await ev(`window.EclissiShareKeys.claimed('letter:${city}:${i+1}')`);retry++){await sleep(750);if(!await ev(`window.EclissiShareKeys.claimed('letter:${city}:${i+1}')`))await touch(i);}
   await wait(()=>ev(`window.EclissiShareKeys.claimed('letter:${city}:${i+1}')`),'actual wallet spent');
   await wait(()=>ev(`JSON.parse(localStorage.getItem(${JSON.stringify(key)})||'{}').count===${counts[i]}`),'persisted letter');
   await sleep(3500);await shot(city+'-open-'+i);
  }
  assert.equal((await ev('window.EclissiShareKeys.snapshot()')).spent-before.spent,30);
  assert.equal(await ev("Array.from(document.querySelectorAll('dialog[open] button')).some(b=>/simula|azzera|ripristina prova|amico/i.test(b.textContent))"),false);
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+url});await wait(()=>ev('!!window.'+api+'?.open && !!window.EclissiShareKeys'),'native reload',60000);
  await ev(`void window.${api}.open({onClose:()=>{}});true`);await wait(()=>ev(`document.querySelectorAll(${JSON.stringify(selector+' .eclissi-share-key-cost')}).length>=3`),'persisted chest UI',60000);
  assert.equal((await ev('window.EclissiShareKeys.snapshot()')).spent-before.spent,30);assert.ok((await badges()).every(b=>!b.visible),'all letter costs hidden permanently');
  await shot(city+'-reloaded');reports.push({city,before,after:await ev('window.EclissiShareKeys.snapshot()'),badges:await badges()});writeFileSync(join(qa,width+'-report.json'),JSON.stringify(reports,null,2));
  console.log('PASS',city,'actual 30 key spends and permanent letter UI');
 }
}finally{socket?.close();proc.kill();server.close()}
