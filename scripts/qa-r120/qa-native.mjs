#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R120_SHA;
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
const map=await (await fetch(root+'asset-map.json')).json();
const observed=new Set();
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';
 const remote=map.shared[f]?.[0]||root+f.split('/').map(encodeURIComponent).join('/');
 const mime=map.shared[f]?.[1]||map.paths[f]||type[extname(f)]||'application/octet-stream';
 let rsp;for(let i=0;i<3;i++){rsp=await fetch(remote,{signal:AbortSignal.timeout(30000)}).catch(()=>null);if(rsp?.ok||rsp?.status===404)break}
 if(!rsp?.ok){console.warn('Mirror failure',rsp?.status||502,f);res.writeHead(rsp?.status||502).end();return}
 const buf=Buffer.from(await rsp.arrayBuffer());observed.add(f);res.setHeader('content-type',mime);res.end(buf)
}catch(e){res.writeHead(502).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const baseURL='http://127.0.0.1:'+port+prefix+'index.html';const baseOrigin=new URL(baseURL).origin;
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'r95-library-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[];const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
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
 const hit=async(sel)=>tap(await wait(()=>touchRect(sel),sel));
 async function closeMapIfOpen(){const m=await touchRect('.pull-grip[aria-expanded="true"]');if(m){console.log('Closing map before Home building touch');await tap(m);await wait(async()=>!(await rect('.pull-grip[aria-expanded="true"]')),'map closed',6000);await sleep(550);}}
 // qv() is ONLY called after the terrain texture and patches have loaded
 // and the WebGL renderer's first animation frame runs. The six buttons are
 // created before those awaits, with unset style.left/top and overlap at a
 // CSS static fallback position. They are NOT ready merely when DOM exists.
 const projectedHome=()=>ev(`(()=>{const frame=document.querySelector('iframe.approved-village-city');if(!frame||frame.closest('[inert],[hidden]'))return null;const doc=frame.contentDocument;if(!doc)return null;const plots=[...doc.querySelectorAll('button[data-edificio-home]')];if(plots.length!==6)return null;const out=plots.map(e=>{const r=e.getBoundingClientRect(),img=e.querySelector('img[data-plot]');return{id:e.dataset.edificioHome,left:e.style.left,top:e.style.top,iw:img?.style.width,loaded:!!img?.complete&&img.naturalWidth>0,x:r.x,y:r.y,w:r.width,h:r.height};});if(out.some(p=>!p.left||!p.top||!p.iw||!p.loaded||p.w<20||p.h<20))return null;if(new Set(out.map(p=>p.left+':'+p.top)).size!==6)return null;return out;})()`);
 async function waitHomeProjection(){try{return await wait(async()=>{const a=await projectedHome();if(!a)return null;await sleep(300);const b=await projectedHome();if(JSON.stringify(a)!==JSON.stringify(b))return null;await sleep(300);const c=await projectedHome();if(JSON.stringify(b)!==JSON.stringify(c))return null;return c;},'Home real qv projection/terrain ready',150000);}catch(e){console.error('Home projection diagnostics',await ev(`(()=>{const f=document.querySelector('iframe.approved-village-city'),d=f?.contentDocument;return{outerText:document.body?.innerText?.slice(0,1000),frameSrc:f?.src,frameInert:f?.inert,frameRect:f?.getBoundingClientRect()?.toJSON(),message:d?.querySelector('#message')?.textContent,plots:[...(d?.querySelectorAll('button[data-edificio-home]')||[])].map(b=>({id:b.dataset.edificioHome,left:b.style.left,top:b.style.top,image:b.querySelector('img')?.src,loaded:b.querySelector('img')?.complete,naturalWidth:b.querySelector('img')?.naturalWidth,rect:b.getBoundingClientRect().toJSON()}))}})()`));await capture('home-projection-timeout-'+Date.now());throw e}}
 async function enterHomeBuilding(id,inside){const sel='button[data-edificio-home="'+id+'"]';await closeMapIfOpen();const projection=await waitHomeProjection();console.log('Home projected plots',projection);await capture('home-'+id+'-before-touch-'+Date.now());const target=await wait(()=>touchRect(sel),'touchable visible '+sel,30000);console.log('Native building tap',id,target);await tap(target);await sleep(500);await capture('home-'+id+'-after-touch-'+Date.now());
   // The building must be genuinely selected before pressing the entry button.
   await wait(async()=>await rect(sel+'[aria-pressed="true"]')||await rect(inside),'selected '+id,12000);
   if(!(await rect(inside))){await hit('button.enter,button#enter');}
   await wait(()=>rect(inside),'native room '+id,35000);
 }const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));};

 await send('Page.enable');await send('Runtime.enable');
 const report=[];
 async function skipGuides(){for(let n=0;n<8;n++){const q=await byText('^Salta$|^Skip$');if(!q)break;await tap(q);await sleep(450);}}
 async function boot(width,height){await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});let splash;for(let attempt=0;attempt<3;attempt++){await send('Page.navigate',{url:baseURL});try{splash=await wait(()=>byText('ENTRA ALLA BASE|ENTER.*BASE'),'base splash',45000);break}catch(e){console.warn('Retrying initial navigation',attempt,String(e))}}assert.ok(splash,'missing splash after 3 attempts');await tap(splash);const t=Date.now();while(Date.now()-t<55000){await closeMapIfOpen();if(await projectedHome())break;const input=await rect('input[type="text"]:not([hidden]),input:not([type]):not([hidden])');if(input){await tap(input);await send('Input.insertText',{text:'Collaudo QA dettaglio'});const conf=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(conf)await tap(conf);}const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(350)}await waitHomeProjection();}
 async function swipe(sel,left){const r=await wait(()=>rect(sel),sel);const x1=r.x+(left?.27:-.27)*r.w,x2=r.x+(left?-.27:.27)*r.w,y=r.y;await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y,id:1}]});for(let i=1;i<=12;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/12,y,id:1}]});await sleep(35)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`if(window!==top)window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.type==='eclissi:village-state'&&!e.data.state.__r112PresentationOnly)window.__r112Village=e.data.state});`});
 const width=Number(process.env.R120_WIDTH||393),height=width===393?852:920;
 const res={width,height,levels:[]};report.push(res);
 try{
 await boot(width,height);await skipGuides();
 const state=await wait(()=>ev(`document.querySelector('iframe.approved-village-city')?.contentWindow?.__r112Village`),'actual Home state');assert.ok(state.tracks&&state.restored);
 const sel='button[data-edificio-home="arena"]';
 await wait(()=>ev(`document.querySelector('iframe.approved-village-city')?.contentDocument?.querySelector('main')?.dataset.arenaEdge==='r120'`),'new authored terrain on actual renderer',30000);
 for(let level=1;level<=4;level++){
 const display=JSON.parse(JSON.stringify(state));display.tracks.arena.level=level;display.__r112PresentationOnly=true;
 await ev(`document.querySelector('iframe.approved-village-city').contentWindow.postMessage(${JSON.stringify({type:'eclissi:village-state',state:display})},location.origin)`);
 const val=await wait(()=>ev(`(()=>{const f=document.querySelector('iframe.approved-village-city'),d=f.contentDocument,e=d.querySelector(${JSON.stringify(sel)}),im=e.querySelector('img[data-plot]'),v=e.querySelector(${JSON.stringify(level===1?'.arena-corpo.pronto':'.volume-edificio[data-variant="arena-'+level+'"]')});if(!im?.complete||!im.naturalWidth||!im.src.endsWith(${JSON.stringify('arena-'+level+'.webp')})||!v)return null;const p=d.defaultView.getComputedStyle(e,'::before'),a=d.defaultView.getComputedStyle(e,'::after'),r=e.getBoundingClientRect();return{level:${level},width:r.width,x:r.x,y:r.y,bottom:r.bottom,images:v.children.length,ground:d.querySelector('main').dataset.arenaEdge,before:p.display,after:a.display,loaded:[...v.children].every(x=>x.complete&&x.naturalWidth>0),original:im.src}})()`),'layered arena L'+level,35000);
 assert.equal(val.ground,'r120');assert.equal(val.before,'none');assert.equal(val.after,'none');assert.equal(val.images,level===1?4:5);assert.ok(val.loaded);res.levels.push(val);
 await sleep(350);await capture(width+'-arena-'+level);
 }
 // Test real selected state and entry/return, restoring original presentation state first.
 await ev(`document.querySelector('iframe.approved-village-city').contentWindow.postMessage(${JSON.stringify({type:'eclissi:village-state',state})},location.origin)`);
 await sleep(500);
 await hit(sel);await wait(()=>rect(sel+'[aria-pressed=true]'),'genuine Arena selector');await capture(width+'-arena-selected');
 await hit('button.enter,button#enter');await wait(()=>rect('.arena-room, [data-arena-room], .arena-corridor, [data-arena-carousel]'),'native Arena',45000);await skipGuides();await capture(width+'-arena-inside');res.entered=true;
 const back=await wait(()=>touchRect('button.eclissi-room-return'),'native return',30000);
 await tap(back);await waitHomeProjection();await capture(width+'-arena-returned');res.returned=true;
 // Biblioteca: verify real exterior image, selected/deselected, real entry and return.
 const libSel='button[data-edificio-home="command"]';
 const libImage=await wait(()=>ev(`(()=>{const d=document.querySelector('iframe.approved-village-city')?.contentDocument,e=d?.querySelector(${JSON.stringify('button[data-edificio-home="command"]')}),im=e?.querySelector('img[data-plot]');return im?.complete&&im.naturalWidth===228&&im.naturalHeight===140&&im.src.endsWith('biblioteca-helios.webp')?{src:im.src,width:im.naturalWidth,height:im.naturalHeight,pressed:e.getAttribute('aria-pressed')}:null})()`),'detached original-sized library outer illustration');res.library=libImage;await capture(width+'-library-normal');
 await hit(libSel); await wait(()=>rect(libSel+'[aria-pressed="true"]'),'Biblioteca selected');await sleep(300);await capture(width+'-library-selected');
 await hit(libSel);await wait(()=>rect(libSel+'[aria-pressed="false"]'),'Biblioteca deselected');await sleep(300);await capture(width+'-library-deselected');
 await enterHomeBuilding('command','.gallery');await skipGuides();await capture(width+'-library-inside');res.libraryEntered=true;
 const libBack=await wait(()=>touchRect('button.library-return,button.eclissi-room-return'),'library return');await tap(libBack); await waitHomeProjection(); await capture(width+'-library-returned');res.libraryReturned=true;assert.ok(observed.has('world2475/scripts/overhaul/biblioteca-helios.webp'),'new detached library received');

 assert.ok(observed.has('world2475/scripts/overhaul/helios-arena-r120.webp'),'terrain asset received via native renderer'); for(const name of ['arena-base-facciata.webp','sez-arena-2-facciata.webp','sez-arena-3-facciata.webp','sez-arena-4-facciata.webp']) assert.ok(observed.has('world2475/scripts/overhaul/volumi/'+name),'new glass facade asset received '+name);
 assert.ok(observed.has('soundscape-r81/assets/r92-home-outdoors.ogg'),'Home ambience requested');
 }catch(e){res.error=String(e);await capture(width+'-failure').catch(()=>{});}
 writeFileSync(join(out,'report.json'),JSON.stringify({report,errors,dialogs,assetReceived:[...observed].filter(x=>x.includes('r120')||x.includes('biblioteca')||x.includes('facciata')),presentationOnly:true},null,2));
 console.log(JSON.stringify({report,errors,dialogs}));if(res.error)process.exitCode=1;
}finally{socket?.close();proc.kill();server.close();}
