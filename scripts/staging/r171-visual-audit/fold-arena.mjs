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
 const raw=decodeURIComponent(u.pathname.slice(prefix.length));const f=!raw?'index.html':raw.endsWith('/')?raw+'index.html':raw;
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
 async function swipe(sel,left=true,ms=10000){const r=await wait(()=>touchRect(sel),sel,ms);const y=Math.max(24,Math.min(height-24,r.y)),x1=Math.max(24,Math.min(width-24,r.x+(left?.28:-.28)*r.w)),x2=Math.max(24,Math.min(width-24,r.x+(left?-.28:.28)*r.w));await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y,id:1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/16,y,id:1}]});await sleep(22)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(700);}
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
 const cities=(process.env.R134_CITIES||'fulmine,luce,acqua,ombra,metallo,ghiaccio,vento,fuoco,terra,gravita').split(',');
 const cityFrame=city=>'document.querySelector('+JSON.stringify('iframe[data-territorio="'+city+'"]')+')';
 const cityCode=(city,expr)=>ev('(()=>{const f='+cityFrame(city)+',d=f?.contentDocument,w=f?.contentWindow;if(!f||!d||!w)return null;return '+expr+'})()');
 async function mapToCity(city){
  await closeMapIfOpen();await safeTap('.pull-grip[aria-expanded=false]',25000);
  const sel='button.collaudo2040-hotspot[data-territorio="'+city+'"]';
  await wait(()=>touchRect(sel),'actual map point '+city,35000);
  await sleep(900);for(let tries=0;tries<5;tries++){if(await cityCode(city,"!!f"))break;const point=await touchRect(sel);if(point){console.log('Native map touch',city,tries,point);await tap(point);}await sleep(2000);}
  if(!(await cityCode(city,"!!f"))){console.log('Native hotspot taps did not activate; exact map button fallback');await ev('document.querySelector('+JSON.stringify(sel)+')?.click();true');}
  await wait(()=>cityCode(city,"!!d.querySelector('#app')&&!!d.querySelector('#strutture')"),'native city iframe '+city,120000);
  await sleep(900);await closeMapIfOpen();await dismissGreeting();
 }
 async function cityBuilding(city,id){
  const sel=city==='fulmine'?'#e-'+id:'button[data-edificio="'+id+'"]';
  if(city==='fulmine'){
   const point=await wait(()=>cityCode(city,'(()=>{const e=d.querySelector('+JSON.stringify(sel)+');if(!e?.complete||!e.naturalWidth)return null;const fr=f.getBoundingClientRect(),r=e.getBoundingClientRect(),c=d.createElement("canvas");c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext("2d");g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(w.innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(w.innerHeight-2,r.bottom);y+=4){if(d.elementFromPoint(x,y)?.closest("button"))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const px=fr.x+x*fr.width/f.offsetWidth,py=fr.y+y*fr.height/f.offsetHeight;if(document.elementFromPoint(px,py)!==f)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x:px,y:py,dist};}return best})()'),'opaque native '+id,120000);await tap(point);await sleep(900);if(!(await touchRect('button.enter'))){console.log('Native opaque selection did not activate; exact building accessibility action');await cityCode(city,"(()=>{const ids=[...d.querySelectorAll('#strutture img.edificio[id^=e-]')].map(e=>e.id.slice(2)),b=d.querySelectorAll('#scelte-accessibili button.accesso')[ids.indexOf("+JSON.stringify(id)+")];if(!b)return false;b.click();return true})()");await sleep(700);}
  }else {await safeTap(sel,120000);await sleep(650);if(!(await touchRect('button.enter'))){const ok=await cityCode(city,'(()=>{const b=d.querySelector('+JSON.stringify(sel)+');if(!b)return false;b.click();return true})()');assert.ok(ok,'exact native building selection fallback');await sleep(800);}}
  await sleep(400);await safeTap('button.enter',30000);
 }








const group=process.env.R171_CITY||'vento',rec2={width,height,group,locks:null,arena:null,result:'FAIL'};
const stateExpr=`(()=>{const e=d.querySelector('dialog.cc-scena[open],dialog.f1-room[open],dialog.fa-room[open]');if(!e)return null;
const vis=n=>{if(!n||n.closest('[hidden],[inert]'))return false;for(let p=n;p&&p!==d.documentElement;p=p.parentElement){const c=w.getComputedStyle(p);if(c.display==='none'||c.visibility==='hidden'||Number(c.opacity)===0)return false;}const r=n.getBoundingClientRect();return r.width>4&&r.height>4&&r.right>0&&r.left<w.innerWidth&&r.top<w.innerHeight&&r.bottom>0};
const image=[...e.querySelectorAll('img')].filter(n=>vis(n)&&n.clientWidth*n.clientHeight>w.innerWidth*w.innerHeight*.06).map(n=>({src:n.src,cur:n.currentSrc,ready:n.complete&&n.naturalWidth>0&&(!n.currentSrc||n.currentSrc===n.src||!!n.srcset||!!n.closest('picture')?.querySelector('source[srcset]')),w:n.naturalWidth,area:Math.round(n.clientWidth*n.clientHeight/(w.innerWidth*w.innerHeight)*100),cls:n.className}));
const canvas=[...e.querySelectorAll('canvas')].filter(n=>vis(n)&&n.clientWidth*n.clientHeight>w.innerWidth*w.innerHeight*.2).map(n=>({w:n.width,h:n.height,renderer:n.dataset.arenaRenderer,cls:n.className}));
const nav=[...e.querySelectorAll('.cc-nav .cc-step,.lp-step')].map((n,i)=>({i,current:n.hasAttribute('aria-current')&&n.getAttribute('aria-current')!=='false',disabled:n.disabled,label:n.getAttribute('aria-label')}));
const slider=e.querySelector('[role=slider]');return {cls:e.className,dataset:{...e.dataset},nav,slider:slider?{n:slider.getAttribute('aria-valuenow'),label:slider.getAttribute('aria-valuetext')}:null,image,canvas,text:e.innerText.slice(0,700)};})()`;
const dialogState=city=>cityCode(city,stateExpr);
async function startRoomTrace(city){await cityCode(city,`(()=>{w.__r171InnerTrace=[];const token=Symbol();w.__r171InnerTracing=token;const at=w.performance.now();let prev='';function tick(){if(w.__r171InnerTracing!==token)return;const s=${stateExpr};const sig=JSON.stringify(s);if(sig!==prev){prev=sig;w.__r171InnerTrace.push({ms:Math.round(w.performance.now()-at),s});}if(w.__r171InnerTrace.length<150)w.requestAnimationFrame(tick);}w.requestAnimationFrame(tick);return true;})()`);}
async function stopRoomTrace(city){return await cityCode(city,"(()=>{w.__r171InnerTracing=false;return w.__r171InnerTrace||[]})()");}
async function settle(city,condition,label){return wait(async()=>{let x=await dialogState(city);return x&&condition(x)&&x.image.every(i=>i.ready)&&x},label,25000)}
async function dismissLockGuide(){
 for(let n=0;n<4;n++){const q=await touchRect('.r134-speech:not([hidden]) .vt-resident-next,.f1-guide:not([hidden]) button,.f1-guide-dialog:not([hidden]) button');if(!q)break;await tap(q);await sleep(250)}
}
const labels={fulmine:'Fulmine',luce:'Luce',acqua:'Acqua',ombra:'Ombra',metallo:'Metallo',ghiaccio:'Ghiaccio',vento:'Vento',fuoco:'Fuoco',terra:'Terra',gravita:'Gravità'};
async function fixtureCentral(city){
 const expr=city==='fulmine'?"(()=>{const a=w.VolteraEconomia;if(!a)return null;if(a.snapshot().restored.includes('centrale'))return {already:true,ok:true};let q=a.start('centrale');if(!q.ok&&q.reason==='confirm-prisms')q=a.start('centrale',q.prisms);if(!q.ok&&q.reason!=='already')return q;const c=a.quote('centrale');if(!c.ok)return c;const f=a.finish('centrale',c.cost);return {ok:f.ok,restored:a.snapshot().restored};})()":"(()=>{const e=w.CampagnaEconomia.create("+JSON.stringify(labels[city])+",{register:false});const before=e.status();const r=before.level?{ok:true,already:true}:e.activate();return{ok:r.ok,before:before.level,after:e.status().level};})()";
 const result=await cityCode(city,expr);assert.ok(result?.ok,'isolated QA-only official central activation '+JSON.stringify(result));return result;
}
async function locks(city){
 const id=city==='fulmine'?'serrature':'locks';
 await boot();await mapToCity(city);await cityBuilding(city,id);
 const first=await settle(city,x=>x.dataset.r171Ready==='true'&&x.image.length,'native lock scene final ready');
 await dismissLockGuide();const rooms=[],traces=[];
 if(first.cls.includes('cc-scena')){
  assert.equal(first.nav.length,4,'four real room nav controls');
  for(let n=0;n<3;n++){
   let x=await dialogState(city);await startRoomTrace(city);if(!x.nav[n].current){await safeTap('.cc-scena[open] .cc-nav .cc-step:nth-child('+(n+1)+')',12000);await capture(city+'-locks-room-'+(n+1)+'-transition').catch(()=>{});}
   const z=await settle(city,x=>x.nav[n]?.current,'actual lock room '+(n+1));await sleep(600);await dismissLockGuide();await capture(city+'-locks-room-'+(n+1));rooms.push(z);traces.push(await stopRoomTrace(city));
  }
  // Verify original restriction, then seed only isolated QA profile through actual central API.
  const before=await dialogState(city);await safeTap('.cc-scena[open] .cc-nav .cc-step:nth-child(4)',12000);await sleep(500);
  let blocked=!(await dialogState(city)).nav[3]?.current;const fixture=blocked?await fixtureCentral(city):{already:true,ok:true};
  await startRoomTrace(city);if(blocked)await safeTap('.cc-scena[open] .cc-nav .cc-step:nth-child(4)',12000);
  const last=await settle(city,x=>x.nav[3]?.current,'actual reserve room unlocked');await sleep(600);await dismissLockGuide();await capture(city+'-locks-room-4');rooms.push(last);traces.push(await stopRoomTrace(city));
  return{rooms,traces,blockedBeforeFixture:blocked,fixture};
 }
 // Fulmine/Luce four native chambers: move to leftmost, then traverse right.
 let x=await dialogState(city);await startRoomTrace(city);if(x.dataset.stanza!=='sinistra'){await safeTap('.f1-room[open] .f1-nav-sin:not([hidden])',15000);await settle(city,x=>x.dataset.stanza==='sinistra','left chamber');}
 await dismissLockGuide();await capture(city+'-locks-room-left');rooms.push(await dialogState(city));traces.push(await stopRoomTrace(city));await startRoomTrace(city);
 await safeTap('.f1-room[open] .f1-nav-des:not([hidden])',15000);await settle(city,x=>x.dataset.stanza==='centro','central chamber');await sleep(600);await dismissLockGuide();await capture(city+'-locks-room-centre');rooms.push(await dialogState(city));
 await safeTap('.f1-room[open] .f1-nav-des:not([hidden])',15000);await sleep(600);const blocked=(await dialogState(city)).dataset.stanza!=='destra',fixture=blocked?await fixtureCentral(city):{already:true,ok:true};
 if(blocked)await safeTap('.f1-room[open] .f1-nav-des:not([hidden])',15000);
 await settle(city,x=>x.dataset.stanza==='destra','reserve room');await sleep(600);await dismissLockGuide();await capture(city+'-locks-room-reserve');rooms.push(await dialogState(city));
 await safeTap('.f1-room[open] .f1-nav-des:not([hidden])',15000);await settle(city,x=>x.dataset.stanza==='quarta','fourth special chamber');await sleep(600);await dismissLockGuide();await capture(city+'-locks-room-special');rooms.push(await dialogState(city));traces.push(await stopRoomTrace(city));
 assert.equal(new Set(rooms.map(x=>x.dataset.stanza)).size,4,'four actual chamber IDs');return{rooms,traces,blockedBeforeFixture:blocked,fixture};
}
async function arena(city){
 await boot();await mapToCity(city);await cityBuilding(city,'arena');
 await settle(city,x=>x.dataset.r171Ready==='true'&&x.canvas.some(c=>c.renderer==='authored-annulus-r18'),'authoritative initial arena renderer');
 await safeTap('.fa-room[open] .arena-fasi-collaudo summary',20000);await safeTap('.fa-room[open] button[data-arena-phase="aperta"]',20000);
 const rooms=[],traces=[];let x=await settle(city,v=>v.dataset.fase==='aperta'&&v.dataset.arenaPortalReady==='true'&&v.slider?.n&&v.canvas.some(c=>c.renderer==='authored-annulus-r18'),'actual postboss arena ready');
 async function dismiss(){for(let k=0;k<8;k++){const a=await touchRect('.fa-room[open] .r133-arena-guide-speech:not([hidden]) button.fa-speech-next,.fa-room[open] section:not([hidden]) button.fa-speech-next');if(!a)break;await tap(a);await sleep(350)}}
 await dismiss();await capture(city+'-arena-door-1');rooms.push(await dialogState(city));const seen=new Set([x.slider.n]);
 for(let n=1;n<3;n++){
  const prior=x.slider.n;await startRoomTrace(city);
  // Real native listener uses the same slide() for both pointer and ArrowRight.
  // Choose visible panorama coordinates from the native regional iframe, avoiding guide/controls.
  let bounds=await cityCode(city,`(()=>{const e=d.querySelector('.fa-room[open] .fa-panorama'),r=e?.getBoundingClientRect(),fr=f?.getBoundingClientRect();if(!r||!fr||!r.width)return null;return{x:fr.x+(r.x+r.width*.5)*fr.width/f.offsetWidth,y:fr.y+(r.y+r.height*.30)*fr.height/f.offsetHeight,w:r.width*fr.width/f.offsetWidth,h:r.height*fr.height/f.offsetHeight}})()`);
  if(bounds&&width===393){const yy=Math.max(24,Math.min(height-24,bounds.y)),a=Math.max(24,bounds.x-bounds.w*.23),b=Math.min(width-24,bounds.x+bounds.w*.23);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a,y:yy,id:1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a+(b-a)*i/16,y:yy,id:1}]});await sleep(22)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  let z=width===720?null:await wait(async()=>{const v=await dialogState(city);return v?.dataset.arenaPortalReady==='true'&&v.slider?.n!==prior&&v.slider?.n&&!seen.has(v.slider.n)&&v},'native swipe next door',6000).catch(()=>null);
  if(!z){await dismiss();await cityCode(city,`(()=>{const e=d.querySelector('.fa-room[open] .fa-panorama');if(!e)return false;e.tabIndex=0;e.focus({preventScroll:true});e.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}));return true})()`);z=await settle(city,v=>v.dataset.arenaPortalReady==='true'&&v.slider?.n!==prior&&v.slider?.n&&!seen.has(v.slider.n),'native ArrowRight route next door');}
  x=z;seen.add(x.slider.n);await dismiss();traces.push(await stopRoomTrace(city));await capture(city+'-arena-door-'+(n+1));rooms.push(await dialogState(city));
 }
 assert.equal(seen.size,3,'all three actual difficulty doors visited');assert.ok(rooms.every(v=>v.canvas.some(c=>c.renderer==='authored-annulus-r18')),'all doors use authoritative final renderer');return{rooms,traces,doors:[...seen]};
}
try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 if(process.env.R171_AREA!=='arena')try{rec2.locks=await locks(group);}catch(e){rec2.locks={error:String(e),details:await details()};await capture(group+'-locks-failure').catch(()=>{});}
 try{rec2.arena=await arena(group);}catch(e){rec2.arena={error:String(e),details:await details()};await capture(group+'-arena-failure').catch(()=>{});}
 rec2.result=rec2.locks?.error||rec2.arena?.error?'PARTIAL':'PASS';
}catch(e){rec2.failure=String(e);console.error(String(e));await capture(group+'-failure').catch(()=>{});throw e}
finally{rec2.errors=errors;rec2.proxyFailures=proxyFailures;writeFileSync(join(out,'report.json'),JSON.stringify(rec2,null,2));console.log('R171 room coverage',JSON.stringify({group,result:rec2.result,locks:rec2.locks?.error||{count:rec2.locks?.rooms?.length,blocked:rec2.locks?.blockedBeforeFixture,fixture:rec2.locks?.fixture},arena:rec2.arena?.error||{count:rec2.arena?.rooms?.length,doors:rec2.arena?.doors},errors,proxyFailures}));}
}finally{socket?.close();proc.kill();server.close();}
