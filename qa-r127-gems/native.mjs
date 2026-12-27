#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R127_PIN||'446630bbf2854b4cbe6568816c554adbe9b6bcdb';
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
const map=JSON.parse(readFileSync(join(dir,'asset-map.json'),'utf8'));
const observed=new Set(),cache=new Map(),pending=new Map(),proxyFailures=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function remoteGet(f,remote,known){
 if(cache.has(f))return cache.get(f);
 if(pending.has(f))return pending.get(f);
 const task=(async()=>{
  let last=0,reason='';
  for(let i=0;i<7;i++){
   try{
    // Bypass a failed raw edge only for a retry of the same public pinned asset.
    const url=i&&remote.includes('raw.githubusercontent.com')?remote+(remote.includes('?')?'&':'?')+'qa-r123-retry='+i:remote;
    const rsp=await fetch(url,{signal:AbortSignal.timeout(60000)});
    last=rsp.status;
    if(rsp.ok){
     const buf=Buffer.from(await rsp.arrayBuffer());cache.set(f,buf);
     if(i)console.log('Proxy recovered',f,'attempt',i+1,buf.length);
     return buf;
    }
    reason='HTTP '+rsp.status;
    if(last===404&&!known)break;
   }catch(e){reason=String(e);last=0}
   await pause(Math.min(5000,350*2**i)+Math.random()*180)
  }
  proxyFailures.push({path:f,status:last,reason});console.error('PROXY_FINAL_FAILURE',f,last,reason);
  return null;
 })();
 pending.set(f,task);
 try{return await task}finally{pending.delete(f)}
}
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';
 const local=resolve(dir,f);if(local.startsWith(dir+'/')&&existsSync(local)&&statSync(local).isFile()){observed.add(f);res.setHeader('content-type',map.paths[f]||type[extname(f)]||'application/octet-stream');createReadStream(local).pipe(res);return}
 const remote=map.shared[f]?.[0]||root+f.split('/').map(encodeURIComponent).join('/');
 const mime=map.shared[f]?.[1]||map.paths[f]||type[extname(f)]||'application/octet-stream';
 const buf=await remoteGet(f,remote,!!(map.shared[f]||map.paths[f]));
 if(!buf){res.writeHead(502).end();return}
 observed.add(f);res.setHeader('content-type',mime);res.end(buf)
}catch(e){console.error('PROXY_ERROR',String(e));res.writeHead(502).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const baseURL='http://127.0.0.1:'+port+prefix+'index.html';const baseOrigin=new URL(baseURL).origin;
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'r95-library-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[],loaderErrors=[],cast=[],recording=false;const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Page.screencastFrame'){
 if(recording){const file='cast-'+String(cast.length).padStart(5,'0')+'.jpg';writeFileSync(join(out,file),Buffer.from(m.params.data,'base64'));cast.push({file,t:m.params.metadata.timestamp||Date.now()/1000})}
 void send('Page.screencastFrameAck',{sessionId:m.params.sessionId});
 }else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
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

 const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));};
 const width=Number(process.env.R127_WIDTH||393),height=width===393?852:920;const rec={width,height,fixtureOnly:true,claims:[],result:'FAIL'};
 const ids=['fulmine','luce','acqua','ombra','metallo','ghiaccio','vento','fuoco','terra','gravita'];const ledgerKey='eclissi.campagna.chiave-cripta.v1';
 const safeTap=async(sel,ms=20000)=>tap(await wait(()=>touchRect(sel),sel,ms));
 const status=()=>ev(`window.EclissiAnelloCripta?.puzzleStatus()`);const raw=()=>ev(`localStorage.getItem('${ledgerKey}')`);
 const goto=async(p)=>{await send('Page.navigate',{url:baseOrigin+prefix+p});await wait(()=>ev(`!!window.EclissiAnelloCripta?.placeDoorGem`),'canonical stage ledger loaded',60000);};
 const fixture=(k,v)=>ev(`localStorage.setItem(${JSON.stringify(k)},${JSON.stringify(JSON.stringify(v))});true`);
 async function moduleOpen(api,dialog){assert.ok(await wait(()=>ev(`typeof window[${JSON.stringify(api)}]?.open==='function'`),api,60000));const opened=await ev(`window[${JSON.stringify(api)}].open({onClose:()=>{}})`);assert.equal(opened,true,api);await wait(()=>rect(dialog),dialog,20000)}
 async function claim(id,dialog,actions,close,api){const previous=await raw();const before=await status();assert.ok(!before.ownedClues.includes(id));await actions();const q=await wait(async()=>{let x=await status();return x.ownedClues.includes(id)&&x.allGems!==undefined?x:null},id+' receipt');assert.equal(await ev(`window.EclissiAnelloCripta.hasReceipt('${id}')`),true);assert.equal(q.ownedClues.length,before.ownedClues.length+1);assert.equal(q.door.gems.length,0);assert.notEqual(await raw(),previous);await capture(width+'-'+id+'-receipt');if(close)await safeTap(close);let stored=await raw();await safeTap(dialog+' .eclissi-room-return, '+dialog+' .tf-exit, '+dialog+' .specchi-exit, '+dialog+' .tr-exit');await wait(async()=>!(await rect(dialog)),id+' close');assert.equal(await raw(),stored);rec.claims.push({id,count:q.ownedClues.length,allGems:q.allGems});}
 await send('Page.enable');await send('Runtime.enable');
 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await goto('campagna/territorio.html?c=acqua');await wait(()=>rect('#strutture button[data-edificio="landmark"]'),'real aqua landmark building',60000);await wait(()=>ev(`typeof window.LoggiaMaree?.open==='function'`),'aquatic landmark module');
 // No real save touched; fixtures represent already-cleared three guards, but
 // no reward is prefilled. Every actual final-scene claim is a real CDP touch.
 for(const [k,v] of [['eclissi.collaudo.acqua.loggia.v1',{cleared:3}],['eclissi.collaudo.ombra.castello.v1',{won:[0,1,2]}],['eclissi.collaudo.metallo.terminal.v1',{cleared:3}],['eclissi.collaudo.ghiaccio.belvedere.v1',3],['eclissi.collaudo.vento.belvedere.v1',[0,1,2]],['eclissi.collaudo.fuoco.braciere.v1',{won:[0,1,2]}],['eclissi.collaudo.terra.galleria.v1',3],['eclissi.collaudo.gravita.pendolo.v1',{won:[0,1,2]}]])await fixture(k,v);
 assert.equal((await status()).ownedClues.length,0);
 // First use the actual map building touch, then the native entrance button.
 await safeTap('#strutture button[data-edificio="landmark"]');await safeTap('button.enter',12000);await wait(()=>rect('#loggia-delle-maree[open]'),'real aquatic landmark opened',12000);
 await claim('acqua','#loggia-delle-maree[open]',async()=>{await safeTap('.loggia-altare');await safeTap('.loggia-premio button[aria-label*="Raccogli"]')},'.loggia-premio button[aria-label="Chiudi ricompensa"]');
 // The remaining entry APIs are precisely those dispatched by territorio.js.
 // Use them on the same origin and exercise every real claim button natively.
 await moduleOpen('CastelloSoglia','#castello-della-soglia[open]');await claim('ombra','#castello-della-soglia[open]',async()=>{await safeTap('.castello-varco');await safeTap('.castello-altare');await safeTap('.castello-premio button[aria-label*="Raccogli"]')},'.castello-premio button[aria-label="Chiudi ricompensa"]');
 await moduleOpen('TerminaleMetallo','#terminale-metallo[open]');await claim('metallo','#terminale-metallo[open]',async()=>{await safeTap('.term-container');await safeTap('.term-prize button[aria-label*="Raccogli"]')},'.term-prize button[aria-label="Chiudi ricompensa"]');
 await moduleOpen('GhiaccioLandmark','#belvedere-del-prisma[open]');await claim('ghiaccio','#belvedere-del-prisma[open]',async()=>{await safeTap('.ib-gem');await safeTap('.ib-prize button[aria-label="Raccogli"], #belvedere-del-prisma button[aria-label="Raccogli"]')},'#belvedere-del-prisma button[aria-label="Chiudi premio"]');
 await moduleOpen('VentoLandmark','#belvedere-arpe-eolie[open]');await claim('vento','#belvedere-arpe-eolie[open]',async()=>{await safeTap('.wl-altar');await safeTap('.wl-prize button[aria-label*="Raccogli"]')},'.wl-prize button[aria-label="Chiudi ricompensa"]');
 await moduleOpen('FuocoBraciere','#braciere-della-soglia[open]');await claim('fuoco','#braciere-della-soglia[open]',async()=>{await safeTap('.braciere-varco');await safeTap('.braciere-altare');await safeTap('.braciere-premio button[aria-label*="Raccogli"]')},'.braciere-premio button[aria-label="Chiudi ricompensa"]');
 await moduleOpen('TerraLandmark','#gallerie-vena-nera[open]');await claim('terra','#gallerie-vena-nera[open]',async()=>{await safeTap('.tr-gem');const p=await wait(()=>byText('^Raccogli$'),'Terra receipt collect');await tap(p)},null);
 await moduleOpen('GravitaLandmark','#pendolo-due-cieli[open]');await claim('gravita','#pendolo-due-cieli[open]',async()=>{await safeTap('.pendolo-altare');await safeTap('.pendolo-premio button[aria-label*="Raccogli"]')},'.pendolo-premio button[aria-label="Chiudi ricompensa"]');
 // Luce actually traverses its three existing watch-only stages and touches the reward.
 await moduleOpen('CasaSpecchiLuce','#casa-degli-specchi[open]');await claim('luce','#casa-degli-specchi[open]',async()=>{for(let i=0;i<3;i++){await safeTap('.specchi-touch');await safeTap('.specchi-vignetta button[aria-label="Continua dopo il dialogo"]')}await safeTap('.specchi-touch');await safeTap('.specchi-premio button[aria-label*="Raccogli"]')},null);
 assert.equal((await status()).ownedClues.length,9);assert.equal((await status()).allGems,false);
 // Fulmine is independent and deliberately gives SEPARATE gem & clue receipts.
 await goto('fulmine/index.html');await moduleOpen('FulmineTorre','dialog.tf-room[open]');for(let i=0;i<3;i++){await safeTap('.tf-floor[data-piano="'+i+'"] .tf-presenza');await wait(()=>ev(`document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza')?.getAttribute('aria-label')?.startsWith('Parla:')`),'tower guard settled '+i,45000);await safeTap('.tf-floor[data-piano="'+i+'"] .tf-stair-up');await wait(()=>ev(`document.querySelector('dialog.tf-room')?.dataset.piano==='${i+1}'`),'tower next floor')}
 await safeTap('.tf-baule-vetta');await safeTap('.tf-r74-reward[data-kind="fragment"]');await wait(()=>ev(`window.EclissiAnelloCripta.read().fragments.fulmine===true`),'Fulmine gem');assert.equal((await status()).allGems,true);assert.equal((await status()).ownedClues.length,9);await safeTap('.tf-r74-reward[data-kind="clue"]');await wait(()=>ev(`window.EclissiAnelloCripta.hasReceipt('fulmine')`),'Fulmine clue');await capture(width+'-fulmine-receipt');rec.claims.push({id:'fulmine',count:10,allGems:true});const saved=await raw();
 // Reload the actual top entry; all receipts survive. No door socket or portal is granted.
 await goto('index.html');const final=await status();assert.equal(final.ownedClues.length,10);assert.equal(final.allGems,true);assert.equal(final.door.gems.length,0);assert.equal(final.complete,false);assert.equal(final.portalReady,false);assert.equal(await raw(),saved);for(const id of ids)assert.ok(await ev(`window.EclissiAnelloCripta.hasReceipt('${id}')`));
 assert.equal(errors.length,0,'runtime JS errors '+errors.join(';'));rec.proxyFailures=proxyFailures;rec.result='PASS';
 }catch(e){rec.error=String(e);console.error(e);await capture(width+'-failure').catch(()=>{})}
 rec.errors=errors;rec.dialogs=dialogs;rec.proxyFailures=proxyFailures;rec.loaderErrors=loaderErrors;console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}
