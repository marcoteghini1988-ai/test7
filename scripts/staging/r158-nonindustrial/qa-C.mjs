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
  await sleep(400);await safeTap('button.enter',30000);
 }



 const room='dialog#loggia-delle-maree[open]',arena='dialog.fa-room[open]';
 rec.loggia=[];rec.arenas=[];
 const lod=()=>cityCode('acqua',`(()=>{const q=d.querySelector('#loggia-delle-maree[open]');if(!q)return null;const a=q.querySelector('.loggia-custode'),im=a.querySelector('img'),p=q.querySelector('.loggia-ritratto'),R=e=>e.getBoundingClientRect().toJSON();return{data:{...q.dataset},actor:{rect:R(a),image:R(im),native:[im.naturalWidth,im.naturalHeight],src:im.src,ready:a.dataset.r158Native,transform:w.getComputedStyle(im).transform,animation:w.getComputedStyle(im).animationName,hidden:a.hidden},portrait:{native:[p.naturalWidth,p.naturalHeight],src:p.src,hidden:p.closest('.loggia-vignetta').hidden},name:q.querySelector('.loggia-testo h3')?.textContent};})()`);
 const astate=city=>cityCode(city,`(()=>{const r=d.querySelector('dialog.fa-room[open]'),c=r?.querySelector('.fa-orbit'),l=r?.querySelector('.r158-arena-residents'),R=e=>e?.getBoundingClientRect().toJSON();if(!r)return null;return{phase:r.dataset.fase,layer:l?{rect:R(l),hidden:l.hidden,opacity:l.style.opacity,actors:[...l.querySelectorAll('img')].map(e=>({idx:e.dataset.actorIndex,src:e.src,hidden:e.hidden,rect:R(e),native:[e.naturalWidth,e.naturalHeight],projection:e.dataset.projectedBounds,transform:w.getComputedStyle(e).transform}))}:null,canvas:{rect:R(c),width:c?.width,height:c?.height,orbit:c?.dataset.orbitPosition},speech:r.querySelector('.r133-arena-guide-speech:not([hidden])')?.querySelector('h3')?.textContent||'',hit:r.querySelector('.r133-arena-guide-touch:not([hidden])')?R(r.querySelector('.r133-arena-guide-touch:not([hidden])')):null,tier:r.dataset.r133CurrentTier};})()`);
 async function leave(sel){await safeTap(sel+' .eclissi-room-return');await wait(async()=>!(await rect(sel)),'native exit');}
 async function phase(city,p){if((await astate(city))?.phase===p)return;await safeTap(arena+' .arena-fasi-collaudo summary');await safeTap(arena+' button[data-arena-phase="'+p+'"]');await wait(async()=> (await astate(city))?.phase===p,'phase '+p,25000);}
 async function corridorSwipe(city){
  const p=await wait(()=>cityCode(city,`(()=>{const e=d.querySelector('dialog.fa-room[open] .fa-panorama'),r=e?.getBoundingClientRect(),hr=f.getBoundingClientRect();if(!r?.width)return null;for(const yf of [.23,.20,.25,.76,.78,.72,.68,.18,.40,.48])for(const xf of [.22,.18,.26,.30,.34,.15]){const x=r.x+r.width*xf,y=r.y+r.height*yf,hit=d.elementFromPoint(x,y);if(hit!==e&&!hit?.closest('.fa-panorama'))continue;if(hit?.closest('button'))continue;const a=hr.x+x*hr.width/f.offsetWidth,b=hr.y+y*hr.height/f.offsetHeight;if(document.elementFromPoint(a,b)!==f)continue;const dx=Math.min(r.width*.56,r.right-x-r.width*.05)*hr.width/f.offsetWidth;if(dx<50)continue;return{x:a,y:b,dx,hit:hit.className,xf,yf}}return null})()`),'actual safe corridor swipe surface',20000);
  console.log('R158 safe corridor swipe',city,p);assert(p.dx>50&&String(p.hit).includes('fa-panorama'));await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x,y:p.y,id:1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:p.x+p.dx*i/16,y:p.y,id:1}]});await sleep(22);}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(700);
 }
 async function actorReady(city,k){return wait(async()=>{const s=await astate(city);const a=s?.layer?.actors?.find(a=>Number(a.idx)===k);return s?.phase==='aperta'&&!s.layer?.hidden&&a&&!a.hidden&&a.native[1]>0&&!!s.tier?{s,a}:null},'native HD actor '+city+' '+k,60000)}
 async function arenaTest(city,n=3){await cityBuilding(city,'arena');await wait(()=>rect(arena),'native arena',60000);await phase(city,'aperta');for(let k=0;k<n;k++){
  const {s,a}=await actorReady(city,k);assert(Math.abs(a.rect.width/a.rect.height-a.native[0]/a.native[1])<.01,'native aspect, no distortion');assert.equal(a.transform,'none');
  if(['acqua','ombra','metallo'].includes(city)){assert(a.native[1]>=1500);assert(a.src.includes('r158-custode-'+(k+1)));}else if(city==='fulmine'){assert(a.native[1]>=1400);assert(a.src.includes('r158-fulmine-guides/custode-'+(k+1)));}else{assert(a.native[1]>=1000,'authored HD keeper');}
  const [l,t,r,b]=JSON.parse(a.projection),p=s.canvas.rect;assert(Math.abs(a.rect.x-(p.x+l/s.canvas.width*p.width))<2);assert(Math.abs(a.rect.bottom-(p.y+b/s.canvas.height*p.height))<2);
  const expected=['Facile','Media','Difficile'][k];assert.equal(s.tier,expected);
  await sleep(800);await capture(city+'-'+width+'-arena-'+k+'-guide');
  // Auto first-visit dialogue may appear in the exact frame after hit becomes
  // available. Await its actual DOM or a stable touch target, not a stale rect.
  for(let tries=0;tries<4;tries++){
   const z=await wait(async()=>{const q=await astate(city);return q?.speech||q?.hit? q:null},'guardian dialogue or real hit',25000);
   if(z.speech){assert(z.speech.includes(expected));await capture(city+'-'+width+'-arena-'+k+'-dialogue');await safeTap(arena+' .r133-arena-guide-speech button');await sleep(600);break;}
   assert(Math.abs(z.hit.x-a.rect.x)<3||a.rect.x<0);const pt=await touchRect(arena+' .r133-arena-guide-touch');if(pt){await tap(pt);await sleep(500);}
  }
  await wait(async()=>{const z=await astate(city);return z?.hit&&!z.speech?z:null},'verified guide remains touchable after dialogue',25000);
  const pt=await wait(()=>touchRect(arena+' .r133-arena-guide-touch'),'native guide reopen touch',25000);await tap(pt);await wait(async()=> (await astate(city))?.speech?.includes(expected),'native repeat dialogue');await safeTap(arena+' .r133-arena-guide-speech button');await sleep(350);
  rec.arenas.push({city,k,...s,actor:a});if(k<n-1){await corridorSwipe(city);await sleep(1000);}
 }await phase(city,'prima');let p=await astate(city);assert(p.layer===null||p.layer.hidden,'no guides in preboss');await leave(arena);}

 const lmCfg={ombra:{room:'#castello-della-soglia',actor:'.castello-custode[data-i="{k}"]',tap:'.castello-ombra[data-i="{k}"]',portrait:'.castello-ritratto',speech:'.castello-vignetta',proceed:'.castello-btn:not(.castello-alt)',after:'wins'},metallo:{room:'#terminale-metallo',actor:'.term-actor',tap:'.term-actor',portrait:'.term-portrait',speech:'.term-speech',proceed:'.term-btn:not(.term-alt)',next:'.term-forward',after:'room'},ghiaccio:{room:'#belvedere-del-prisma',actor:'.ib-actor',tap:'.ib-actor',portrait:'.ib-portrait',speech:'.ib-dialogue',proceed:'.ib-action:not(.ib-alt)',next:'.ib-passage',after:'room'},vento:{room:'#belvedere-arpe-eolie',actor:'.wl-resident[data-i="{k}"]',tap:'.wl-resident[data-i="{k}"]',portrait:'.wl-portrait',speech:'.wl-vignetta',proceed:'button.jade-key:first-child',after:'wins'}};
 const L=(city,k=0)=>{const a=lmCfg[city];const fill=(s)=>s?.replace('{k}',String(k));return{...a,room:a.room+'[open]',actor:fill(a.actor),tap:fill(a.tap)}};
 const landmarkState=(city,k=0)=>{const c=L(city,k);return cityCode(city,`(()=>{const q=d.querySelector(${JSON.stringify(c.room)});if(!q)return null;const a=q.querySelector(${JSON.stringify(c.actor)}),im=a?.querySelector('img'),p=q.querySelector('.fa-speech-portrait'),sp=q.querySelector(${JSON.stringify(c.speech)}),R=e=>e?.getBoundingClientRect().toJSON();return{data:{...q.dataset},actor:a?{rect:R(a),image:R(im),native:[im.naturalWidth,im.naturalHeight],src:im.src,transform:w.getComputedStyle(im).transform,animation:w.getComputedStyle(im).animationName,objectFit:w.getComputedStyle(im).objectFit,hidden:a.hidden,disabled:a.disabled}:null,portrait:p?{native:[p.naturalWidth,p.naturalHeight],src:p.src,hidden:sp?.hidden}:null,name:sp?.querySelector('h3')?.textContent};})()`) };
 async function otherLandmark(city){let c=L(city);await cityBuilding(city,'landmark');await wait(()=>rect(c.room),'native '+city+' landmark',45000);rec.landmark=[];
 for(let k=0;k<3;k++){
  c=L(city,k);let before=await wait(async()=>{let q=await landmarkState(city,k);if(!q?.actor?.native?.[1])return null;if(c.after==='room'&&q.data.room!==String(k+1))return null;if(city!=='ombra'&&q.actor.hidden)return null;return q},'native '+city+' keeper '+k,45000);
  const min=['ombra','metallo'].includes(city)?1500:1000;assert(before.actor.native[1]>=min);if(min===1500)assert(before.actor.src.includes('r158-custode-'+(k+1)));assert.equal(before.actor.transform,'none');assert.equal(before.actor.objectFit,'contain');
  if(city!=='ombra'){await capture(city+'-'+width+'-landmark-'+k);}
  await safeTap(c.room+' '+c.tap);let q=await wait(async()=>{const q=await landmarkState(city,k);return q?.portrait?.native[0]>0&&!q.portrait.hidden?q:null},'real '+city+' guardian dialogue '+k,25000);if(min===1500){assert(q.portrait.native[0]>=550);assert(q.portrait.src.includes('r158-ritratto-'+(k+1)));}if(city==='ombra'){assert(!q.actor.hidden);assert(q.actor.native[1]>=1500);}
  await capture(city+'-'+width+'-landmark-'+k+'-dialogue');rec.landmark.push({k,before,q});
  const b=await wait(async()=>{const p=await touchRect(c.room+' '+c.speech+' '+c.proceed);return p||null},'native continue '+city,25000);await tap(b);
  if(c.after==='wins'){await wait(async()=>{const q=await landmarkState(city,k);return Number(q?.data?.vinti)===k+1?q:null},'real original victory '+city,25000);}
  else{await wait(async()=>{const q=await landmarkState(city,k);return q?.data?.action==='cleared'?q:null},'actual original opening '+city,30000);if(k<2){await safeTap(c.room+' '+c.next);await wait(async()=>{let q=await landmarkState(city,k+1);return q?.data?.room===String(k+2)&&!q.actor?.hidden?q:null},'native next room '+city,35000);}}
 }
 if(city==='vento')await wait(async()=> (await landmarkState(city,2))?.data?.busy==='false','native last delivery animation complete',15000);await leave(c.room);
 }
 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:Number(process.env.R158_DPR||2),mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 const city=process.env.R158_CITY||'acqua';rec.city=city;rec.dpr=Number(process.env.R158_DPR||2);await boot();await mapToCity(city);if(city==='acqua'){await cityBuilding('acqua','landmark');await wait(()=>rect(room),'native Loggia');
 for(let k=1;k<=3;k++){
 const s=await wait(async()=>{const s=await lod();return s?.data.sala===String(k)&&!s.actor.hidden&&s.actor.native[1]>=1500?s:null},'native HD Loggia keeper '+k,45000);assert.equal(s.actor.transform,'none');assert.equal(s.actor.animation,'none');assert(s.actor.src.includes('r158-custode-'+k));assert(Math.abs(s.actor.image.width/s.actor.image.height-s.actor.native[0]/s.actor.native[1])<.01,'native ratio');assert(s.actor.rect.width>=44&&s.actor.rect.height>=44);await capture(width+'-loggia-'+k);
 await safeTap(room+' .loggia-custode');const q=await wait(async()=>{let q=await lod();return q?.portrait.native[0]>=640&&!q.portrait.hidden?q:null},'HD portrait '+k,25000);assert.equal(q.name,['Iria','Nerio','Selva'][k-1]);assert(q.portrait.src.includes('r158-ritratto-'+k));await capture(width+'-loggia-'+k+'-portrait');rec.loggia.push({s,q});
 await safeTap(room+' .loggia-vignetta .loggia-btn:not(.loggia-alt)');await wait(async()=> (await lod())?.data.soglia==='aperta','original passage unlock');if(k<3){await safeTap(room+' .loggia-passo:not([hidden])');await sleep(500);}
 }
 await leave(room);}else if(city!=='fulmine')await otherLandmark(city);await arenaTest(city,3);rec.result='PASS';assert.equal(errors.length,0,JSON.stringify(errors));rec.proxyFailures=proxyFailures;
 }catch(e){rec.failure=String(e);rec.debug={loggia:await lod().catch(()=>null),arena:await astate(rec.city||'acqua').catch(()=>null),landmark:lmCfg[rec.city]?await landmarkState(rec.city).catch(()=>null):null};console.error(String(e),JSON.stringify(await details()),'CHROME_STDERR',output.slice(-2200));await capture(width+'-failure').catch(()=>{});throw e}
 finally{rec.errors=errors;console.log('R158 report',JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));}
}finally{socket?.close();proc.kill();server.close();}
