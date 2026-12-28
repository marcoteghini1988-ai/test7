#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R127_PIN||'df2c113532a23b99c9821be1569d8fb5da02dd53';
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
    let url=i&&remote.includes('raw.githubusercontent.com')?remote+(remote.includes('?')?'&':'?')+'qa-r131-retry='+i+'-'+Date.now():remote;
    if(i===5&&remote.includes('raw.githubusercontent.com')){const u=new URL(remote),parts=u.pathname.split('/').filter(Boolean);if(parts.length>3)url='https://github.com/'+parts.slice(0,2).join('/')+'/raw/'+parts.slice(2).join('/')+'?qa-r131-retry='+Date.now();}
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
 const width=Number(process.env.R131_WIDTH||393),height=width===393?852:920;const group=Number(process.env.R131_GROUP||0);
 const cities=[['fulmine','luce','acqua','ombra','metallo'],['ghiaccio','vento','fuoco','terra','gravita']][group];
 const rec={width,height,group,checks:[],result:'FAIL'};let startedUpgrade=false;
 await send('Page.enable');await send('Runtime.enable');
 // For pinned public official support artwork, use exact-byte native proxy
 // fulfillment to avoid transient external CDN 503/CORS in headless CI.
 socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method!=='Fetch.requestPaused')return;void(async()=>{
    const {requestId,request}=m.params;try{
      const buf=await remoteGet('external:'+request.url,request.url,true);
      if(!buf){await send('Fetch.failRequest',{requestId,errorReason:'Failed'});return;}
      const path=new URL(request.url).pathname;
      await send('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:type[extname(path)]||'application/octet-stream'},{name:'Access-Control-Allow-Origin',value:'*'},{name:'Cache-Control',value:'max-age=3600'}],body:buf.toString('base64')});
    }catch(err){console.error('External asset proxy',request.url,String(err));try{await send('Fetch.failRequest',{requestId,errorReason:'Failed'})}catch{}}
 })()});
 await send('Fetch.enable',{patterns:[{urlPattern:'https://raw.githubusercontent.com/*/public/assets/support-machines/*',requestStage:'Request'}]});
 const safe=async(q,ms=20000)=>tap(await wait(()=>touchRect(q),q,ms));
 const inside=(expr)=>ev('(()=>{const f=document.querySelector("dialog.officina-urbana-staging[open] iframe");if(!f?.contentDocument)return null;const doc=f.contentDocument,w=f.contentWindow;return ('+expr+')})()');
 const get=side=>inside('(()=>{const c=doc.getElementById("'+side+'Cell"),b=doc.getElementById("'+side+'Machine"),r=c?.getBoundingClientRect(), br=b?.getBoundingClientRect(),s=b?.querySelector(".r55-machine-native"),sr=s?.getBoundingClientRect(),p=JSON.parse(c?.dataset.r128Plate||"null"),a=JSON.parse(s?.dataset.r128Anchor||"null");if(!r?.width||!p)return null;const visual=JSON.parse(s?.dataset.r131Visual||"null");const crew=c.querySelector(".r55-workshop-technician");const x=r.left+r.width*p[0],y=r.top+r.height*p[1];return {visual,renderedRect:sr?.toJSON()||null,wallClosed:c.dataset.pareteChiusa,scale:JSON.parse(c.dataset.r131MachineScale||"null"),crew:crew?{art:crew.dataset.r131Art,atlas:crew.dataset.r128Atlas,frame:crew.dataset.nativeFrame,task:crew.dataset.task,ready:crew.dataset.ready,canvas:[crew.querySelector("canvas")?.width,crew.querySelector("canvas")?.height],rect:crew.getBoundingClientRect().toJSON()}:null,machineW:br.width,cellW:r.width,plate:p,empty:b.dataset.empty,ready:b.dataset.r55State,presentation:b.dataset.r55Presentation,model:b.dataset.r55ModelId,rarity:b.dataset.r55Rarity,mobility:b.dataset.r55Mobility,contact:s?.dataset.groundContact||null,hover:s?.dataset.idleAltitude||null,alpha:s?.dataset.r128Alpha||null,x,y,buttonX:br.left+br.width*.5,buttonY:br.top+br.height*.5,projected:a&&sr?{x:sr.left+sr.width*a[0],y:sr.top+sr.height*a[1]}:null,room:doc.getElementById("'+side+'Cell").querySelector(".workshop-room").src,visible:!doc.getElementById("inside")?.hidden&&c.getAttribute("aria-hidden")==="false",phase:c.dataset.phase}})()');
 async function visit(city){await send('Page.navigate',{url:baseOrigin+prefix+(city==='fulmine'?'fulmine/index.html':'campagna/territorio.html?c='+city)});await wait(()=>ev('window.CampagnaOfficina?.staged===true'),'native map workshop dispatch '+city,60000);}
 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 // Native ordinary stage catalog initializes the same owned machines as the user's collaudo.
 await send('Page.navigate',{url:baseURL});await wait(()=>ev('localStorage.getItem("eclissi-collaudo-inventario-completo:v1")==="done"'),'native trial owned catalog',120000);
 for(const city of cities){
   await visit(city);
   if(city==='fulmine'){
    // A real first-arrival user must dismiss Ren's city introduction before
    // opening the building. Wait for its actual late-mounted button, then tap.
    const intro=await wait(()=>ev('!!document.querySelector("#fulmine-vignetta[open] button")'),'Fulmine initial arrival',30000).catch(()=>null);
    if(intro){
      // Prerequisite story dialog is not this task. Invoke its actual button's
      // native onclick (the mobile harness's touch dispatch intermittently misses it).
      await ev('(()=>{const b=[...document.querySelectorAll("#fulmine-vignetta[open] button")].find(b=>b.textContent.trim()==="Entra in città");if(!b)return false;b.click();return true})()');
      await wait(()=>ev('!document.querySelector("#fulmine-vignetta[open]")'),'Fulmine arrival dismissed',20000);
    }
   }
   // Preparing a restored disposable QA save using authoritative native economy
   // methods, not overriding the workshop/selection/payment implementation.
   const label=city==='gravita'?'Gravità':city[0].toUpperCase()+city.slice(1);
   await wait(()=>ev('!!window.CampagnaEconomia?.create'+(city==='fulmine'?'&&!!window.VolteraEconomia?.snapshot':'')),city+' native economy');
   const restored=await ev('(()=>{const name='+JSON.stringify(label)+';const plant=window.CampagnaEconomia.create(name,{register:false});if(name==="Fulmine"){const world=window.VolteraEconomia;for(const id of ["centrale","hangar"]){if(!world.snapshot().restored.includes(id)){let q=world.start(id);if(!q.ok&&q.reason==="confirm-prisms")q=world.start(id,q.prisms);if(!q.ok)return {error:id,quote:q};const due=world.quote(id);if(!due.ok)return {error:id,quote:due};const done=world.finish(id,due.cost);if(!done.ok)return {error:id,quote:done};}}plant.activate();}else{if(!plant.status().level)plant.activate();plant.workshop.restore();}return {status:plant.status(),workshop:plant.workshop.isRestored()}})()');
   assert.ok(restored.status?.level&&restored.workshop,city+' native restored-state setup '+JSON.stringify(restored));
   // Preload exact room/portone assets before the native wrapper's own ready timer.
   // The user-visible workshop still opens via CampagnaOfficina.
   const warm=Object.keys(map.paths).filter(f=>f.startsWith('collaudo/officine/fulmine-')||f.startsWith('collaudo/officine/'+city+'-')).filter(f=>!existsSync(resolve(dir,f)));
   for(let i=0;i<warm.length;i+=4)await Promise.all(warm.slice(i,i+4).map(f=>remoteGet(f,map.shared[f]?.[0]||root+f.split('/').map(encodeURIComponent).join('/'),true)));
   await wait(()=>ev('window.CampagnaOfficina.open({city:"'+city+'",label:"Officina · '+city+'",onClose:()=>{}})===true'),city+' native open',15000);
   await wait(()=>inside('!!doc.getElementById("inside")&&!doc.getElementById("inside").hidden&&!!doc.querySelector("#supportCell[data-r128-plate]")'),'actual embedded workshop '+city,60000);
   for(const side of ['support','mother']){
     if(side==='mother')await safe('#motherTab');else {const st=await get(side);if(!st?.visible)await safe('#supportTab')}
     let s=await wait(async()=>{let x=await get(side);return x?.visible&&x?.empty==='true'&&x?.crew?.art==='r131'&&x.crew.ready==='true'?x:null},city+' '+side+' empty and painted crew',90000);
     const brief=await wait(()=>inside('(()=>{const b=doc.querySelector("#r131-workshop-guide[open]");if(b?.dataset.side!=="'+side+'")return null;const p=b.querySelector("img");return p?.complete&&p.naturalWidth?{text:b.innerText,side:b.dataset.side,city:b.dataset.element,portrait:p.src,buttonRadius:w.getComputedStyle(b.querySelector("button")).borderRadius}:null})()'),city+' '+side+' actual NPC briefing',30000);
     assert.equal(brief.city,city);assert.ok(brief.text.includes(city==='gravita'?'Gravità':city[0].toUpperCase()+city.slice(1)));assert.ok(brief.text.includes(side==='mother'?'Madre':'Supporto'));assert.ok(brief.portrait.includes('/r131/portrait-'+city+'-'+side+'.webp'));assert.equal(brief.buttonRadius,'26px');if(side==='support')assert.ok(brief.text.includes('Crediti ed Energia'));
     await capture(width+'-'+city+'-'+side+'-guide');
     await safe('#r131-workshop-guide button');
     await wait(()=>inside('w.localStorage.getItem("eclissi_workshop_guide_r131:'+city+':'+side+'")==="1"'),city+' '+side+' persisted briefing');
     await sleep(700);s=await get(side);assert.ok(s.scale.current>=s.scale.previous);assert.ok(s.crew.canvas[0]===216&&s.crew.canvas[1]===288);assert.ok(Math.abs(s.buttonX-s.x)<=2&&Math.abs(s.buttonY-s.y)<=2,city+' '+side+' empty plate '+JSON.stringify(s));
     await safe('#'+side+'Machine');await safe('#controls button');
     const ready=await wait(async()=>{const v=await get(side);return v?.empty==='false'&&v?.ready==='ready'&&v.projected&&v.visual?v:null},city+' '+side+' model ready',90000);
     await sleep(250);const pos=await get(side);assert.ok(pos.projected&&Math.abs(pos.projected.x-pos.x)<=2&&Math.abs(pos.projected.y-pos.y)<=2,city+' '+side+' projected plate '+JSON.stringify(pos));
     if(pos.presentation==='sprite25d')assert.ok(pos.alpha&&pos.alpha!=='unavailable',city+' official art alpha proof');
     if(pos.presentation==='glb')assert.equal(pos.contact,pos.mobility==='airborne'?'hovering':'planted');
     assert.ok(Math.abs(pos.machineW/pos.cellW*100-pos.scale.current)<1.5,city+' '+side+' machine measured '+JSON.stringify(pos));
     const vv=pos.visual,rr=pos.renderedRect;assert.ok(vv&&["rendered-alpha","sprite-alpha"].includes(vv.source),city+' '+side+' opaque pixels proof');
     const actualW=(vv.bounds[2]-vv.bounds[0])*rr.width, left=rr.left+vv.bounds[0]*rr.width,right=rr.left+vv.bounds[2]*rr.width;
     assert.ok(Math.abs(actualW-vv.afterWidth)<=2,city+' '+side+' actual scaled opaque width '+JSON.stringify(vv));
     assert.ok(left>=Math.max(0,pos.x-vv.ring/2)-5&&right<=Math.min(width,pos.x+vv.ring/2)+5,city+' '+side+' machine inside platform');
     assert.ok(vv.scale>=1&&vv.afterAscent<=Math.max(vv.beforeAscent,vv.maxAscent)+1&&vv.afterWidth<=Math.max(vv.beforeWidth,vv.target)+1,city+' '+side+' safe growth limits '+JSON.stringify(vv));
     // Identical native shell and model, with the single added CSS style
     // disabled for the exact R134 baseline; re-enable the candidate without
     // rebuilding or changing selection/underlying artwork.
     const styleOn=flag=>inside('(()=>{const st=doc.querySelector("#r135-placed-machine-feedback");if(!st)return false;st.sheet.disabled='+!flag+';return st.sheet.disabled=== '+!flag+'})()');
     const state=()=>inside('(()=>{const b=doc.getElementById("'+side+'Machine"),c=w.getComputedStyle(b),m=b.querySelector(".r55-machine-native")||b.querySelector(".fleet3d-model-slot")||b.querySelector("img:not([hidden])"),v=m?w.getComputedStyle(m):null;return {color:c.webkitTapHighlightColor,outline:c.outlineStyle,width:c.outlineWidth,focus:b.matches(":focus-visible"),focused:doc.activeElement===b,active:b.matches(":active"),tab:b.tabIndex,expanded:b.getAttribute("aria-expanded"),model:b.dataset.r55ModelId,rarity:b.dataset.r55Rarity,translate:v?.translate,filter:v?.filter,mobility:b.dataset.r55Mobility,pulse:m?.getAnimations().some(a=>a.id==="r135-machine-relief")||false}})()');
     const name=width+'-'+city+'-'+side;
     const machineSelector='#'+side+'Machine';
     async function nativeTap(mark){
       const p=await wait(()=>touchRect(machineSelector),name+' native tap point',20000),before=await state();
       await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x,y:p.y,id:1}]});
       await sleep(115);const pressed=await state();await capture(name+'-'+mark+'-pressed');
       await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
       await sleep(20);const releaseInstant=await state();await capture(name+'-'+mark+'-released');
       await wait(async()=>{let a=await state();return a.expanded!==before.expanded&&a},name+' actual machine control toggle',8000);
       return {before,pressed,releaseInstant,released:await state()};
     }
     assert(await styleOn(false),'original baseline active');
     const original=await state();
     const before=await nativeTap('before');
     // Native keyboard focus reference: the real machine button remains
     // reachable, but the prior generic style puts a rectangular frame around it.
     await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
     await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
     await inside('(()=>{doc.getElementById("'+side+'Machine").focus({preventScroll:true});return true})()');await sleep(100);
     const oldKeyboard=await state();await capture(name+'-before-keyboard');
     assert(await styleOn(true),'candidate active');
     const candidate=await state();assert(['rgba(0, 0, 0, 0)','transparent'].includes(candidate.color),name+' transparent touch highlight '+JSON.stringify(candidate));assert.equal(candidate.outline,'none');assert.equal(candidate.tab,0);assert.equal(candidate.model,original.model);assert.equal(candidate.rarity,original.rarity);
     await capture(name+'-after-keyboard');const newKeyboard=await state();
     if(oldKeyboard.focus){assert.equal(oldKeyboard.outline,'solid',name+' baseline visible focus');assert.equal(newKeyboard.outline,'none');assert.ok(newKeyboard.filter?.includes('drop-shadow'),name+' actual silhouette keyboard feedback');}
     const after=await nativeTap('after');assert(after.releaseInstant.pulse||after.released.pulse,name+' trusted click triggered silhouette relief '+JSON.stringify(after));
     assert.equal(after.pressed.outline,'none');assert.equal(after.released.outline,'none');assert.equal(after.released.model,original.model);assert.equal(after.released.rarity,original.rarity);
     assert.equal(after.released.tab,0);
     if((await state()).expanded!=='true')await safe(machineSelector);
     await wait(()=>inside('!!doc.querySelector("#controls button")'),name+' intact native controls');
     const upgrade=await inside('(()=>{const b=[...doc.querySelectorAll("#controls button")].find(b=>/Avvia evoluzione|Avvia prova di taratura/.test(b.textContent));return b?{title:b.textContent,disabled:b.disabled}:null})()');
     let payment=startedUpgrade?'not exercised after representative native wall':'not available';
     if(upgrade&&!upgrade.disabled&&!startedUpgrade&&!upgrade.title.includes('taratura')){
         await safe('#controls button');
         const quote=await wait(()=>inside('doc.querySelector("#preventivo-officina[open]")?.innerText'),name+' native upgrade quote');
         assert.ok(quote.includes('Costo dell’evoluzione'));
         await capture(name+'-quote');await safe('#preventivo-officina button');payment='native quote cancelled';assert.equal(await inside('doc.querySelector(".bay-cell[aria-hidden=false]").dataset.energized'),"false");
         await safe('#controls button');await safe('#preventivo-officina nav button:last-child');
         const confirm=await inside('!!doc.querySelector("#preventivo-officina-conferma[open]")');
         if(confirm)await safe('#preventivo-officina-conferma nav button:last-child');
         await wait(()=>inside('doc.querySelector(".bay-cell[aria-hidden=false]").dataset.energized==="true"'),name+' actual confirmed upgrade',25000);
         await wait(()=>inside('doc.querySelector(".bay-cell[aria-hidden=false]").dataset.pareteChiusa==="true"'),name+' physical wall fully shut',12000);await sleep(400);await capture(name+'-wall');payment='native quote cancelled then confirmed wall';startedUpgrade=true;
     }
     rec.checks.push({city,side,guide:brief,placed:pos,before,after,oldKeyboard,newKeyboard,upgrade,payment,restored});
     console.log('PASS',name,original.color,candidate.color,oldKeyboard.outline,newKeyboard.outline);
   }
   await safe('#exit');await wait(()=>ev('!document.querySelector("dialog.officina-urbana-staging[open]")'),city+' native exit',15000);
 }
 assert.equal(rec.checks.length,cities.length*2);assert.ok(startedUpgrade,'native representative payment and wall exercised');assert.equal(errors.length,0,errors.join(';'));rec.result='PASS';
 }catch(e){rec.error=String(e);console.error(e);try{rec.failureState=await inside('({support:doc.getElementById("supportMachine")?.outerHTML?.slice(0,3000),mother:doc.getElementById("motherMachine")?.outerHTML?.slice(0,3000),controls:doc.getElementById("controls")?.innerText,text:doc.body?.innerText?.slice(0,800)})')}catch{};await capture(width+'-'+group+'-failure').catch(()=>{})}
 rec.errors=errors;rec.proxyFailures=proxyFailures;console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}
