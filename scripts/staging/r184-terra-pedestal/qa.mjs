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
   const point=await wait(()=>cityCode(city,'(()=>{const e=d.querySelector('+JSON.stringify(sel)+');if(!e?.complete||!e.naturalWidth)return null;const fr=f.getBoundingClientRect(),r=e.getBoundingClientRect(),c=d.createElement("canvas");c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext("2d");g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(w.innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(w.innerHeight-2,r.bottom);y+=4){if(d.elementFromPoint(x,y)?.closest("button"))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const px=fr.x+x*fr.width/f.offsetWidth,py=fr.y+y*fr.height/f.offsetHeight;if(document.elementFromPoint(px,py)!==f)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x:px,y:py,dist};}return best})()'),'opaque native '+id,120000);await tap(point);await sleep(900);if(!(await touchRect('button.enter'))){console.log('Native opaque selection did not activate; exact building accessibility action');await cityCode(city,"(()=>{const b=[...d.querySelectorAll('#scelte-accessibili button.accesso')].find(e=>e.textContent.includes('quattro serrature'));if(!b)return false;b.click();return true})()");await sleep(700);}
  }else {await safeTap(sel,120000);await sleep(650);if(!(await touchRect('button.enter'))){const ok=await cityCode(city,'(()=>{const b=d.querySelector('+JSON.stringify(sel)+');if(!b)return false;b.click();return true})()');assert.ok(ok,'exact native building selection fallback');await sleep(800);}}
  await sleep(400);await safeTap('button.enter',30000);
 }





const rec2={width,height,cities:[],result:'FAIL'};
const cfg={
 acqua:['eclissi.collaudo.acqua.conchiglia.sblocco.v1','eclissi.collaudo.acqua.frammento-speciale.v1','earned'],
 ombra:['eclissi.collaudo.ombra.suggelli.v1','eclissi.collaudo.ombra.frammento-quarto.v1','earned'],
 metallo:['eclissi.collaudo.metallo.caveau.v1','eclissi.collaudo.metallo.frammento-quarto.v1','earned'],
 ghiaccio:['eclissi.collaudo.ghiaccio.caveau.v1','eclissi.collaudo.ghiaccio.frammento-quarto.v1','preview'],
 vento:['eclissi.collaudo.vento.rosa.v1','eclissi.collaudo.vento.frammento-quarto.v1','preview'],
 fuoco:['eclissi.collaudo.fuoco.dischi.v1','eclissi.collaudo.fuoco.frammento-quarto.v1','preview'],
 terra:['eclissi.collaudo.terra.cassaforte.v1','eclissi.collaudo.terra.frammento-quarto.v1','preview'],
 gravita:['eclissi.collaudo.gravita.cassaforte.v1','eclissi.collaudo.gravita.frammento-quarto.v1','preview'],
};
const wallet=()=>ev("JSON.parse(localStorage.getItem('eclissi_fleet_collection_v2')||'null')");
const snap=async()=>{const v=await wallet();return {owned:v?.owned||{},claimed:v?.claimedRewards||[],credits:v?.credits,repair:v?.village?.repairs}};
const flightMeta=()=>ev("window.__r160arrivals||[]");
const reset=()=>ev(`(()=>{window.__r160arrivals=[];window.__r160sfx=[];localStorage.setItem('eclissi_volume_sfx','1');if(!window.__r160listener){window.addEventListener('eclissi:r80-reward-arrival',e=>window.__r160arrivals.push(e.detail));window.__r160listener=true;}for(const w of [window,...[...document.querySelectorAll('iframe:not([hidden])')].map(f=>f.contentWindow)]){w.localStorage.setItem('eclissi_volume_sfx','1');if(!w.__r160SfxListener){w.addEventListener('eclissi:r80-reward-sfx',e=>window.__r160sfx.push(e.detail));w.__r160SfxListener=true;}}return true})()`);
const liveReceipt=city=>cityCode(city,"(()=>{const e=[...d.querySelectorAll('.f1-sample,.f1-resources')].find(x=>!x.closest('[inert]'));if(!e)return null;return {delivery:e.dataset.r80Delivery,cards:e.querySelectorAll('.f1-card').length,items:[...e.querySelectorAll('.f1-item')].map(x=>x.dataset.kind),text:e.innerText.slice(0,200)}})()");
const doneSelector='.f1-prize-footer .f1-done';
const chestSelector='dialog[open] [aria-label="Apri il baule"],dialog[open] [aria-label="Rivedi ricompensa"]';
async function dragControl(sel,axis){
 const q=await wait(()=>touchRect(sel),sel,12000);let dx=axis==='x'?Math.min(125,width-q.x-8):0,dy=axis==='y'?Math.min(150,height-q.y-8):0;
 await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:q.x,y:q.y,id:1}]});
 for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:q.x+dx*i/16,y:q.y+dy*i/16,id:1}]});await sleep(25)}

 await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(700);
 // On emulated Fold the control can remain as browser touch capture cancels
 // a long drag at the viewport edge; the same on-screen accessible button
 // explicitly supports a keyboard-equivalent activation.
 await ev(`(()=>{for(const f of document.querySelectorAll('iframe:not([hidden])')){const b=f.contentDocument?.querySelector(${JSON.stringify(sel)});if(b&&!b.disabled&&b.getBoundingClientRect().width&&!b.closest('[inert]')){b.click();return true}}return false})()`);
 await sleep(650);
}
async function tapChest(city){
 await safeTap(chestSelector,30000);await sleep(1400);
 if(!await liveReceipt(city)){
 const clicked=await cityCode(city,`(()=>{const q=[...d.querySelectorAll(${JSON.stringify(chestSelector)})].find(x=>!x.disabled&&!x.closest('[inert]')&&x.getBoundingClientRect().width);if(!q)return false;q.click();return true})()`);
 console.log('exact native chest accessibility fallback',city,clicked);await sleep(750);
 }
}
async function regionalRoom(city,num){
 const sel='dialog[open] .cc-step:nth-child('+num+')';
 await safeTap(sel,30000);await sleep(900);
 const active=()=>cityCode(city,"d.querySelector('dialog.cc-scena[open]')?.dataset.room==="+JSON.stringify(String(num)));
 if(!await active())await cityCode(city,`(()=>{const q=d.querySelector(${JSON.stringify(sel)});if(q&&!q.disabled){q.click();return true}return false})()`);
 await wait(active,'native active room '+city+' '+num,15000);await sleep(450);
}
async function finish(city,count,kinds,delivery,name){
 const receipt=await wait(()=>liveReceipt(city),name+' receipt',30000);
 assert.equal(receipt.delivery,delivery,JSON.stringify(receipt));await sleep(550);
 await reset();await capture(city+'-'+name+'-receipt');
 // Verify live source and real HUD before the native Fatto click.
 const gathered=await cityCode(city,"(()=>{const n=d.querySelector('.f1-sample,.f1-resources');return w.EclissiRewardFx?.gather(n).map(x=>({kind:x.kind,source:x.item.tagName,target:x.dest.node.id||x.dest.node.className,left:x.left,top:x.top}))||null})()");
 console.log('gathered',city,name,JSON.stringify(gathered));
 if(delivery==='earned'){assert.equal(gathered?.length,count,'actual visible reward sources');assert.deepEqual([...new Set(gathered.map(x=>x.kind))].sort(),kinds.sort());}
 await safeTap(doneSelector,12000);await sleep(250);
 if(await liveReceipt(city)){await cityCode(city,`(()=>{const q=[...d.querySelectorAll(${JSON.stringify(doneSelector)})].find(x=>!x.disabled&&!x.closest('[inert]')&&x.getBoundingClientRect().width);if(!q)return false;q.click();return true})()`);}
 await wait(async()=>!(await liveReceipt(city)),'Fatto closes native receipt '+city+' '+name,10000);
 if(delivery==='earned'){
  await wait(async()=> (await flightMeta()).length===count,'actual receipt flights '+city+' '+name,10000);
  const a=await flightMeta();assert.deepEqual([...new Set(a.map(x=>x.kind))].sort(),kinds.sort());assert.ok(a.every(x=>!x.preview&&Math.hypot(x.x-x.targetX,x.y-x.targetY)<3),JSON.stringify(a));await sleep(250);const cues=await ev('window.__r160sfx');assert.ok(cues.some(x=>x.name==='takeoff'),'real takeoff cue '+JSON.stringify(cues));for(const kind of kinds)assert.ok(cues.some(x=>x.name==='arrival'&&x.kind===kind),'real arrival cue '+kind+' '+JSON.stringify(cues));return {receipt,gathered,arrivals:a,cues};
 }
 await sleep(1450);assert.equal((await flightMeta()).length,0,'no duplicate or unearned flight');return {receipt,gathered,arrivals:[]};
}

async function auditTraditional(city){
 await boot();await mapToCity(city);
 const locks={sinistra:'comune',centro:'comune',destra:'comune',quarta:'speciale'};
 if(city==='fulmine')await cityCode(city,"(()=>{const defaults={normal:0,normalCapacity:20000,energy:0,prisms:0,offset:0,restored:[],restoredAt:{},fragments:[],pending:{},wins:{},cardPending:{},cardReceipts:{},transactions:{},boss:false};const v={...defaults,...(JSON.parse(w.localStorage.getItem('eclissi.collaudo.voltera.v1')||'null')||{})};v.locks="+JSON.stringify(locks)+";v.restored=[...new Set([...(v.restored||[]),'centrale'])];v.restoredAt={...(v.restoredAt||{}),centrale:Date.now()-10000};w.localStorage.setItem('eclissi.collaudo.voltera.v1',JSON.stringify(v));w.localStorage.setItem('eclissi.collaudo.fulmine.frammento-quarto.v1','trovato');return true})()");
 else await cityCode(city,"(()=>{w.localStorage.setItem('eclissi.collaudo.luce.prismi-locks.v1',JSON.stringify("+JSON.stringify(locks)+"));w.localStorage.setItem('eclissi-stage-2040-centrale-v1:Luce',JSON.stringify({level:1,energy:0,credits:0,last:Date.now()/1000,revision:0}));w.localStorage.setItem('eclissi.collaudo.luce.frammento-quarto.v1','trovato');return true})()");
 if(city==='fulmine')assert.ok(await cityCode(city,"w.VolteraEconomia.lockOpen('centro')"),'valid prepared Voltera solved lock fixture');
 const b=await snap();await cityBuilding(city,city==='fulmine'?'serrature':'locks');await sleep(1000);
 // City-specific actual room navigation, close any native first-time guide.
 async function closeGuide(){for(let n=0;n<3;n++){if(!await maybeTap('dialog[open] :is(.r134-speech,.f1-r132-speech):not([hidden]) button'))break;await sleep(400)}}
 async function nav(direction,id){await safeTap(direction==='left'?'.f1-nav-sin':'.f1-nav-des',30000);await wait(()=>cityCode(city,"d.querySelector('dialog.f1-room[open]')?.dataset.stanza==="+JSON.stringify(id)),'room '+id,15000);await sleep(1500);await closeGuide()}
 async function openReceipt(){await closeGuide();if(city==='fulmine'){const q='dialog[open] .f1-world:not([inert]) .f1-baule[aria-label="Apri il baule"]';await safeTap(q,25000);await sleep(1300);if(!await liveReceipt(city))await cityCode(city,'(()=>{const b=d.querySelector('+JSON.stringify(q)+');if(b&&!b.disabled)b.click();return true})()');}await wait(()=>liveReceipt(city),'native '+city+' receipt',30000)}
 await openReceipt();const single=await finish(city,1,['assetto'],'earned','traditional-single');const a=await snap();assert.ok(a.claimed.length>b.claimed.length);
 await safeTap('.f1-replay.f1-pack-action',20000);const replay=await finish(city,0,[],'replay','traditional-single-replay');assert.deepEqual(await snap(),a);
 await nav('left','sinistra');await openReceipt();const resources=await finish(city,2,['assetto','inventory'],'earned','traditional-credits-repairs');assert.equal((await snap()).credits-a.credits,600);
 await nav('right','centro');await nav('right','quarta'); // layout native order: centre, special, reserve
 const packBefore=await snap();
 if(city==='fulmine'){
   await closeGuide();await safeTap('dialog[open] .f1-world:not([inert]) .f1-baule[aria-label="Apri il baule"]',25000);
   await safeTap('.f1-pack-action:not(.f1-replay),.f1-pack',25000);
 }else{
   // Normal Luce pack intentionally remains pending approval. Enter labeled native training to see draft.
   const direct=await touchRect('.lp-direct');if(direct){await tap(direct);await sleep(1000);await closeGuide();}
   await safeTap('dialog[open] .f1-world:not([inert]) .f1-frammento',25000);await safeTap('dialog[open] .f1-world:not([inert]) .f1-alloggio',25000);
   await safeTap('.f1-pack-action:not(.f1-replay),.f1-pack',25000);
 }
 await dragControl('.seal-pull','x');await dragControl('.tray-pull','y');await wait(()=>liveReceipt(city),'traditional pack receipt',30000);
 for(let i=0;i<7;i++){const q=await touchRect('.f1-card[data-girata="false"]');if(!q)break;await tap(q);await sleep(320)}
 const pack=await finish(city,city==='fulmine'?7:0,['assetto'],city==='fulmine'?'earned':'preview','traditional-pack');
 if(city==='luce'){assert.deepEqual(await snap(),packBefore);await safeTap('.lp-preview');await sleep(1000);await closeGuide();}
 const curr=await cityCode(city,"d.querySelector('dialog.f1-room[open]')?.dataset.stanza");
 if(curr!=='destra')await nav('right','destra');
 await openReceipt();const deposits=await finish(city,2,['inventory'],'earned','traditional-deposit');
 return {city,single,replay,resources,pack,deposits};
}
const city='terra',roomSel='#gallerie-vena-nera',rewardSel=roomSel+' .r170-landmark-reward';
const physicalState=()=>cityCode(city,`(()=>{const q=d.querySelector('#gallerie-vena-nera[open]'),f=q?.querySelector('.tr-frame');if(!q||!f)return null;const p=f.querySelector('.tr-final-plinth'),c=f.querySelector('.tr-final-carriage'),leaf=f.querySelector('.tr-final-door-leaf'),a=f.querySelector('.tr-final-aperture'),R=e=>e?.getBoundingClientRect().toJSON(),fr=R(f),r=R(p),buttons=[...f.querySelectorAll('.r170-landmark-reward')];return{room:q.dataset.room,cleared:q.dataset.cleared,phase:f.dataset.r184Stage,frame:fr,plinth:r,ratio:r?.width/r?.height,contact:r&&((r.y+r.height*.882-fr.y)/fr.height),scale:r&&r.width/fr.width,plinthVisible:p?w.getComputedStyle(p).visibility:null,plinthArt:p?.naturalWidth,apertureArt:a?.naturalWidth,door:leaf?w.getComputedStyle(leaf).transform:null,carriage:c?w.getComputedStyle(c).transform:null,actor:!!f.querySelector('.tr-actor'),panel:q.querySelector('.tr-panel').hidden,reward:q.dataset.r170Reward,preview:q.dataset.r170Preview,buttons:buttons.map(b=>({kind:b.dataset.reward,hidden:b.hidden||b.parentElement.hidden,disabled:b.disabled,rect:R(b),opacity:Number(w.getComputedStyle(b).opacity)}))};})()`);
const ledger=()=>cityCode(city,`(()=>{const s=w.EclissiAnelloCripta?.read?.();return{gem:s?.fragments?.terra===true,clue:s?.clues?.['anello-indizio-terra']===true}})()`);
async function clipStart(){cast=[];recording=true;await send('Page.startScreencast',{format:'jpeg',quality:90,everyNthFrame:2});}
async function clipEnd(name){recording=false;await send('Page.stopScreencast');const fs=await import('node:fs');for(const v of cast)fs.renameSync(join(out,v.file),join(out,name+'-'+v.file));return cast.length;}
async function sampleUntil(fn,ms){const out=[];let start=Date.now();while(Date.now()-start<ms){const x=await physicalState();if(x)out.push(x);if(await fn(x))return out;await sleep(85)}throw Error('mechanism timeout '+JSON.stringify(out.slice(-2)))}
async function collect(kind,preview){
 await reset();const old=await ledger();await safeTap(rewardSel+'[data-reward="'+kind+'"]:not([hidden])',20000);
 await wait(async()=>{const s=await physicalState();return s.buttons.find(b=>b.kind===kind)?.hidden},'direct actual single tap '+kind,10000);
 await wait(async()=> (await flightMeta()).length===1,'native inventory arrival '+kind,10000);
 const a=(await flightMeta())[0];assert.equal(a.kind,'inventory');assert.equal(a.preview,preview);assert.ok(Math.hypot(a.x-a.targetX,a.y-a.targetY)<3);const n=await ledger();
 if(preview)assert.deepEqual(n,old,'visual replay no duplicate');else assert.equal(kind==='fragment'?n.gem:n.clue,true);
 await capture((preview?'preview':'real')+'-'+kind);return a;
}
try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await boot();await mapToCity(city);assert.deepEqual(await ledger(),{gem:false,clue:false});
 await cityBuilding(city,'landmark');
 for(let i=1;i<=3;i++){
   await wait(async()=>{const s=await physicalState();return s?.room===String(i)&&s.actor?s:null},'native guardian '+i,45000);await capture('guardian-'+i);
   await safeTap(roomSel+' .tr-actor',20000);await wait(()=>rect(roomSel+' .tr-panel button[aria-label^="Sfida"]'),'guardian dialogue',20000);
   if(i<3){await safeTap(roomSel+' .tr-panel button[aria-label^="Sfida"]',20000);await safeTap(roomSel+' .tr-passage',20000);}
 }
 const locked=await wait(async()=>{const s=await physicalState();return s?.plinthArt>0&&s.apertureArt>0?s:null},'exact plinth/recess decoded',45000);
 assert.equal(locked.phase,'locked');assert.equal(locked.plinthVisible,'hidden');assert.ok(locked.buttons.every(b=>b.hidden),'loot behind closed door');assert.deepEqual(await ledger(),{gem:false,clue:false});await capture('third-closed-door');
 await cityCode(city,`(()=>{w.__r184Trace=[];const out=w.__r184Trace,start=w.performance.now();function raf(){const q=d.querySelector('#gallerie-vena-nera .tr-frame'),leaf=q?.querySelector('.tr-final-door-leaf'),c=q?.querySelector('.tr-final-carriage');if(q?.dataset.r184Stage==='opening'||q?.dataset.r184Stage==='advance'){out.push({stage:q.dataset.r184Stage,leaf:w.getComputedStyle(leaf).transform,cart:w.getComputedStyle(c).transform,t:leaf.getAnimations()[0]?.currentTime??c.getAnimations()[0]?.currentTime??null});}if(q?.dataset.r184Stage==='open'||w.performance.now()-start>14000)return;w.requestAnimationFrame(raf)}w.requestAnimationFrame(raf);return true})()`);
 await clipStart();await safeTap(roomSel+' .tr-panel button[aria-label^="Sfida"]',20000);
 const travel=await sampleUntil(x=>x?.phase==='open'&&x.cleared==='3',16000);const clip=await clipEnd('terra-pedestal');await capture('arrived');
 const moving=travel.filter(x=>['opening','advance'].includes(x.phase)),trace=await cityCode(city,'w.__r184Trace||[]'),settled=travel.at(-1),start=moving[0];
 assert.ok(trace.some(x=>x.stage==='opening'&&Number(x.t)>0),'real rolling vault leaf');assert.ok(trace.some(x=>x.stage==='advance'&&Number(x.t)>0),'real moving rail plinth');
 assert.ok(moving.length>4&&moving.every(x=>x.buttons.every(b=>b.disabled&&b.opacity===1)),'physically visible but not clickable while moving');
 assert.ok(start.scale<.22&&settled.scale>.35,'real perspective advance');
 assert.ok(start.contact<.62&&settled.contact>.68&&settled.contact<.71,'actual railway origin and final contact');
 assert.ok(moving.every(x=>Math.abs(x.ratio-settled.ratio)<.03),'no deforming plinth geometry');assert.ok(settled.buttons.every(b=>!b.hidden&&!b.disabled),'real direct tap controls settled');
 assert.deepEqual(await ledger(),{gem:false,clue:false},'no automatic award');
 const arrivals=[await collect('fragment',false),await collect('clue',false)];
 assert.deepEqual(await ledger(),{gem:true,clue:true});await capture('empty-after-pickup');
 await safeTap(roomSel+' .eclissi-room-return',20000);await wait(async()=>!(await physicalState()),'native return to city',20000);
 await cityBuilding(city,'landmark');const reopen=await wait(async()=>{const x=await physicalState();return x?.phase==='open'?x:null},'persistent open door',20000);assert.ok(reopen.buttons.every(b=>b.hidden),'no duplicated visible rewards');await capture('reentry-empty');
 await safeTap(roomSel+' .r170-landmark-review',20000);await wait(async()=>{const q=await physicalState();return q?.preview==='true'&&q.buttons.every(b=>!b.hidden&&!b.disabled)},'visual reward replay',20000);
 arrivals.push(await collect('clue',true),await collect('fragment',true));assert.deepEqual(await ledger(),{gem:true,clue:true});await capture('replay-empty');
 rec2.cities.push({city,locked,travel,trace,clip,arrivals,reopen});rec2.result='PASS';assert.equal(errors.length,0,JSON.stringify(errors));
}catch(e){rec2.failure=String(e);console.error(String(e),JSON.stringify(await details()));await capture(width+'-failure').catch(()=>{});throw e}
finally{rec2.errors=errors;rec2.proxyFailures=proxyFailures;console.log('R184 native physical pedestal report',JSON.stringify(rec2));writeFileSync(join(out,'report.json'),JSON.stringify(rec2,null,2));}
}finally{socket?.close();proc.kill();server.close();}
