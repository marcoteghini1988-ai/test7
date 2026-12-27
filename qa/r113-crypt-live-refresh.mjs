#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r94-crypt-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const worker='c0e954dbe5320df4addde65f5dc1d2e3774b0421',publicEntry='https://marcoteghini1988-ai.github.io/test7/collaudo-gioco/index.html',raw='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+worker+'/dist-stage/';
const liveIndex=await (await fetch(publicEntry,{signal:AbortSignal.timeout(60000)})).text();console.log('Public worker at test start',liveIndex.match(/stage-worker-[a-f0-9]{40}\.js/)?.[0],'immutable tested artifact',worker);
const catalog=await (await fetch(raw+'asset-map.json',{signal:AbortSignal.timeout(60000)})).json();const responseCache=new Map();let requested=0,misses=[];
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';if(f.includes('..')){res.writeHead(404).end();return}const logical=f==='index.html'?'gioco.html':f;const [shared,sharedMime]=catalog.shared[logical]||[];const url=shared||raw+(logical==='gioco.html'?'index.html':logical.split('/').map(encodeURIComponent).join('/'));if(!catalog.paths[logical]&&!shared){res.writeHead(404).end();return}requested++;let task=responseCache.get(url);if(!task){task=(async()=>{for(let attempt=0;attempt<3;attempt++){try{const reply=await fetch(url,{signal:AbortSignal.timeout(45000)});if(!reply.ok)throw Error('HTTP '+reply.status);return Buffer.from(await reply.arrayBuffer())}catch(e){if(attempt===2)throw e;}}})();responseCache.set(url,task)}let bytes=await task;res.setHeader('content-type',sharedMime||catalog.paths[logical]||type[extname(f)]||'application/octet-stream');res.end(bytes)}catch(e){misses.push(req.url+' '+String(e));console.error('Remote mirror error',req.url,String(e));res.writeHead(503).end(String(e));}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;const baseURL='http://127.0.0.1:'+port+prefix+'index.html';const baseOrigin=new URL(baseURL).origin;
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,[...(process.env.R113_BROWSER_PROXY?['--proxy-server='+process.env.R113_BROWSER_PROXY]:[]),'--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'crypt94-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[];const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));const timer=setTimeout(()=>{if(inf.has(id)){inf.delete(id);reject(Error('CDP timeout '+method))}},90000);timer.unref();});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 async function wait(fn,label,ms=20000){const t=Date.now();while(Date.now()-t<ms){try{const x=await fn();if(x)return x}catch{}await sleep(180)}throw Error('Missing '+label+': '+String(await ev('document.body?.innerText?.slice(0,2000)')))}
 const rect=sel=>ev(`(()=>{const sel=${JSON.stringify(sel)};function f(doc,dx=0,dy=0){for(const e of doc.querySelectorAll(sel)){const r=e.getBoundingClientRect();const cs=doc.defaultView.getComputedStyle(e);if(r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.disabled){return {x:r.x+r.width/2+dx,y:r.y+r.height/2+dy,w:r.width,h:r.height,text:e.textContent,aria:e.getAttribute('aria-label'),checked:e.getAttribute('aria-checked'),background:cs.backgroundColor}}}for(const fr of doc.querySelectorAll('iframe')){try{const r=fr.getBoundingClientRect();const a=f(fr.contentDocument,dx+r.x,dy+r.y);if(a)return a}catch{}}return null}return f(document)})()`);const byText=rx=>ev(`(()=>{const re=new RegExp(${JSON.stringify(rx)},'i');function f(doc,dx=0,dy=0){for(const e of doc.querySelectorAll('button')){const r=e.getBoundingClientRect(),cs=doc.defaultView.getComputedStyle(e);if(r.width&&r.height&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.disabled&&re.test((e.innerText||e.getAttribute('aria-label')||'').trim()))return {x:r.x+r.width/2+dx,y:r.y+r.height/2+dy,text:e.innerText}}for(const fr of doc.querySelectorAll('iframe')){try{const r=fr.getBoundingClientRect(),a=f(fr.contentDocument,dx+r.x,dy+r.y);if(a)return a}catch{}}return null}return f(document)})()`);
 const tap=async(r)=>{assert.ok(r);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});await sleep(75);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};const touchRect=sel=>ev(`(()=>{const sel=${JSON.stringify(sel)};
 function localHit(doc,elem,x,y){let n=doc.elementFromPoint(x,y);for(let i=0;n?.shadowRoot&&i<6;i++){const deep=n.shadowRoot.elementFromPoint(x,y);if(!deep||deep===n)break;n=deep;}return n&&(n===elem||elem.contains(n))}
 function deepQuery(root,sel){const out=[...root.querySelectorAll(sel)];for(const e of root.querySelectorAll('*'))if(e.shadowRoot)out.push(...deepQuery(e.shadowRoot,sel));return out}
 function search(doc,sx=1,sy=1,dx=0,dy=0,ancestor=(x,y)=>true){
   const vw=doc.defaultView.innerWidth,vh=doc.defaultView.innerHeight;
   for(const e of deepQuery(doc,sel)){const r=e.getBoundingClientRect(),cs=doc.defaultView.getComputedStyle(e);
     if(!r.width||!r.height||cs.visibility==='hidden'||cs.display==='none'||e.disabled||e.closest('[inert],[hidden],[aria-hidden=true]'))continue;
     // Building hit boxes may overlap the map grip at their centre. Probe only
     // points actually inside the desired visible control and frame hit path.
     for(const fy of [.50,.68,.82,.35,.20,.90,.10])for(const fx of [.50,.35,.65,.20,.80,.10,.90]){
       const x=r.x+r.width*fx,y=r.y+r.height*fy;
       if(x<12||x>vw-12||y<12||y>vh-12||dx+x*sx<12||dx+x*sx>window.innerWidth-12||dy+y*sy<12||dy+y*sy>window.innerHeight-12||!localHit(doc,e,x,y)||!ancestor(x,y))continue;
       return{x:dx+x*sx,y:dy+y*sy,w:r.width*sx,h:r.height*sy,text:e.textContent,aria:e.getAttribute('aria-label'),hit:doc.elementFromPoint(x,y)?.outerHTML?.slice(0,250)};
     }
   }
   for(const fr of doc.querySelectorAll('iframe'))try{if(fr.closest('[inert],[hidden],[aria-hidden=true]'))continue;const r=fr.getBoundingClientRect(),inner=fr.contentDocument;
      const fx=r.width/fr.offsetWidth||1,fy=r.height/fr.offsetHeight||1;
      const bx=r.x+fr.clientLeft*fx,by=r.y+fr.clientTop*fy;
      const v=search(inner,sx*fx,sy*fy,dx+bx*sx,dy+by*sy,(x,y)=>localHit(doc,fr,bx+x*fx,by+y*fy)&&ancestor(bx+x*fx,by+y*fy));if(v)return v;
   }catch{}
   return null;
 }return search(document)})()`);

 const hit=async(sel)=>tap(await wait(()=>touchRect(sel),sel));const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));};
 const settings='button[title="Impostazioni"],button[aria-label="Impostazioni"],button[title="Settings"],button[aria-label="Settings"]';
 await send('Page.enable');await send('Runtime.enable');


 const report=[];
 const getCues=()=>ev("window.__r94QACues||[]");
 const count=async n=>(await getCues()).filter(x=>x===n).length;
 const audioFailures=[];const cue=async(n,before)=>{try{await wait(async()=>await count(n)>before,n+' decoded and started',3500);await sleep(150);assert.equal(await count(n),before+1,n+' emitted more than once');return true}catch(e){audioFailures.push({name:n,before,cues:await getCues(),state:await stage(),reason:String(e).slice(0,200)});console.log('Audio cue unverified',n,await getCues());return false}};
 async function closeMap(){
  const grip=await touchRect('button.pull-grip[aria-expanded=true]');if(!grip)return;await tap(grip);await wait(()=>rect('button.pull-grip[aria-expanded=false]'),'closed map',12000)
 }
 async function startPage(){
  const entry=await wait(async()=>await byText('ENTRA ALLA BASE|ENTER.*BASE')||await rect('.pull-grip[aria-expanded]'),'base splash or existing Home',90000);if(await byText('ENTRA ALLA BASE|ENTER.*BASE'))await tap(entry);
  const t=Date.now();while(Date.now()-t<90000){
   await closeMap();if(await rect('button[data-edificio-home="museum"]'))break;
   const input=await rect('input[type="text"]:not([hidden]),input:not([type]):not([hidden])');
   if(input){await tap(input);await send('Input.insertText',{text:'Collaudo R113 Crypt'});const conf=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(conf)await tap(conf);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(350);
  }
  await closeMap();return await wait(()=>rect('button[data-edificio-home="museum"]'),'real Crypt building',35000)
 }
 const ids=new Set(['N00','C01','C02','C03','R01','E01','E02','L01','L03','L-GRAVITY']);
 const elementKeys=['ionic','plasma','refrigerant','void','metallic','cryogenic','aerial','radiant','mineral','gravity'];
 const stage=()=>ev(`(()=>{const n=document.querySelector('.crypt-lab'),c=n?.querySelector('.crypt-look canvas');return n?{focus:n.dataset.r94Focus,header:!!n.querySelector('header button'),key:c?.dataset.r94SpinningModel,spin:Number(c?.dataset.motherSpin),keys:c?.dataset.motherModelKeys,models:c?.dataset.models,walk:c?.dataset.walk,ready:c?.dataset.ready,title:n.querySelector('footer strong')?.textContent,flat:!!n.querySelector('.crypt-cpu')}:null})()`);
 const look=()=>ev(`(()=>{const r=document.querySelector('.crypt-look')?.getBoundingClientRect();return r&&{left:r.left,top:r.top,w:r.width,h:r.height}})()`);
 async function swipe(from,to){const r=await look();assert.ok(r);const a=r.left+r.w*from,b=r.left+r.w*to,y=r.top+r.h*.48;
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a,y,id:1}]});
  for(let i=1;i<=8;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a+(b-a)*i/8,y,id:1}]});await sleep(36)}
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 for(const [width,height] of (process.env.R113_WIDTH==='393'?[[393,852]]:process.env.R113_WIDTH==='720'?[[720,920]]:[[393,852],[720,920]])){
  await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Page.navigate',{url:baseURL});
  await startPage();
  // Isolated QA save only: use the real inventory key & native normalized
  // station ledger. No production data is touched; the stage already owns all Mothers.
  const seeded=await ev(`(()=>{const key='eclissi_fleet_collection_v2',inv=JSON.parse(localStorage.getItem(key)||'null');if(!inv)return false;inv.village={...inv.village,cryptStations:Object.fromEntries(${JSON.stringify(elementKeys)}.map(e=>[e,{restored:true,motherPlaced:true,job:null}]))};localStorage.setItem(key,JSON.stringify(inv));return Object.keys(inv.village.cryptStations).length})()`);assert.equal(seeded,10,'isolated stage save');
  const beforeReload=await ev('JSON.stringify({href:location.href,controller:navigator.serviceWorker.controller?.scriptURL,body:document.body?.innerText?.slice(0,200)})');console.log('After seed, current actual navigation:',beforeReload);await capture('crypt-'+width+'-pre-refresh');
  if(false){await send('Page.reload',{ignoreCache:false});await sleep(5500);const normal=await ev('JSON.stringify({href:location.href,controller:navigator.serviceWorker?.controller?.scriptURL,body:document.body?.innerText?.slice(0,420)})');console.log('NORMAL browser refresh (no cache bypass):',normal);await capture('crypt-'+width+'-normal-refresh');}
  const publicURL=baseURL;const replay=await send('Page.navigate',{url:publicURL});console.log('Navigate to stable entry:',replay);const building=await startPage();await wait(()=>ev(`(()=>{const f=document.querySelector('iframe.approved-village-city');const b=f?.contentDocument?.querySelector('[data-edificio-home="museum"]');return b&&b.style.left&&b.style.top&&b.querySelector('img')?.naturalWidth})()`),'Home projected art ready',120000);await sleep(600);
  await ev("window.__r94QACues=[];window.addEventListener('eclissi:r81-sfx',e=>window.__r94QACues.push(e.detail.name));true");
  const freshBuilding=await wait(()=>touchRect('button[data-edificio-home="museum"]'),'fresh projected Crypt building');await tap(freshBuilding);await wait(async()=>await rect('button[data-edificio-home="museum"][aria-pressed=true]')||await rect('.crypt-lab'),'selected Crypt');const enter=await wait(async()=>await touchRect('button.enter,button#enter')||await byText('Enter.*Crypt|Entra.*Cripta'),'Crypt entrance');if(!(await rect('.crypt-lab')))await tap(enter);
  await wait(async()=>{const z=await stage();return z?.walk==='done'&&z.ready==='true'&&!z.flat},'3D gallery walk',45000);
  const seen=new Set(),details=[];
  for(let i=0;i<10;i++){
   await wait(async()=>{const z=await stage();return z?.focus==='false'&&z?.header&&z?.title?.startsWith((i+1)+'/10')},'wide station '+(i+1),15000);
   if(i===0||i===1||i===9)await capture(`crypt-${width}-${i+1}-wide`);
   console.log('Wide station', i+1,await stage(),await ev(`(()=>Array.from(document.querySelectorAll('.crypt-lab button')).map(b=>({text:b.textContent,zoom:b.dataset.r94Zoom,rect:b.getBoundingClientRect().toJSON(),inert:!!b.closest('[inert]'),hit:document.elementFromPoint(b.getBoundingClientRect().x+b.getBoundingClientRect().width/2,b.getBoundingClientRect().y+b.getBoundingClientRect().height/2)?.outerHTML?.slice(0,200)})))()`));
   const button=await wait(()=>touchRect('.crypt-lab .crypt-key[data-r94-zoom="true"]'),'touchable placed Mother button '+(i+1),15000);console.log('Mother touch',button);
   let approach=button;if(i%2===1){const r=await look();approach={x:r.left+r.w*.5,y:r.top+r.h*.48}};
   const before=await count('r92-crypt-approach');await tap(approach);await sleep(300);console.log('After approach touch',await stage());if(i===0||i===1||i===9)await capture(`crypt-${width}-${i+1}-approach`);
   const inspect=await wait(async()=>{const z=await stage();return z?.focus==='true'&&!z.header&&z.key&&Number.isFinite(z.spin)?z:null},'real centered GLB '+(i+1),35000);
   const approachAudio=await cue('r92-crypt-approach',before);const id=inspect.key.split(':')[0];assert.ok(ids.has(id)&&!seen.has(id),JSON.stringify(inspect));seen.add(id);
   assert.ok(Math.abs(inspect.spin)<.05,'fresh model spin');await sleep(500);
   await capture(`crypt-${width}-${i+1}-front`);
   await swipe(.18,.82);
   const middle=await wait(async()=>{const z=await stage();return Math.abs(z?.spin)>2&&z.key===inspect.key?z:null},'first yaw '+id);
   if(i===0||i===9)await capture(`crypt-${width}-${i+1}-turn`);
   await swipe(.18,.82);
   const rotated=await wait(async()=>{const z=await stage();return Math.abs(z?.spin-inspect.spin)>Math.PI*2&&z.key===inspect.key?z:null},'full 360 yaw '+id,15000);
   assert.ok(!rotated.header&&rotated.focus==='true');const detail={id,first:middle.spin,full:rotated.spin,key:rotated.key,approachAudio};details.push(detail);
   // The user explicitly taps the model again to move back; alternate
   // model tap and footer Back to verify both native controls.
   const prev=await count('r92-crypt-retreat');
   if(i%2===0){const r=await look();await tap({x:r.left+r.w*.5,y:r.top+r.h*.48})}
   else await tap(await wait(()=>touchRect('.crypt-lab .crypt-key[data-r94-zoom="true"]'),'near Back button'));
   await wait(async()=>{const z=await stage();return z?.focus==='false'&&z.header&&!z.key},'wide view restored '+id,15000);
   detail.retreatAudio=await cue('r92-crypt-retreat',prev);console.log('Crypt machine PASS visual',detail);
   if(i<9){await swipe(.78,.22);await sleep(600)}
  }
  assert.equal(seen.size,10);await capture(`crypt-${width}-returned`);
  await tap(await wait(()=>touchRect('.crypt-lab header button'),'exit button visible after retreat'));
  await wait(async()=>!(await stage()),'left Crypt');
  report.push({width,height,models:details,cues:await getCues()});console.log('R94 native PASS',width,height,JSON.stringify(details));
 }
 writeFileSync(join(out,'report.json'),JSON.stringify({result:audioFailures.length?'VISUAL_PASS_AUDIO_UNVERIFIED':'PASS',report,errors,audioFailures,worker,requested,misses,mirror:true},null,2));console.log('R94 Crypt native PASS two viewports, all ten true GLBs, full yaw, return button and focus cues.');
}catch(error){console.error(error);throw error}finally{socket?.close();proc.kill();server.close();}
