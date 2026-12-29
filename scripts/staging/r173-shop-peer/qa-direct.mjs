#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R134_SHA;assert.ok(pin);const diskCache=process.env.R173_CACHE||'/tmp/r173-shop-cache-'+pin;mkdirSync(diskCache,{recursive:true});
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
let map=process.env.QA_MAP?JSON.parse(readFileSync(process.env.QA_MAP,"utf8")):null;console.log("map ready local",!!map);for(let i=0;i<7&&!map;i++){try{const r=await fetch(root+'asset-map.json?qa='+i,{signal:AbortSignal.timeout(20000)});if(r.ok)map=await r.json()}catch{}if(!map)await new Promise(r=>setTimeout(r,500*(i+1)))}assert.ok(map);
const observed=new Set(),cache=new Map(),pending=new Map(),proxyFailures=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function remoteGet(f,remote,known){
 if(cache.has(f))return cache.get(f);const fp=join(diskCache,encodeURIComponent(f));if(existsSync(fp)){const b=readFileSync(fp);cache.set(f,b);return b;}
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
     cache.set(f,buf);try{const tmp=fp+'.'+process.pid;writeFileSync(tmp,buf);(await import('node:fs')).renameSync(tmp,fp);}catch{}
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
 }const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:94});writeFileSync(join(out,name+'.jpg'),Buffer.from(shot.data,'base64'));};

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
  console.log("boot navigate",baseURL);await send('Page.navigate',{url:baseURL});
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
  await wait(()=>rect(sel),'actual map point '+city,35000);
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







const trace=[];const group=process.env.R171_CITY||'vento';
const rec2={width,height,group,buildings:[],result:'FAIL'};
const sampleJS=`(()=>{const a=[];function scan(d,n=0){if(!d||n>4)return;const w=d.defaultView;if(!w)return;const dl=[...d.querySelectorAll('dialog[open]')].filter(e=>{const r=e.getBoundingClientRect();return r.width*r.height>w.innerWidth*w.innerHeight*.25});const panels=[...d.querySelectorAll('.approved-village-home .approved-village-panel,.approved-village-home .thread-interior:has(.crypt-room)')].filter(e=>{const r=e.getBoundingClientRect();return r.width*r.height>w.innerWidth*w.innerHeight*.25&&e.querySelector('.arena-room,.market-room,.machine-bay,.gallery,.crypt-room')});const scope=dl.at(-1)||panels.at(-1)||d;const ims=[];for(const e of scope.querySelectorAll('img,canvas,iframe')){const r=e.getBoundingClientRect();if(r.width*r.height<w.innerWidth*w.innerHeight*.055||r.bottom<0||r.top>w.innerHeight||r.right<0||r.left>w.innerWidth||e.closest('[hidden]'))continue;const c=w.getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)continue;const src=e.tagName==='IMG'?e.src:e.tagName==='IFRAME'?e.src:(e.dataset.arenaRenderer||e.dataset.renderer||'canvas');const cur=e.currentSrc||'';ims.push({tag:e.tagName,cls:typeof e.className==='string'?e.className:'',area:Math.round(r.width*r.height/(w.innerWidth*w.innerHeight)*100),src:src?.split('/test7/collaudo-gioco/').pop(),cur:cur?.split('/test7/collaudo-gioco/').pop(),complete:e.complete,w:e.tagName==='IMG'?e.naturalWidth:e.width,h:e.tagName==='IMG'?e.naturalHeight:e.height});}
const cvs=[...d.querySelectorAll('canvas')].map(e=>{const r=e.getBoundingClientRect(),c=w.getComputedStyle(e);return {cls:String(e.className),attrs:[...e.attributes].map(x=>[x.name,x.value]),dataset:{...e.dataset},rect:[r.x,r.y,r.width,r.height],opacity:c.opacity,display:c.display,visibility:c.visibility,parent:e.parentElement?.className};}).filter(e=>e.rect[2]>0);const plots=[...d.querySelectorAll('[data-edificio-home]')].map(e=>{let chain=[];for(let p=e;p&&chain.length<7;p=p.parentElement){let c=w.getComputedStyle(p),r=p.getBoundingClientRect();chain.push({cls:String(p.className),data:{...p.dataset},display:c.display,visibility:c.visibility,opacity:c.opacity,rect:[r.x,r.y,r.width,r.height]});}return{id:e.dataset.edificioHome,chain};});a.push({url:d.URL.split('/test7/collaudo-gioco/').pop(),canvasDom:cvs,plots,bodyData:{...d.body?.dataset},rootData:{...d.documentElement?.dataset},scene:d.querySelector('#app')?.dataset.scena,building:d.querySelector('#app')?.dataset.interno,dialogs:[...dl,...panels].map(e=>({id:e.id,cls:e.className,ready:e.dataset.arenaInside,phase:e.dataset.fase,pending:e.dataset.r171Pending,visualReady:e.dataset.r171Ready,delay:e.dataset.r171Delay,reason:e.dataset.r171Reason,opacity:w.getComputedStyle(e).opacity})),mapVisible:!!d.querySelector('#stage')&&w.getComputedStyle(d.querySelector('#stage')).display!=='none'&&w.getComputedStyle(d.querySelector('#stage')).visibility!=='hidden',images:ims.slice(0,14)});
for(const f of d.querySelectorAll('iframe'))try{if(!f.closest('[hidden]')&&f.getBoundingClientRect().width>0)scan(f.contentDocument,n+1)}catch{}}scan(document);return a})()`;
const record=()=>ev(sampleJS);
async function startTrace(){await ev("window.__r171Log=[];window.__r171Start=performance.now();window.__r171Run=true;(()=>{let prev='';function tick(){if(!window.__r171Run)return;let a="+sampleJS+",sig=JSON.stringify(a);if(sig!==prev){prev=sig;window.__r171Log.push({ms:Math.round(performance.now()-window.__r171Start),a});}if(window.__r171Log.length<300)requestAnimationFrame(tick);}requestAnimationFrame(tick)})();true");}
async function stopTrace(){return await ev("window.__r171Run=false;window.__r171Log||[]")}
async function sampleEntry(city,id){
 await startTrace();
 try{
  if(city==='home'){
   await closeMapIfOpen();await waitHomeProjection();const sel='button[data-edificio-home="'+id+'"]';await safeTap(sel,30000);await sleep(250);
   const required=['shop','arena','hangar','command'].includes(id);const entry=required?await wait(async()=>await touchRect('button.enter,button#enter')||await byText('^Entra$|^Enter$'),'Home visible Enter '+id,12000):await touchRect('button.enter,button#enter')||await byText('^Entra$|^Enter$');if(entry){console.log('Home QA actual Enter',id,entry);await tap(entry);}else console.log('Home QA direct route',id);
  }else await cityBuilding(city,id);
  await capture(city+'-'+id+'-entry').catch(()=>{});await sleep(250);await capture(city+'-'+id+'-250ms').catch(()=>{});await sleep(1100);if(city==='home'&&['shop','arena','hangar','command'].includes(id)){const sel=({shop:'.market-room',arena:'.arena-room',hangar:'.machine-bay,.bay-stage',command:'.gallery'})[id];await wait(()=>ev(`(()=>{const sel=${JSON.stringify(sel)};function scan(d,n=0){if(!d||n>4)return false;const a=d.querySelector(sel);if(a&&a.getBoundingClientRect().width>0)return true;for(const f of d.querySelectorAll('iframe'))try{if(!f.closest('[hidden],[inert]')&&scan(f.contentDocument,n+1))return true}catch{}return false;}return scan(document)})()`),'actual native Home '+id+' room',60000);}if(process.env.R171_MODE==='candidate'){await wait(async()=>{const v=await record();return !v.some(f=>f.dialogs.some(x=>x.pending==='true'))},'scene visual gate completed',15000);}await capture(city+'-'+id+'-settled').catch(()=>{});
  const first=await stopTrace(),ready=await record(),rooms=[];if(process.env.R171_MODE==='candidate'){const gates=ready.flatMap(f=>f.dialogs.filter(x=>x.visualReady));for(const g of gates)assert.notEqual(g.visualReady,'timeout','scene gate released by timeout '+g.cls+' '+g.reason);}
  for(let n=0;n<3;n++){
   const sel=city==='home'?'.approved-village-panel,.thread-interior,dialog[open],.market-room,.machine-bay,.arena-room':'dialog[open]';
   const r=await rect(sel);if(!r||r.w<width*.5||r.h<height*.5)break;
   await startTrace();await swipe(sel,false,10000).catch(()=>{});await capture(city+'-'+id+'-room-'+(n+2)).catch(()=>{});await sleep(350);const path=await stopTrace();rooms.push(path);
  }
  rec2.buildings.push({id,first,ready,rooms});
 }catch(e){rec2.buildings.push({id,error:String(e),first:await stopTrace(),details:await details()});await capture(city+'-'+id+'-error').catch(()=>{});}
}
async function refreshEntry(city){await boot();if(city!=='home')await mapToCity(city)}
const shopCities=(process.env.R171_CITIES||group).split(',');
const shopStateJS=`(()=>{function go(d,sx=1,sy=1,dx=0,dy=0,n=0){if(!d||n>5)return null;const el=d.querySelector('.market-room'),walk=el?.querySelector('.market-walk');if(walk&&walk.getBoundingClientRect().width>0){const r=walk.getBoundingClientRect(),rail=walk.querySelector('.market-rail'),world=walk.querySelector('.market-world'),img=walk.querySelector('.market-world>img'),mask=walk.querySelector('.home-bar-foreground-r34.regional-bar-mask-r55'),clerk=walk.querySelector('.home-bar-clerk-r34');const w=d.defaultView,actual=e=>{if(!e||e.closest('[hidden]'))return false;const z=e.getBoundingClientRect(),st=w.getComputedStyle(e);return z.width>0&&z.height>0&&st.display!=='none'&&st.visibility!=='hidden'&&+st.opacity>.05};const legacy=[...walk.querySelectorAll('.market-staff,.home-market-glass-rail,img[src*=helios-counter],img[src*="campagna/mercati/panorami"]')].filter(actual).map(e=>e.currentSrc||e.src||e.className);return{city:el.dataset.r126City,level:+el.dataset.r126Level,shopLevel:+walk.dataset.r126ShopLevel,stop:walk.dataset.stop,locked:walk.dataset.r126ExchangeLocked,lockFeedback:!!walk.querySelector('[data-r126-lock-feedback=true]'),caption:walk.querySelector('.station-caption')?.innerText,panorama:img?.currentSrc,panoramaReady:!!img?.complete&&img.naturalWidth>0,mask:mask?.currentSrc,maskReady:!!mask?.complete&&mask.naturalWidth>0,theme:world?.dataset.regionalBarR55,currentSet:world?.dataset.homeBarR34,clerkReady:!!clerk&&clerk.dataset.r58Sleeping==='true'&&clerk.dataset.r581Park==='destination',clerkData:clerk?{...clerk.dataset}:null,guide:actual(walk.querySelector('.r126-guide-close')),legacy,transform:w.getComputedStyle(rail).transform,walk:{x:dx+r.x*sx,y:dy+r.y*sy,w:r.width*sx,h:r.height*sy},staff:[...walk.querySelectorAll('[data-stop],[class*=clerk],[class*=commessa],[class*=sales]')].map(e=>{const z=e.getBoundingClientRect();return{cls:String(e.className),data:{...e.dataset},rect:[z.x,z.y,z.width,z.height]}}).slice(0,20)}}for(const f of d.querySelectorAll('iframe'))try{if(f.closest('[hidden],[inert]'))continue;const r=f.getBoundingClientRect();if(!r.width||!r.height)continue;const fx=r.width/f.offsetWidth||1,fy=r.height/f.offsetHeight||1;const a=go(f.contentDocument,sx*fx,sy*fy,dx+(r.x+f.clientLeft*fx)*sx,dy+(r.y+f.clientTop*fy)*sy,n+1);if(a)return a}catch{}return null}return go(document)})()`;
const shopState=()=>ev(shopStateJS);
async function shopSwipe(left){
 const a=await wait(shopState,'actual child market-walk',50000);const r=a.walk;
 const y=Math.min(height-35,Math.max(75,r.y+r.h*.5));const x1=Math.min(width-20,Math.max(20,r.x+(left?.75:.25)*r.w));const x2=Math.min(width-20,Math.max(20,r.x+(left?.25:.75)*r.w));
 await ev("window.__shopTrace=[];window.__shopOn=true;(()=>{let p='';function tick(){if(!window.__shopOn)return;let a="+shopStateJS+",s=JSON.stringify(a);if(s!==p)window.__shopTrace.push({ms:performance.now(),a});p=s;if(window.__shopTrace.length<150)requestAnimationFrame(tick)}requestAnimationFrame(tick)})()");
 await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y,id:1}]});
 for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/16,y,id:1}]});await sleep(25)}
 await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(1200);
 const frames=await ev('window.__shopOn=false;window.__shopTrace||[]');return {before:a,after:await shopState(),frames};
}
function verifyScene(city,a,settled=true){assert.ok(a&&a.panoramaReady&&a.maskReady,'current city backdrop/mask not ready '+JSON.stringify(a));assert.equal(a.city,city);assert.equal(a.theme,city,'regional artwork not current');assert.equal(a.currentSet,'true','native R55 storefront not active');assert.equal(a.panorama,a.mask,'foreground and backing mismatch');assert.ok(a.legacy.length===0,'legacy storefront visible '+JSON.stringify(a.legacy));if(settled)assert.ok(a.clerkReady,'clerk failed to park at destination '+JSON.stringify(a.clerkData));}
async function settleShop(city,target){const a=await wait(async()=>{const v=await shopState();return v?.stop===target&&v.panoramaReady&&v.maskReady&&v.clerkReady&&v},'current '+city+' '+target+' clerk parked',18000);verifyScene(city,a);const g=await touchRect('.r126-guide-close');if(g){await tap(g);await sleep(250);}return await shopState();}
async function nativeUpgrade(city){let a=await shopState();if(a.locked!=='true')return {native:false,after:a};const upgrade=await touchRect('.market-room [data-r141-upgrade]');if(!upgrade)return {native:false,reason:'upgrade not available in trial profile',after:a};await tap(upgrade);let confirmations=0;for(let i=0;i<3;i++){await sleep(350);const q=await touchRect('dialog.market-prism-confirm[open] footer button:last-child');if(q){await tap(q);confirmations++;continue}if((await shopState())?.locked!=='true')break;}
 try{a=await wait(async()=>{const q=await shopState();return q?.locked!=='true'&&q},'QA-only native shop level 2',12000);return {native:true,confirmations,after:a};}catch{return {native:true,confirmations,reason:'upgrade did not unlock exchange',after:await shopState()};}}
async function shopCheck(city){
 const fixture=new URL('qa-shop-fixture.html',baseURL);fixture.searchParams.set('city',city);fixture.searchParams.set('lang','en');await send('Page.navigate',{url:fixture.href});await wait(()=>ev('window.__r173NativeFixture?.opening===true'),'native economy fixture '+city,60000);await startTrace();await wait(()=>shopState(),'actual child market room '+city,90000);
 await wait(async()=>{const a=await shopState();return a?.panoramaReady&&a?.maskReady&&a},'shop panorama/foreground',90000);
 await wait(async()=>!(await record()).some(f=>f.dialogs.some(x=>x.pending==='true')),'shop gate completed',20000);
 const entry=await settleShop(city,'packs'),gate=await record(),entryTrace=await stopTrace();assert.equal(entry.stop,'packs','must enter Pacchetti');
 await capture(city+'-packs-initial');console.log(city,'actual entry',entry.stop,entry.level,entry.shopLevel,entry.locked,entry.panoramaReady);
 const moves=[];const move=async(left,target,locked=false)=>{const m=await shopSwipe(left);moves.push(m);assert.equal(m.after?.stop,target,'native actual swipe '+city+' '+target);for(const f of m.frames){if(f.a)verifyScene(city,f.a,false);}if(locked)assert.ok(m.after.lockFeedback,'expected locked exchange feedback');const a=await settleShop(city,target);m.settled=a;await capture(city+'-'+target+'-'+moves.length);console.log(city,'actual swipe',m.before.stop,'->',a.stop,'locked',m.after.lockFeedback,'rail',a.transform);return a;};
 let a=await move(false,'decks');a=await move(true,'packs');a=await move(true,'singles');let upgrade=null;
 if(a.locked==='true'){await move(true,'singles',true);upgrade=await nativeUpgrade(city);console.log(city,'QA-only upgrade',JSON.stringify({result:upgrade.reason||'unlocked',level:upgrade.after?.level,confirmations:upgrade.confirmations}));a=upgrade.after;}
 if(a.locked!=='true'){await move(true,'swap');await move(false,'singles');}
 await move(false,'packs');await move(false,'decks');await move(true,'packs');
 return {city,fixture:'native-economy-level1-no-user-save',entry,gate,entryTrace,moves,upgrade,allFour:moves.some(m=>m.settled?.stop==='swap')};
}
try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 for(const city of shopCities){try{rec2.buildings.push(await shopCheck(city))}catch(e){console.error(city,String(e));rec2.buildings.push({city,error:String(e),state:await shopState(),details:await details()});await capture(city+'-error').catch(()=>{});}writeFileSync(join(out,'report.json'),JSON.stringify(rec2,null,2));}
 rec2.result=rec2.buildings.every(x=>!x.error)?'PASS':'PARTIAL';
}finally{rec2.errors=errors;rec2.proxyFailures=proxyFailures;writeFileSync(join(out,'report.json'),JSON.stringify(rec2,null,2));console.log('Native shop QA',rec2.result,JSON.stringify(rec2.buildings.map(x=>[x.city,x.entry?.stop,x.moves?.map(m=>m.after?.stop),x.allFour,x.error])));}
}finally{socket?.close();proc.kill();server.close();}
