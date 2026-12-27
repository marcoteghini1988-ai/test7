#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R127_PIN||'c9e5316fe311cc575e519bdbe20641225e0d4707';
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
 let f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';if(f.endsWith('/'))f+='index.html';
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
 const width=Number(process.env.R128_WIDTH||393),height=width===393?852:920;const group=Number(process.env.R128_GROUP||0);
 const cities=['luce','terra'];
 const rec={width,height,group,checks:[],result:'FAIL'};
 await send('Page.enable');await send('Runtime.enable');
 const safe=async(q,ms=20000)=>tap(await wait(()=>touchRect(q),q,ms));
 const inside=(expr)=>ev('(()=>{const f=document.querySelector("dialog.officina-urbana-staging[open] iframe");if(!f?.contentDocument)return null;const doc=f.contentDocument,w=f.contentWindow;return ('+expr+')})()');
 const get=side=>inside('(()=>{const c=doc.getElementById("'+side+'Cell"),b=doc.getElementById("'+side+'Machine"),r=c?.getBoundingClientRect(), br=b?.getBoundingClientRect(),s=b?.querySelector(".r55-machine-native"),sr=s?.getBoundingClientRect(),p=JSON.parse(c?.dataset.r128Plate||"null"),a=JSON.parse(s?.dataset.r128Anchor||"null");if(!r?.width||!p)return null;const x=r.left+r.width*p[0],y=r.top+r.height*p[1];return {plate:p,empty:b.dataset.empty,ready:b.dataset.r55State,presentation:b.dataset.r55Presentation,model:b.dataset.r55ModelId,rarity:b.dataset.r55Rarity,mobility:b.dataset.r55Mobility,contact:s?.dataset.groundContact||null,hover:s?.dataset.idleAltitude||null,alpha:s?.dataset.r128Alpha||null,x,y,buttonX:br.left+br.width*.5,buttonY:br.top+br.height*.5,projected:a&&sr?{x:sr.left+sr.width*a[0],y:sr.top+sr.height*a[1]}:null,room:doc.getElementById("'+side+'Cell").querySelector(".workshop-room").src,visible:!doc.getElementById("inside")?.hidden&&c.getAttribute("aria-hidden")==="false",phase:c.dataset.phase}})()');
 async function visit(city){await send('Page.navigate',{url:baseOrigin+prefix+(city==='fulmine'?'fulmine/index.html':'campagna/territorio.html?c='+city)});await wait(()=>ev('window.CampagnaOfficina?.staged===true'),'native map workshop dispatch '+city,60000);}
 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 // Native ordinary stage catalog initializes the same owned machines as the user's collaudo.
 await send('Page.navigate',{url:baseURL});await wait(()=>ev('localStorage.getItem("eclissi-collaudo-inventario-completo:v1")==="done"'),'native trial owned catalog',120000);
 for(const city of cities){
   await visit(city);if(city==='fulmine'){const intro=await ev('(()=>{const b=[...document.querySelectorAll("button")].find(x=>x.textContent.trim()==="Entra in città"&&x.getBoundingClientRect().width>0);if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');if(intro){await tap(intro);await sleep(600)}}const opened=await ev('window.CampagnaOfficina.open({city:"'+city+'",label:"Officina · '+city+'",onClose:()=>{}})');assert.equal(opened,true);
   await wait(()=>inside('!!doc.getElementById("inside")&&!doc.getElementById("inside").hidden&&!!doc.querySelector("#supportCell[data-r128-plate]")'),'actual embedded workshop '+city,60000);
   for(const side of ['support','mother']){
     if(side==='mother')await safe('#motherTab');else {const st=await get(side);if(!st?.visible)await safe('#supportTab')}
     let s=await wait(async()=>{let x=await get(side);return x?.visible&&x?.empty==='true'?x:null},city+' '+side+' empty');
     await sleep(700);s=await get(side);assert.ok(Math.abs(s.buttonX-s.x)<=2&&Math.abs(s.buttonY-s.y)<=2,city+' '+side+' empty plate '+JSON.stringify(s));
     await safe('#'+side+'Machine');await safe('#controls button');
     const ready=await wait(async()=>{const v=await get(side);return v?.empty==='false'&&v?.ready==='ready'&&v.projected?v:null},city+' '+side+' model ready',90000);
     await sleep(250);const pos=await get(side);assert.ok(pos.projected&&Math.abs(pos.projected.x-pos.x)<=2&&Math.abs(pos.projected.y-pos.y)<=2,city+' '+side+' projected plate '+JSON.stringify(pos));
     if(pos.presentation==='sprite25d')assert.ok(pos.alpha&&pos.alpha!=='unavailable',city+' official art alpha proof');
     if(pos.presentation==='glb')assert.equal(pos.contact,pos.mobility==='airborne'?'hovering':'planted');
     rec.checks.push({city,side,emptyAnchor:s,placed:pos});await capture(width+'-'+city+'-'+side);
     const startText=await inside('doc.querySelector("#controls button")?.textContent');assert.match(startText||'',/Avvia prova di taratura/i);
     await safe('#controls button');const cover=await wait(()=>inside('(()=>{const c=doc.getElementById("'+side+'Cell");return c?.dataset.energized==="true"&&c.dataset.pareteChiusa==="true"?{closed:true,active:c.dataset.domeActive,anchor:c.dataset.r128Plate}:null})()'),city+' '+side+' real upgrade cover closes',10000);
     assert.equal(cover.closed,true);assert.equal(cover.active,'true');await capture(width+'-'+city+'-'+side+'-closed-cover');rec.checks.at(-1).actualCover=cover;

     // Keep the state user-selected; room navigation is the real UI. No selection fixtures.
   }
   await safe('#exit');await wait(()=>ev('!document.querySelector("dialog.officina-urbana-staging[open]")'),city+' native exit',15000);
 }
 assert.equal(rec.checks.length,cities.length*2);assert.equal(errors.length,0,errors.join(';'));rec.result='PASS';
 }catch(e){rec.error=String(e);console.error(e);await capture(width+'-'+group+'-failure').catch(()=>{})}
 rec.errors=errors;rec.proxyFailures=proxyFailures;console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}
