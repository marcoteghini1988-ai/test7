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
 if(f==='__qa-r196-shell.html'){res.setHeader('content-type','text/html');res.end(`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body,iframe{margin:0;width:100%;height:100%;border:0;display:block}</style><iframe src="campagna/territorio.html?c=${u.searchParams.get('c')}&battaglie=ufficiali"></iframe><script>window.qaBossDefeated=false;window.qaSend=()=>document.querySelector('iframe').contentWindow.postMessage({type:'campagna2040:stato-battaglie',status:{available:[],won:[],bossAvailable:!window.qaBossDefeated,bossDefeated:window.qaBossDefeated}},location.origin);addEventListener('message',e=>{if(e.data?.type==='campagna2040:richiesta-stato')qaSend()});</script>`);return;}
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

 await send('Page.enable');await send('Runtime.enable');
 const qa=resolve(process.argv[3]||'qa-r193-luce-arena');mkdirSync(qa,{recursive:true});
 const [w,h]=Number(process.env.R190_WIDTH)===720?[720,920]:[393,852];
 await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 const shot=async n=>{const z=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(qa,w+'-'+n+'.png'),Buffer.from(z.data,'base64'));};
 const cityEv=code=>ev(`(()=>{const D=document.querySelector('iframe').contentDocument,W=document.querySelector('iframe').contentWindow;const jade=[...D.querySelectorAll('#app > div')].find(x=>x.shadowRoot?.querySelector('.enter'))?.shadowRoot;return (${code});})()`);
 const select=async id=>{if(await cityEv(`D.querySelector('[data-edificio=${id}]')?.getAttribute('aria-pressed')!=='true'`))await cityEv(`(D.querySelector('[data-edificio=${id}]').click(),true)`);await wait(()=>cityEv(`D.querySelector('[data-edificio=${id}]')?.getAttribute('aria-pressed')==='true'&&!!jade`),id+' selected');};
 const records=[];
 for(const c of ['luce','acqua','ombra','metallo','ghiaccio','vento','gravita','fuoco','terra']){
  const url='http://127.0.0.1:'+port+prefix+'__qa-r196-shell.html?c='+c;
  await send('Page.navigate',{url});
  const ready=()=>cityEv(`D.querySelector('#app')?.dataset.citta===${JSON.stringify(c)}&&D.querySelectorAll('.edificio').length>=5&&D.querySelector('#stato')?.hidden`);
  for(let retry=0;retry<3;retry++){try{await wait(ready,c+' city ready',55000);break}catch(e){if(retry===2)throw e;await send('Page.navigate',{url})}}
  const ids=await cityEv(`[...D.querySelectorAll('.edificio')].map(x=>x.dataset.edificio)`);
  for(const id of ids){
   await select(id);
   const entry=await cityEv(`({hidden:jade.querySelector('.enter').hidden,text:jade.querySelector('.enter').innerText,display:W.getComputedStyle(jade.querySelector('.enter')).display})`);
   if(id==='arena'){assert.equal(entry.hidden,false);assert.equal(entry.text,'Sfida il boss');continue;}
   assert.equal(entry.hidden,true,c+' '+id+' generic entry before restore');assert.equal(entry.display,'none');
  }
  await select('locks');await shot(c+'-locked');
  await cityEv(`(jade.querySelector('.up').click(),true)`);
  await wait(()=>cityEv(`!!D.querySelector('#costo-restauro-territorio[open]')`),c+' confirm restoration');
  await cityEv(`([...D.querySelectorAll('#costo-restauro-territorio button')].find(b=>b.textContent==='Annulla').click(),true)`);
  assert.equal(await cityEv(`D.querySelector('[data-edificio=locks]').dataset.stato`),'rovina');assert.equal(await cityEv(`jade.querySelector('.enter').hidden`),true);
  // Use the real existing reconstruction dialog and real ledger methods for every ordinary structure.
  for(const id of ids.filter(x=>x!=='arena')){
   await select(id);await cityEv(`(jade.querySelector('.up').click(),true)`);
   await wait(()=>cityEv(`!!D.querySelector('#costo-restauro-territorio[open]')`),c+' '+id+' restore quote');
   await cityEv(`([...D.querySelectorAll('#costo-restauro-territorio button')].find(b=>b.textContent==='Conferma').click(),true)`);
   await wait(()=>cityEv(`D.querySelector('[data-edificio=${id}]').dataset.stato==='restaurato'&&!jade.querySelector('.enter').hidden`),c+' '+id+' restoration persisted in UI');
  }
  // Native same-origin fixture explicitly controls only the parent boss result.
  // It does not award or fake a victory in production code.
  await ev(`window.qaBossDefeated=true;window.qaSend();true`);await select('arena');
  await wait(()=>cityEv(`jade.querySelector('.enter').hidden`),c+' arena won but not restored');
  await cityEv(`(jade.querySelector('.up').click(),true)`);
  await wait(()=>cityEv(`D.querySelector('[data-edificio=arena]').dataset.stato==='restaurato'&&!jade.querySelector('.enter').hidden`),c+' arena now restored');
  await ev(`document.querySelector('iframe').contentWindow.__r196ReloadProbe=true;document.querySelector('iframe').contentWindow.location.reload();true`);
  await wait(()=>cityEv(`!W.__r196ReloadProbe&&D.querySelector('#app')?.dataset.citta===${JSON.stringify(c)}&&D.querySelectorAll('.edificio').length>=5&&D.querySelector('#stato')?.hidden`),c+' city reloaded',55000);
  for(const id of ids){await select(id);await wait(()=>cityEv(`D.querySelector('[data-edificio=${id}]').dataset.stato==='restaurato'&&!jade.querySelector('.enter').hidden`),c+' '+id+' durable restored entry');}
  await select('locks');await shot(c+'-restored');
  await cityEv(`(jade.querySelector('.enter').click(),true)`);
  await wait(()=>cityEv(`D.querySelector('#app')?.dataset.interno==='locks'||[...D.querySelectorAll('dialog[open]')].some(x=>!x.id?.startsWith('costo-'))`),c+' actual locks interior opened',45000);
  records.push({city:c,buildings:ids});console.log('PASS',c,ids.join(','));
 }
 writeFileSync(join(qa,'summary.json'),JSON.stringify(records,null,2));
 assert.equal(exceptions.length,0,JSON.stringify(exceptions));
 console.log('R196 nine maps: lock, cancellation, actual restoration confirmation, persisted reload, explicit boss route, arena restored: PASS '+w+'x'+h);
}finally{socket?.close();proc.kill();server.close()}
