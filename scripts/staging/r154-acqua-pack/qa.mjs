#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R134_SHA;assert.ok(pin);
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
let map;for(let i=0;i<7&&!map;i++){try{const r=await fetch(root+'asset-map.json?qa='+i,{signal:AbortSignal.timeout(20000)});if(r.ok)map=await r.json()}catch{}if(!map)await new Promise(r=>setTimeout(r,500*(i+1)))}assert.ok(map);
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
     let buf=Buffer.from(await rsp.arrayBuffer());
     cache.set(f,buf);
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
 async function closeMapIfOpen(){const m=await touchRect('.pull-grip[aria-expanded="true"]');if(m){console.log('Closing map before Home building touch');await tap(m);await wait(async()=>!(await rect('.pull-grip[aria-expanded="true"]')),'map closed',6000);await sleep(550);}}
 // qv() is ONLY called after the terrain texture and patches have loaded
 // and the WebGL renderer's first animation frame runs. The six buttons are
 // created before those awaits, with unset style.left/top and overlap at a
 // CSS static fallback position. They are NOT ready merely when DOM exists.
 const projectedHome=()=>ev(`(()=>{const frame=document.querySelector('iframe.approved-village-city');if(!frame||frame.closest('[inert],[hidden]'))return null;const doc=frame.contentDocument;if(!doc)return null;const plots=[...doc.querySelectorAll('button[data-edificio-home]')];if(plots.length!==6)return null;const out=plots.map(e=>{const r=e.getBoundingClientRect(),img=e.querySelector('img[data-plot]');return{id:e.dataset.edificioHome,left:e.style.left,top:e.style.top,iw:img?.style.width,loaded:!!img?.complete&&img.naturalWidth>0,x:r.x,y:r.y,w:r.width,h:r.height};});if(out.some(p=>!p.left||!p.top||!p.iw||!p.loaded||p.w<20||p.h<20))return null;if(new Set(out.map(p=>p.left+':'+p.top)).size!==6)return null;return out;})()`);
 async function waitHomeProjection(){
  const interrupted=()=>ev(`(()=>{const d=document.querySelector('iframe.approved-village-city')?.contentDocument;return /Caricamento interrotto|loading interrupted/i.test(d?.querySelector('#message')?.textContent||'')})()`);
  for(let attempt=0;attempt<3;attempt++){
   let got=await wait(async()=>{
    if(await interrupted())return {interrupted:true};
    const a=await projectedHome();if(!a)return null;await sleep(300);
    const b=await projectedHome();if(JSON.stringify(a)!==JSON.stringify(b))return null;
    await sleep(300);const c=await projectedHome();
    return JSON.stringify(b)===JSON.stringify(c)?c:null;
   },'Home real qv projection/terrain ready',150000).catch(()=>null);
   if(Array.isArray(got))return got;
   console.log('Home real renderer interrupted/unready, retry navigation',attempt+1,'proxy failures',JSON.stringify(proxyFailures));
   if(attempt<2){loaderErrors.push(...errors);errors.length=0;await boot();await closeMapIfOpen();await sleep(600)}
  }
  console.error('Home projection diagnostics',await ev(`(()=>{const f=document.querySelector('iframe.approved-village-city'),d=f?.contentDocument;return{outerText:document.body?.innerText?.slice(0,1000),frameSrc:f?.src,frameInert:f?.inert,message:d?.querySelector('#message')?.textContent,plots:[...(d?.querySelectorAll('button[data-edificio-home]')||[])].map(b=>({id:b.dataset.edificioHome,left:b.style.left,top:b.style.top,image:b.querySelector('img')?.src,loaded:b.querySelector('img')?.complete,naturalWidth:b.querySelector('img')?.naturalWidth}))}})()`));
  await capture('home-projection-timeout-'+Date.now());throw Error('Missing Home real qv projection after retry; proxy failures '+JSON.stringify(proxyFailures));
 }
 async function enterHomeBuilding(id,inside){const sel='button[data-edificio-home="'+id+'"]';await closeMapIfOpen();const projection=await waitHomeProjection();
 await ev(`(()=>{window.__r123Cues=window.__r123Cues||[];const b=window.__eclissiR81Bus;if(!b||b.__r123Observed)return false;const old=b.play;b.play=function(owner,name,valid,volume){const n=document.querySelector('.bay-cell[aria-hidden="false"] .hangar-native-r33');const entry={name,frame:n?.dataset.nativeFrame,task:n?.dataset.lavoro,bay:n?.dataset.posto,played:null};window.__r123Cues.push(entry);const p=old.call(this,owner,name,valid,volume);Promise.resolve(p).then(v=>entry.played=!!v).catch(()=>entry.played=false);return p};b.__r123Observed=true;return true})()`);
 console.log('Home projected plots',projection);await capture('home-'+id+'-before-touch-'+Date.now());const target=await wait(()=>touchRect(sel),'touchable visible '+sel,30000);console.log('Native building tap',id,target);await tap(target);await sleep(500);await capture('home-'+id+'-after-touch-'+Date.now());
   // The building must be genuinely selected before pressing the entry button.
   await wait(async()=>await rect(sel+'[aria-pressed="true"]')||await rect(inside),'selected '+id,12000);
   if(!(await rect(inside))){await hit('button.enter,button#enter');}
   await wait(()=>rect(inside),'native room '+id,35000);
 }const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));};

 // Native public-path QA. All storage isolated by fresh temporary Chromium profile.
 // No real purchase, paid pack or actual user account. Optional setup only uses
 // the trial economy helper, explicitly recorded as fixture-prepared.
 await send('Page.enable');await send('Runtime.enable');
 const report=[];
 const fsel=city=>'#collaudo-'+city+' iframe,iframe[data-territorio="'+city+'"]';
 const frameExpr=city=>'document.querySelector('+JSON.stringify(fsel(city))+')';
 const docExpr=city=>'('+frameExpr(city)+')?.contentDocument';
 const details=()=>ev(`(()=>{const out=[];function scan(d,n=0){if(!d||n>4)return;const buttons=[];function add(r){for(const b of r.querySelectorAll('button')){const a=b.getBoundingClientRect(),c=b.ownerDocument.defaultView.getComputedStyle(b);if(a.width>0&&a.height>0&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0&&buttons.length<45)buttons.push({label:b.innerText.trim().slice(0,100)||b.getAttribute('aria-label')||b.title,disabled:b.disabled,w:Math.round(a.width),h:Math.round(a.height)});}for(const h of r.querySelectorAll('*'))if(h.shadowRoot)add(h.shadowRoot);}add(d);out.push({url:d.URL,text:d.body?.innerText?.slice(0,2200),buttons,dialogs:[...d.querySelectorAll('dialog[open]')].map(e=>({label:e.getAttribute('aria-label'),id:e.id,klass:e.className,text:e.innerText.slice(0,900)})),brokenImages:[...d.images].filter(e=>e.complete&&!e.naturalWidth&&!e.hidden&&e.getBoundingClientRect().width>0).map(e=>e.src).slice(0,12)});for(const fr of d.querySelectorAll('iframe'))try{if(!fr.closest('[hidden],[inert]'))scan(fr.contentDocument,n+1)}catch{}}scan(document);return out})()`);
 const selectorText=(sel)=>ev(`(()=>{const s=${JSON.stringify(sel)};function find(d){const e=d?.querySelector(s);if(e)return{label:e.getAttribute('aria-label'),text:e.innerText?.slice(0,1600),dataset:{...e.dataset}};for(const f of d?.querySelectorAll('iframe')||[])try{const r=find(f.contentDocument);if(r)return r}catch{}return null}return find(document)})()`);
 const safeTap=async(sel,ms=12000)=>tap(await wait(()=>touchRect(sel),sel,ms));
 const maybeTap=async(sel)=>{let r=await touchRect(sel);if(!r)return false;await tap(r);await sleep(250);return true;};
 async function swipe(sel,left=true,ms=10000){const r=await wait(()=>rect(sel),sel,ms);const y=r.y+r.h*.22,x1=r.x+(left?.28:-.28)*r.w,x2=r.x+(left?-.28:.28)*r.w;await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y,id:1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/16,y,id:1}]});await sleep(22)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(700);}
 async function boot(){
  await send('Page.navigate',{url:baseURL});
  const splash=await wait(async()=>await byText('ENTRA ALLA BASE|ENTER.*BASE')||await touchRect('.pull-grip[aria-expanded]'),'boot',35000);
  if(await byText('ENTRA ALLA BASE|ENTER.*BASE'))await tap(splash);
  const end=Date.now()+55000;while(Date.now()<end){if(await touchRect('.pull-grip[aria-expanded]'))return;const input=await rect('input[type="text"]:not([hidden]),input:not([type]):not([hidden])');if(input){await tap(input);await send('Input.insertText',{text:'Collaudo QA Hangar R125'});const c=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(c)await tap(c);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(350);}
  throw Error('Home map handle not found');
 }
 async function dismissGreeting(){
  for(let n=0;n<6;n++){const q=await touchRect('dialog.fd-vignetta[open] button.jade-key,dialog[open][aria-label*="Arrivo"] button.jade-key');if(!q)break;await tap(q);await sleep(350);}
 }





 const width=Number(process.env.R134_WIDTH||393),height=width===393?852:920,rec={width,height,rewards:[],errors:[],result:'FAIL'};
 const cities=['acqua'];
 const cityFrame=city=>'document.querySelector('+JSON.stringify('iframe[data-territorio="'+city+'"]')+')';
 const cityCode=(city,expr)=>ev('(()=>{const f='+cityFrame(city)+',d=f?.contentDocument,w=f?.contentWindow;if(!f||!d||!w)return null;return '+expr+'})()');
 async function mapToCity(city){
  await closeMapIfOpen();await safeTap('.pull-grip[aria-expanded=false]',25000);
  const sel='button.collaudo2040-hotspot[data-territorio="'+city+'"]';
  await wait(()=>touchRect(sel),'actual map point '+city,35000);
  await ev('document.querySelector('+JSON.stringify(sel)+').click();true');
  await wait(()=>cityCode(city,"!!d.querySelector('#app')&&!!d.querySelector('#strutture')"),'native city iframe '+city,120000);
  await sleep(900);await closeMapIfOpen();await dismissGreeting();
 }
 async function cityBuilding(city,id){
  const sel=city==='fulmine'?'#e-'+id:'button[data-edificio="'+id+'"]';
  if(city==='fulmine'){
   const point=await wait(()=>cityCode(city,'(()=>{const e=d.querySelector('+JSON.stringify(sel)+');if(!e?.complete||!e.naturalWidth)return null;const fr=f.getBoundingClientRect(),r=e.getBoundingClientRect(),c=d.createElement("canvas");c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext("2d");g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(w.innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(w.innerHeight-2,r.bottom);y+=4){if(d.elementFromPoint(x,y)?.closest("button"))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const px=fr.x+x*fr.width/f.offsetWidth,py=fr.y+y*fr.height/f.offsetHeight;if(document.elementFromPoint(px,py)!==f)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x:px,y:py,dist};}return best})()'),'opaque native '+id,120000);await tap(point);
  }else {await safeTap(sel,120000);await sleep(650);if(!(await touchRect('button.enter'))){const ok=await cityCode(city,'(()=>{const b=d.querySelector('+JSON.stringify(sel)+');if(!b)return false;b.click();return true})()');assert.ok(ok,'exact native building selection fallback');await sleep(800);}}
  await sleep(400);await safeTap('button.enter',30000);
 }

 const keys={acqua:'eclissi.collaudo.acqua.conchiglia.sblocco.v1',ombra:'eclissi.collaudo.ombra.suggelli.v1',metallo:'eclissi.collaudo.metallo.caveau.v1',ghiaccio:'eclissi.collaudo.ghiaccio.caveau.v1',vento:'eclissi.collaudo.vento.rosa.v1',fuoco:'eclissi.collaudo.fuoco.dischi.v1',terra:'eclissi.collaudo.terra.cassaforte.v1',gravita:'eclissi.collaudo.gravita.cassaforte.v1'};
 const IDs={acqua:'camera-della-conchiglia',ombra:'sala-quattro-suggelli',metallo:'caveau-delle-leghe',ghiaccio:'cassaforte-del-permafrost',vento:'camera-rosa-venti',fuoco:'camera-dischi-rame',terra:'cassaforte-faglia',gravita:'cassaforte-gravita'};
 const wallets=()=>ev("Object.keys(localStorage).map(k=>{try{const x=JSON.parse(localStorage.getItem(k));return Array.isArray(x?.claimedRewards)&&x.owned?{key:k,claimed:x.claimedRewards,owned:x.owned}:null}catch{return null}}).filter(Boolean)");
 async function drag(sel,dx,dy){const r=await wait(()=>touchRect(sel),sel,25000);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+dx*i/16,y:r.y+dy*i/16,id:1}]});await sleep(20)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(700)}
 async function dismissLockGuide(){for(let i=0;i<5;i++){const q=await touchRect('.f1-r132-speech:not([hidden]) .vt-resident-next,.r133-lock-speech:not([hidden]) button,.r134-speech:not([hidden]) .vt-resident-next');if(!q)break;await tap(q);await sleep(250)}}
 async function inspectGuide(city,index){
  const readGuide=()=>cityCode(city,`(()=>{const b=d.querySelector('.r134-custode[data-r134-city="${city}"][data-r134-room="${index}"]');const g=d.querySelector('.r134-speech:not([hidden])');if(!b||!g||b.closest('[inert]'))return null;const p=b.parentElement,im=b.querySelector('img'),q=b.getBoundingClientRect(),socket=p.querySelector('.f1-alloggio,.cc-seat,.gv-seat'),k=socket?.getBoundingClientRect();return im.complete&&im.naturalWidth?{npc:q.toJSON(),socket:k?.toJSON(),view:[w.innerWidth,w.innerHeight],portrait:g.querySelector('img')?.src,text:g.querySelector('p')?.textContent}:null})()`);
  const whole=n=>n&&n.npc.left>=-1&&n.npc.right<=n.view[0]+1&&n.npc.height>90&&n.npc.width>25;
  const n=await wait(async()=>{let a=await readGuide();if(!whole(a))return null;await sleep(350);let b=await readGuide();return whole(b)&&Math.abs(b.npc.x-a.npc.x)<1?b:null},'stable native guide projection '+city+':'+index,30000);
  console.log('ACTUAL INTEGRATED GUIDE',city,index,JSON.stringify(n));
  if(n.socket?.width)assert.ok(n.npc.right<=n.socket.left+3||n.npc.left>=n.socket.right-3||n.npc.top>=n.socket.bottom-3,'guide cannot cover lock '+JSON.stringify(n));
  assert.ok(n.text?.length>20&&n.portrait?.includes('/lock-guides/'));rec.guides??={};(rec.guides[city]??=[]).push(n);await capture(width+'-'+city+'-guide-'+index);await dismissLockGuide();
  await wait(()=>cityCode(city,"!d.querySelector('.r134-speech:not([hidden])')"),'dialog dismissed');
  return n;
 }
 async function prepareReward(city){
  await mapToCity(city);
  if(city==='fulmine'){
   // disposable stage progression setup, real ledger and original room API.
   await wait(()=>cityCode(city,"!!w.VolteraEconomia&&!!w.FulmineFrammento"),'Fulmine actual wallet');
   assert.equal(await cityCode(city,"(()=>{const v=w.VolteraEconomia;for(let i=1;i<=9;i++)if(!v.simulate(i,3).ok)return false;if(!v.simulate('boss',3).ok)return false;for(const id of ['serrature','centrale']){const a=v.start(id);if(!a.ok&&!v.start(id,a.prisms).ok)return false;const q=v.quote(id);if(q.ok&&!v.finish(id,q.cost).ok)return false;}w.localStorage.setItem('eclissi.collaudo.fulmine.frammento-quarto.v1','trovato');return v.openLock('quarta','speciale').ok})()"),true);
   assert.equal(await cityCode(city,"w.FulmineFrammento.open({centralOnline:()=>w.VolteraEconomia.snapshot().restored.includes('centrale')===true})"),true);
   await wait(()=>cityCode(city,"!!d.querySelector('dialog.f1-room[open]')"),'native Fulmine room');
   await dismissLockGuide();await safeTap('.f1-nav-des');await sleep(750);await dismissLockGuide();
   await wait(()=>cityCode(city,"d.querySelector('.f1-room')?.dataset.stanza==='quarta'"),'actual special room Fulmine');
   await safeTap('.f1-world[data-sala=quarta] .f1-baule');
   await wait(()=>touchRect('.f1-world[data-sala=quarta] .f1-pack-action'),'Fulmine reward emerges');
   await capture(width+'-fulmine-prize');
   await safeTap('.f1-world[data-sala=quarta] .f1-pack-action');
   return;
  }
  if(city==='luce'){
   await cityBuilding(city,'locks');
   await inspectGuide(city,0);
   await wait(()=>touchRect('.lp-direct'),'native four reflections training');
   await safeTap('.lp-direct');
   await wait(()=>cityCode(city,"!!d.querySelector('dialog[data-luce-anteprima=true]')"),'actual safe Luce training');
   const room='.f1-world[data-sala="quarta"]';
   await inspectGuide(city,2);
   await wait(()=>touchRect(room+' .f1-frammento'),'native special fragment');
   await safeTap(room+' .f1-frammento');await sleep(300);
   await safeTap(room+' .f1-alloggio');
   await wait(()=>touchRect(room+' .f1-pack-action'),'Luce real mirror launches pack',30000);
   await capture(width+'-luce-prize');
   await safeTap(room+' .f1-pack-action');return;
  }
  // Seed the already-found visual chest state only on a fresh isolated QA profile.
  // The actual wallet preview protocol is unchanged, and card granting is not fabricated.
  const key=keys[city],roomID=IDs[city],stage=city==='acqua'?1:3;
  await cityCode(city,'w.localStorage.setItem('+JSON.stringify(key)+','+JSON.stringify(JSON.stringify([0,stage,0,0]))+');true');
  await cityBuilding(city,'locks');
  await wait(()=>cityCode(city,"!!d.querySelector("+JSON.stringify('#'+roomID+'[open]')+")"),'native reward building '+city,60000);
  await inspectGuide(city,0);await safeTap('#'+roomID+' .cc-nav button:nth-child(2)');await sleep(800);await inspectGuide(city,1);
  await wait(()=>cityCode(city,"d.querySelector("+JSON.stringify('#'+roomID)+")?.dataset.room==='2'"),'second special reward room '+city);
  if(city==='acqua'){
   await wait(()=>touchRect('#'+roomID+' .cc-pane[data-number="2"] .cc-shore'),'actual closed chest');await safeTap('#'+roomID+' .cc-pane[data-number="2"] .cc-shore');await sleep(550);
  }
  const pack='#'+roomID+' button[aria-label^="Apri il pacchetto"]';
  await wait(()=>touchRect(pack),'actual visible special reward '+city,20000);
  if(city==='acqua'){
   const prize=await wait(()=>cityCode(city,"(()=>{const e=d.querySelector('#camera-della-conchiglia .cc-pane[data-number=\"2\"] .cc-foil-face');if(!e?.complete||!e.naturalWidth)return null;return {src:e.src,size:[e.naturalWidth,e.naturalHeight],box:e.getBoundingClientRect().toJSON()}})()"),'real awarded raster',25000);assert.deepEqual(prize.size,[480,720]);assert.match(prize.src,/conchiglia\/arte\/pacchetto.webp/);rec.prize=prize;
  }
  await capture(width+'-'+city+'-prize');await safeTap(pack);
 }
 async function verifyReward(city){
  const before=await wallets();await prepareReward(city);
  await wait(()=>touchRect('.f1-unbox .seal-pull'),'native pack seal '+city,30000);
  const art=await wait(()=>cityCode(city,"(()=>{const p=d.querySelector('.f1-unbox .slipcase'),skin=p?.querySelector('img.foil'),s=p?.querySelector('.sticker'),v=p?.querySelector('.inner-tray');if(!skin?.complete||!skin.naturalWidth)return null;return{body:skin.src,size:[skin.naturalWidth,skin.naturalHeight],seal:w.getComputedStyle(s,'::before').backgroundImage,peel:w.getComputedStyle(s.querySelector('i')).backgroundImage,tray:w.getComputedStyle(v).backgroundImage}})()"),'real raster body and physical parts '+city,30000);
  if(city==='fulmine')assert.match(art.body,/fulmine\/frammento\/.*pacchetto.webp/);else if(city==='acqua')assert.match(art.body,/campagna\/conchiglia\/arte\/pacchetto.webp/);else assert.match(art.body,new RegExp('/r134-pack-art/'+city+'-special.webp'));
  if(city==='acqua')assert.deepEqual(art.size,[480,720],'correct native 2:3 Home-style sleeve');
  assert.match(art.seal,/seal-intact.webp/);assert.match(art.peel,/seal-peel.webp/);assert.match(art.tray,/tray.webp/);
  await capture(width+'-'+city+'-reward-sealed');
  const ds=await cityCode(city,"Math.min(83,Math.max(52,d.querySelector('.seal-pull').parentElement.offsetWidth*1.40))");await drag('.f1-unbox .seal-pull',ds*.96,0);
  await wait(()=>touchRect('.f1-unbox .tray-pull'),'native tray '+city,20000);await capture(width+'-'+city+'-reward-tray');
  const dt=await cityCode(city,"Math.min(112,Math.max(64,d.querySelector('.slipcase').getBoundingClientRect().height*.48))");await drag('.f1-unbox .tray-pull',0,dt*.94);
  const cards=await wait(()=>cityCode(city,"(()=>{const a=[...d.querySelectorAll('.f1-sample .f1-card')];return a.length===7?a.map(c=>({rarity:c.dataset.rarity,name:c.querySelector('.f1-card-caption')?.textContent})):null})()"),'seven original reward cards '+city,40000);
  assert.equal(cards.filter(x=>x.rarity==='Comune').length,3);assert.equal(cards.filter(x=>x.rarity==='Rara').length,2);assert.equal(cards.filter(x=>x.rarity==='Epica').length,1);assert.equal(cards.filter(x=>x.rarity==='Leggendaria').length,1);
  await capture(width+'-'+city+'-seven');
  for(let n=0;n<7;n++)await safeTap('.f1-sample .f1-card[data-girata="false"]');
  await wait(()=>cityCode(city,"d.querySelectorAll('.f1-sample .f1-card[data-girata=\"true\"]').length===7"),'all seven flipped');
  await capture(width+'-'+city+'-seven-revealed');
  const delivery=await cityCode(city,"d.querySelector('.f1-sample')?.dataset.r80Delivery");
  assert.ok(['preview','earned','replay'].includes(delivery));
  const afterFirst=await wallets();
  if(delivery==='preview')assert.deepEqual(afterFirst,before,'preview never modifies real card inventory');
  if(city==='acqua'){assert.equal(delivery,'earned');const id='weapon-conchiglia-idrante-l';const count=a=>a.reduce((n,x)=>n+(x.owned[id]||0),0);assert.equal(count(afterFirst)-count(before),1,'Idrante credited exactly once');}
  const fronts=await wait(()=>cityCode(city,"(()=>{const a=[...d.querySelectorAll('.f1-sample .f1-card')];return a.length===7&&a.every(c=>{const f=c.querySelector('.f1-card-front');return f&&((f.tagName==='IMG'&&f.complete&&f.naturalWidth>0)||f.classList.contains('cc-native-reserved'))})?a.map(c=>({name:c.querySelector('.f1-card-caption')?.textContent,reserved:!!c.querySelector('.cc-native-reserved'),src:c.querySelector('img.f1-card-front')?.src})):null})()"),'real decoded fronts or declared pending legendary '+city,20000);
  assert.ok(fronts.every(x=>x.src||city==='gravita'&&x.reserved),'only explicit Gravità unapproved legendary may be reserved');
  // Exercise native Rivedi premi and the actual two gestures again, not a second credit.
  await safeTap('.f1-sample .f1-replay');if(city==='luce')await safeTap('.f1-world[data-sala=quarta] .f1-pack-action');
  await wait(()=>touchRect('.f1-unbox .seal-pull'),'native replay seal',25000);
  const rs=await cityCode(city,"Math.min(83,Math.max(52,d.querySelector('.seal-pull').parentElement.offsetWidth*1.40))");await drag('.f1-unbox .seal-pull',rs*.96,0);
  await wait(()=>touchRect('.f1-unbox .tray-pull'),'native replay tray',20000);
  const rt=await cityCode(city,"Math.min(112,Math.max(64,d.querySelector('.slipcase').getBoundingClientRect().height*.48))");await drag('.f1-unbox .tray-pull',0,rt*.94);
  const replay=await wait(()=>cityCode(city,"(()=>{const a=[...d.querySelectorAll('.f1-sample .f1-card')];return a.length===7?a.map(c=>({rarity:c.dataset.rarity,name:c.querySelector('.f1-card-caption')?.textContent})):null})()"),'replay same seven cards',30000);assert.deepEqual(replay,cards);
  for(let n=0;n<7;n++)await safeTap('.f1-sample .f1-card[data-girata="false"]');
  await wait(()=>cityCode(city,"d.querySelectorAll('.f1-sample .f1-card[data-girata=\"true\"]').length===7"),'all replay cards flipped');
  const replayDelivery=await cityCode(city,"d.querySelector('.f1-sample')?.dataset.r80Delivery");
  assert.deepEqual(await wallets(),afterFirst,'no duplicate credited on actual native replay');
  await capture(width+'-'+city+'-replay-no-duplicate');await safeTap('.f1-sample .f1-done');return{city,art,cards,delivery,fronts,replayDelivery,duplicate:false};
 }

 async function verifyHomeStyle(){
   await enterHomeBuilding('shop','.market-room');
   const marketCode=expr=>ev('(()=>{function q(d){const m=d.querySelector(".market-room");if(m)return {m,d};for(const f of d.querySelectorAll("iframe"))try{if(f.getBoundingClientRect().width&&!f.hidden){const a=q(f.contentDocument);if(a)return a}}catch{}return null}const z=q(document);if(!z)return null;const {m,d}=z,w=d.defaultView;return '+expr+'})()');
   await wait(()=>marketCode("m.dataset.r126City==='home'"),'actual Home shop',60000);
   for(let n=0;n<3;n++){const q=await byText('^Continua$|^Ho capito$|^Continue$|^I understand,{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await boot();await closeMapIfOpen();await verifyHomeStyle();
  for(const city of cities){await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await boot();await closeMapIfOpen();console.log('NATIVE REWARD',city,width);rec.rewards.push(await verifyReward(city));console.log('PASS REWARD',city,rec.rewards.at(-1));}
  assert.equal(errors.length,0,JSON.stringify(errors));rec.proxyFailures=proxyFailures;assert.ok(!proxyFailures.some(f=>/pacchetto|r134-pack-art|lock-guides|seal-intact|seal-peel|tray\.webp/i.test(f.path)),'no missing pack or guide assets '+JSON.stringify(proxyFailures));rec.result='PASS';
 }catch(e){rec.failure=String(e);console.error(String(e),JSON.stringify(await details()));await capture(width+'-failure').catch(()=>{});throw e}
 finally{rec.errors=errors;writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));}
}finally{socket?.close();proc.kill();server.close();}
);if(!q)break;await tap(q);await sleep(300);}
   const shelf=await wait(()=>marketCode("(()=>{const p=m.querySelector('[data-stall=packs] .shelf>.foil');if(!p||!p.offsetWidth)return null;const a=w.getComputedStyle(p,'::before'),b=w.getComputedStyle(p,'::after');return{body:a.backgroundImage,bodyFit:a.backgroundSize,plateFit:b.backgroundSize,w:p.offsetWidth,h:p.offsetHeight,plateWidth:parseFloat(b.width)}})()"),'reference Home sleeve material',25000);
   assert.match(shelf.body,/home-body.webp/);assert.equal(shelf.bodyFit,'contain');assert.equal(shelf.plateFit,'contain');assert.ok(Math.abs(shelf.plateWidth-Math.min(shelf.w,shelf.h*2/3)*.78)<3);
   rec.homeReference=shelf;await capture(width+'-home-shop-reference');await sleep(500);
 }
 try{
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  for(const city of cities){await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await boot();await closeMapIfOpen();console.log('NATIVE REWARD',city,width);rec.rewards.push(await verifyReward(city));console.log('PASS REWARD',city,rec.rewards.at(-1));}
  assert.equal(errors.length,0,JSON.stringify(errors));rec.proxyFailures=proxyFailures;assert.ok(!proxyFailures.some(f=>/pacchetto|r134-pack-art|lock-guides|seal-intact|seal-peel|tray\.webp/i.test(f.path)),'no missing pack or guide assets '+JSON.stringify(proxyFailures));rec.result='PASS';
 }catch(e){rec.failure=String(e);console.error(String(e),JSON.stringify(await details()));await capture(width+'-failure').catch(()=>{});throw e}
 finally{rec.errors=errors;writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));}
}finally{socket?.close();proc.kill();server.close();}
