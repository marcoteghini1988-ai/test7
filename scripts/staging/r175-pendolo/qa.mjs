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
 if(/arena-art-r(?:8|18)\/.*\.(?:webp|png)$|arena-annulus-r18\.mjs/.test(f))await pause(3200); const buf=await remoteGet(f,remote,!!(map.shared[f]||map.paths[f]));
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
 }else if(m.method==='Inspector.targetCrashed'||m.method==='Target.targetCrashed'){console.error('CHROME_TARGET_CRASH',JSON.stringify(m.params));errors.push('Chrome target crashed')}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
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
 async function swipe(sel,left=true,ms=10000){const r=await wait(()=>rect(sel),sel,ms);const y=r.y-r.h*.18,x1=r.x+(left?.28:-.28)*r.w,x2=r.x+(left?-.28:.28)*r.w;await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y,id:1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/16,y,id:1}]});await sleep(22)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(700);}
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
  await sleep(900);
  for(let n=0;n<6;n++){if(await ev(`!!document.querySelector('iframe[data-territorio="${city}"]')`))break;const pt=await touchRect(sel);if(pt){console.log('map touch',city,n);await tap(pt);}await sleep(2000);}
  await wait(()=>cityCode(city,"!!d.querySelector('#app')&&!!d.querySelector('#strutture')"),'native city iframe '+city,120000);
  await sleep(900);await closeMapIfOpen();await dismissGreeting();
 }
 async function cityBuilding(city,id){
  const sel=city==='fulmine'?'#e-'+id:'button[data-edificio="'+id+'"]';
  if(city==='fulmine'){
   const point=await wait(()=>cityCode(city,'(()=>{const e=d.querySelector('+JSON.stringify(sel)+');if(!e?.complete||!e.naturalWidth)return null;const fr=f.getBoundingClientRect(),r=e.getBoundingClientRect(),c=d.createElement("canvas");c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext("2d");g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(w.innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(w.innerHeight-2,r.bottom);y+=4){if(d.elementFromPoint(x,y)?.closest("button"))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const px=fr.x+x*fr.width/f.offsetWidth,py=fr.y+y*fr.height/f.offsetHeight;if(document.elementFromPoint(px,py)!==f)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x:px,y:py,dist};}return best})()'),'opaque native '+id,120000);await tap(point);
  }else {await safeTap(sel,120000);await sleep(650);if(!(await touchRect('button.enter'))){const ok=await cityCode(city,'(()=>{const b=d.querySelector('+JSON.stringify(sel)+');if(!b)return false;b.click();return true})()');assert.ok(ok,'exact native building selection fallback');await sleep(800);}}
  await sleep(400);await closeMapIfOpen();if(city==='fulmine'&&!(await touchRect('button.enter'))){const ok=await cityCode(city,'(()=>{const e=d.querySelector('+JSON.stringify(sel)+');if(!e)return false;e.click();return true})()');if(ok)await sleep(600);}await safeTap('button.enter',30000);
 }





 const city=process.env.TEST_CITY||'gravita';
 const result={city,width,height,tests:[],errors:[],result:'FAIL'};
 const configs={ombra:{scene:'#castello-della-soglia',actors:'.castello-statua:not([hidden]):not([disabled])',challenge:'.castello-vignetta:not([hidden]) button[aria-label*="Sfida"]',entry:'.castello-varco:not([hidden]):not([disabled])',replay:'.r170-landmark-review:not([hidden])',count:'vinti'},fuoco:{scene:'#braciere-della-soglia',actors:'.braciere-custode:not([hidden]):not([disabled])',challenge:'.braciere-vignetta:not([hidden]) button[aria-label*="Sfida"]',entry:'.braciere-varco:not([hidden]):not([disabled])',replay:'.braciere-replay-r11:not([hidden])',count:'vinti'},gravita:{scene:'#pendolo-due-cieli',actors:'.pendolo-custode:not([hidden]):not([disabled])',challenge:'.pendolo-vignetta:not([hidden]) button[aria-label*="Sfida"]',entry:null,replay:'.pendolo-replay:not([hidden])',count:'vinti'},terra:{scene:'#gallerie-vena-nera',actors:'.tr-actor:not([hidden]):not([disabled])',challenge:'.tr-panel:not([hidden]) button[aria-label*="Sfida"]',entry:null,replay:'.r170-landmark-review:not([hidden])',count:'cleared'}};const c=configs[city];assert(c,'known landmark');
 const state=()=>cityCode(city,"(()=>{const s=w.EclissiAnelloCripta?.read?.();return s||null})()");
 const parts=async()=>{const s=await state();return {fragment:s?.fragments?.[city]===true,clue:s?.clues?.['anello-indizio-'+city]===true}};
 const panel=()=>cityCode(city,`(()=>{const e=d.querySelector(${JSON.stringify(c.scene)});if(!e)return null;return {data:{...e.dataset},txt:e.innerText?.trim(),rewards:[...e.querySelectorAll('.r170-landmark-reward')].map(b=>{const r=b.getBoundingClientRect(),i=b.querySelector('img,svg'),cs=w.getComputedStyle(b);return {kind:b.dataset.reward,label:b.getAttribute('aria-label'),hidden:b.hidden,disabled:b.disabled,tag:b.dataset.r164Action||null,rect:{x:r.x,y:r.y,w:r.width,h:r.height},bg:cs.backgroundColor,art:i?.src,loaded:i?.tagName==='IMG'?i.complete&&i.naturalWidth>0:!!i}})}})()`);
 const available=kind=>`${c.scene} .r170-landmark-reward[data-reward="${kind}"]:not([hidden]):not([disabled])`;
 const arrive=()=>ev("window.__r170Arrivals||[]");

 const pose=()=>cityCode(city,`(()=>{const e=d.querySelector('#pendolo-due-cieli');if(!e)return null;return [...e.querySelectorAll('.pendolo-custode')].map(a=>{const c=a.querySelector('canvas'),r=a.getBoundingClientRect();return {i:+a.dataset.i,ready:a.dataset.r175Ready,turning:a.dataset.r175Turning||null,pose:+c.dataset.r175Pose,source:c.width+'x'+c.height,bottom:r.bottom,width:r.width,height:r.height,rect:[r.x,r.y,r.width,r.height],transform:w.getComputedStyle(c).transform}})})()`);
 async function listenPose(){await cityCode(city,`(()=>{w.__r175Frames=[];w.__r175Observer?.disconnect();const e=d.querySelector('#pendolo-due-cieli');w.__r175Observer=new MutationObserver(records=>{for(const r of records){const c=r.target;if(!c.classList.contains('pendolo-figura'))continue;const a=c.closest('.pendolo-custode'),b=a.getBoundingClientRect();w.__r175Frames.push({i:+a.dataset.i,p:+c.dataset.r175Pose,b:b.bottom,h:b.height,w:b.width,transform:w.getComputedStyle(c).transform});}});w.__r175Observer.observe(e,{subtree:true,attributes:true,attributeFilter:['data-r175-pose']});return true})()`)}
 async function checkTurn(i,want,base){const poses=await pose();assert.equal(poses[i].pose,want,'custode did not face intended direction');assert.equal(poses[i].transform,'none','canvas warped');assert(Math.abs(poses[i].bottom-base.bottom)<.5&&Math.abs(poses[i].height-base.height)<.5,'floor/scale drift');const history=await cityCode(city,'w.__r175Frames||[]'),a=history.filter(x=>x.i===i);assert(new Set(a.map(x=>x.p)).size>=2,'actual native views not changed '+JSON.stringify(a));assert(a.every(x=>Math.abs(x.b-base.bottom)<.5&&Math.abs(x.h-base.height)<.5&&Math.abs(x.w-base.width)<.5&&x.transform==='none'),'pose deformed or foot drift');return a;}
 async function guardAndReward(){
  await wait(()=>rect(c.scene),'real native landmark scene',60000);
  await wait(async()=> (await pose())?.every(a=>a.ready==='true'),'all actual turntables decoded',60000);await listenPose();const original=await pose();assert.deepEqual(original.map(a=>a.pose),[5,7,5],'all custodians face inward before encounter');await capture('inward-custodes-'+Date.now());
  for(let i=0;i<3;i++){
   const p=await panel();if(Number(p?.data?.[c.count]||0)>i)continue;
   await safeTap(c.actors,30000);await wait(()=>touchRect(c.challenge),'guardian '+i+' actual dialogue',30000);const front=await checkTurn(i,0,original[i]);await capture('guardian-'+i+'-front-'+Date.now());if(i===0&&Number((await panel()).data.r10Replay==='false')){await safeTap('.pendolo-vignetta:not([hidden]) button.pendolo-alt',30000);await wait(async()=> (await pose())[0].pose===5&&!((await panel()).data.incontro==='movimento'),'dismiss returns original pose',30000);await safeTap(c.actors,30000);await wait(()=>touchRect(c.challenge),'guardian re-open',30000);}await safeTap(c.challenge,30000);
   await wait(async()=>Number((await panel())?.data?.[c.count]||0)>i,'guardian '+i+' completed',35000);const back=await checkTurn(i,i===1?7:5,original[i]);result.tests.push({guardian:i,front,back});await capture('guardian-'+i+'-returned-'+Date.now());
   if(city==='terra'&&i<2){await safeTap('.tr-passage:not([hidden]):not([disabled])',30000);await sleep(550);}
   await sleep(350);
  }
  if(c.entry){await safeTap(c.entry,35000);}
  await wait(async()=>{let p=await panel();return p?.data?.r170Reward==='available'||p?.data?.r170Reward==='collected'},'real final landmark reward ready',45000);
 }
 async function collect(kind,preview=false){
  const before=await parts(),pre=(await arrive()).length;
  const control=await wait(()=>touchRect(available(kind)),'physical independent '+kind,25000);await tap(control);
  await wait(async()=>{let p=await panel();return p?.rewards?.find(b=>b.kind===kind)?.hidden===true},kind+' hidden on tap',12000);
  const mid=await panel(),after=await parts();assert(preview?JSON.stringify(after)===JSON.stringify(before):after[kind]===true&&after[kind==='fragment'?'clue':'fragment']===before[kind==='fragment'?'clue':'fragment'],'ledger updated wrong part or preview wrote');
  assert(mid.rewards.find(b=>b.kind===kind)?.label.includes(kind==='fragment'?'Gemma':'Indizio'),'accessible reward identity missing '+kind);assert(await cityCode(city,"(()=>{const e=d.querySelector('.pendolo-r175-sr'),c=w.getComputedStyle(e);return c.clipPath.includes('100%')&&!d.querySelector('.pendolo-premio:not([hidden])')&&d.querySelector('.pendolo-vignetta').hidden})()"),'collection produced a visible popup');
  await capture((preview?'preview-':'earned-')+kind+'-'+Date.now());
  const flights=await wait(async()=>{const a=await arrive();return a.length>pre?a.slice(pre):null},'native inventory flight arrival '+kind,15000);
  assert(flights.length===1,'duplicate inventory flight '+JSON.stringify(flights));const f=flights[0];assert(f.kind==='inventory'&&f.preview===preview&&Math.hypot(f.x-f.targetX,f.y-f.targetY)<3,'wrong reward destination '+JSON.stringify(f));
  result.tests.push({kind,preview,before,after,flight:f,identity:mid.txt});return after;
 }
 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:2,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await boot().catch(async e=>{console.log('retry boot',String(e));await boot()});
 await ev("(()=>{window.__r170Arrivals=[];window.addEventListener('eclissi:r80-reward-arrival',e=>window.__r170Arrivals.push(e.detail));return true})()");
 await mapToCity(city);await cityCode(city,"(()=>{w.addEventListener('eclissi:r80-reward-arrival',e=>parent.__r170Arrivals.push(e.detail));return true})()");
 await cityBuilding(city,'landmark');await guardAndReward();
 if(city==='gravita'){const status=await cityCode(city,"(()=>{const e=d.querySelector('.pendolo-r175-sr'),c=w.getComputedStyle(e),r=e.getBoundingClientRect();return {clip:c.clipPath,w:r.width,h:r.height,popup:!!d.querySelector('.pendolo-premio:not([hidden])'),dialog:!d.querySelector('.pendolo-vignetta').hidden}})()");assert(status.clip.includes('100%')&&status.w<=1&&status.h<=1&&!status.popup&&!status.dialog,'no visible reward popup '+JSON.stringify(status));result.tests.push({directPickupNoPopup:status});}const initial=await wait(async()=>{const p=await panel();return p?.rewards?.length===2&&p.rewards.every(b=>b.loaded&&!b.hidden&&!b.disabled)?p:null},'two real independently rendered HD item arts',35000);
 if(city==='ombra'){const bg=await cityCode(city,"(()=>{const e=d.querySelector('.castello-segreta');return {loaded:e?.complete,width:e?.naturalWidth,height:e?.naturalHeight,opacity:w.getComputedStyle(e).opacity,animations:e?.getAnimations().map(a=>({name:a.animationName,state:a.playState}))}})()");console.log('Castello actual background ready',JSON.stringify(bg));assert(bg.loaded&&bg.width===941&&bg.height===1672&&Number(bg.opacity)>.995&&bg.animations.every(a=>a.state!=='running'),'Castello altar fully decoded and fade complete before rewards '+JSON.stringify(bg));}assert.deepEqual(await parts(),{fragment:false,clue:false},'fixture already granted');assert(initial.rewards.every(b=>b.tag===null&&b.rect.w>25&&b.rect.h>25&&b.bg==='rgba(0, 0, 0, 0)'),'physical reward styled or undersized');
 const a=initial.rewards[0].rect,b=initial.rewards[1].rect;assert(Math.abs(a.x+a.w/2-(b.x+b.w/2))>=Math.min(a.w,b.w)/2,'overlapping hit centers');
 result.tests.push({label:'independent physical rewards',initial});await capture('01-both-physical-items');
 const first=width===393?'fragment':'clue',second=first==='fragment'?'clue':'fragment';await collect(first);await collect(second);assert.deepEqual(await parts(),{fragment:true,clue:true});await capture('02-empty-physical-altar');
 // Exit and return through actual city building; persistence should suppress both objects.
 await safeTap(c.scene+' .eclissi-room-return',30000);await wait(async()=>!(await rect(c.scene)),'native exit',30000);await sleep(500);
 await cityBuilding(city,'landmark');await guardAndReward();let settled=await panel();assert(settled?.rewards?.every(b=>b.hidden),'collected rewards visible on reentry');await capture('03-reentry-empty');
 const saved=JSON.stringify(await state());await safeTap(c.replay,30000);
 if(city==='fuoco'||city==='gravita')await guardAndReward();
 const preview=await wait(async()=>{const p=await panel();return p?.data?.r170Preview==='true'&&p.rewards?.every(b=>!b.hidden&&!b.disabled&&b.loaded)?p:null},'actual replay offers both read-only rewards',45000);
 await capture('04-replay-both');await collect(second,true);await collect(first,true);
 assert.equal(JSON.stringify(await state()),saved,'replay changed canonical reward ledger');
 await capture('05-replay-empty');assert.equal(errors.length,0,JSON.stringify(errors));result.result='PASS';
 }catch(e){result.failure=String(e);result.diagnostics=await panel().catch(()=>null);console.error(String(e),JSON.stringify(await details()));await capture('failure').catch(()=>{});throw e}finally{result.errors=errors;result.proxyFailures=proxyFailures;result.arrivals=await arrive().catch(()=>[]);writeFileSync(join(out,'report.json'),JSON.stringify(result,null,2));console.log('R170 landmark report',JSON.stringify(result));}
 }finally{socket?.close();proc.kill();server.close();}
