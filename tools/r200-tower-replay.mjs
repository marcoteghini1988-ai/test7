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
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[],loaderErrors=[],cast=[],recording=false;const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const t=setTimeout(()=>{if(inf.delete(id))reject(Error('CDP_TIMEOUT '+method));},90000);inf.set(id,{resolve:x=>{clearTimeout(t);resolve(x)},reject:e=>{clearTimeout(t);reject(e)}});socket.send(JSON.stringify({id,method,params}));});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Page.screencastFrame'){
 if(recording){const file='cast-'+String(cast.length).padStart(5,'0')+'.jpg';writeFileSync(join(out,file),Buffer.from(m.params.data,'base64'));cast.push({file,t:m.params.metadata.timestamp||Date.now()/1000})}
 void send('Page.screencastFrameAck',{sessionId:m.params.sessionId});
 }else if(m.method==='Inspector.targetCrashed'||m.method==='Target.targetCrashed'){console.error('CHROME_TARGET_CRASH',JSON.stringify(m.params),output.slice(-2200));errors.push('Chrome target crashed')}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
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
  const selected=()=>cityCode(city,city==='fulmine'?"d.querySelector('#app')?.dataset.selezione==='"+id+"'":"d.querySelector('button[data-edificio=\""+id+"\"]')?.getAttribute('aria-pressed')==='true'");
  if(await selected()){console.log('Native building already selected',city,id);}
  else if(city==='fulmine'){
   const point=await wait(()=>cityCode(city,'(()=>{const e=d.querySelector('+JSON.stringify(sel)+');if(!e?.complete||!e.naturalWidth)return null;const fr=f.getBoundingClientRect(),r=e.getBoundingClientRect(),c=d.createElement("canvas");c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext("2d");g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(w.innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(w.innerHeight-2,r.bottom);y+=4){if(d.elementFromPoint(x,y)?.closest("button"))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const px=fr.x+x*fr.width/f.offsetWidth,py=fr.y+y*fr.height/f.offsetHeight;if(document.elementFromPoint(px,py)!==f)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x:px,y:py,dist};}return best})()'),'opaque native '+id,120000);await tap(point);await sleep(750);if(!await selected()){console.log('Native opaque selection did not activate exact tower; exact native accessibility control');const ok=await cityCode(city,"(()=>{const b=[...d.querySelectorAll('#scelte-accessibili button.accesso')].find(e=>e.textContent.includes('Torre'));if(!b)return false;b.click();return true})()");assert.ok(ok);await sleep(450);}
  }else {await safeTap(sel,120000);await sleep(650);if(!await selected()){const ok=await cityCode(city,'(()=>{const b=d.querySelector('+JSON.stringify(sel)+');if(!b)return false;b.click();return true})()');assert.ok(ok,'exact native building selection fallback');await sleep(800);}}
  await wait(selected,'exact selected building '+city+':'+id,10000);await sleep(400);
  if(city==='fulmine'&&!await cityCode(city,"w.VolteraEconomia.snapshot().restored.includes("+JSON.stringify(id)+")")){
   assert.equal(await touchRect('button.enter'),null,'ruin has no Enter');
   const named=async(rx)=>{await cityCode(city,'(()=>{const re=new RegExp('+JSON.stringify(rx)+',"i");function scan(root){for(const e of root.querySelectorAll("button")){e.removeAttribute("data-r197-query");if(re.test((e.innerText||"")+" "+(e.getAttribute("aria-label")||""))&&!e.disabled)e.setAttribute("data-r197-query","1");}for(const h of root.querySelectorAll("*"))if(h.shadowRoot)scan(h.shadowRoot);}scan(d);return true})()');return touchRect('[data-r197-query="1"]');};
   const click=async(rx)=>tap(await wait(()=>named(rx),rx,25000));
   await click('Restaura|Restore');await sleep(550);
   const prism=await named('Usa .*Prism|Use .*Prism');if(prism)await tap(prism);
   await click('Conferma|Confirm');
   await wait(()=>cityCode(city,"!!w.VolteraEconomia.snapshot().pending["+JSON.stringify(id)+"]||w.VolteraEconomia.snapshot().restored.includes("+JSON.stringify(id)+")"),'actual restoration job',25000);
   if(!await cityCode(city,"w.VolteraEconomia.snapshot().restored.includes("+JSON.stringify(id)+")")){assert.equal(await touchRect('button.enter'),null,'pending restore no Enter');await click('Completa prima|Complete earlier|Finish now|Complete now');await click('Conferma|Confirm');}
   await wait(()=>cityCode(city,"w.VolteraEconomia.snapshot().restored.includes("+JSON.stringify(id)+")"),'actual completed restore',25000);await capture('04-actual-restoration');
  }
  await safeTap('button.enter',30000);
 }






 async function bootWithRetry(){
 for(let n=0;n<3;n++)try{await boot();await closeMapIfOpen();return;}catch(e){if(n===2)throw e;console.log('Native parent boot retry',n+1,String(e));loaderErrors.push(...errors);errors.length=0;await sleep(600);}
 }
 const city='fulmine',code=expr=>cityCode(city,expr),dialog='dialog.tf-room[open]';
 const guardKey='eclissi.collaudo.fulmine.torre-custodi-v1';const motionKey='eclissi.collaudo.fulmine.torre-reader-motion-r200';
 const ledger=()=>code("(()=>{const l=w.EclissiAnelloCripta.read();return [!!l.fragments.fulmine,!!l.clues['anello-indizio-fulmine']]})()");
 const floorSel=i=>'.tf-floor[data-piano="'+i+'"]';
 const actorSel=i=>floorSel(i)+' .tf-presenza';
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await bootWithRetry();
 // Disposable profile fixture allows restored campaign map entry, not actual guard victory or chest reward.
 await ev(`(()=>{const k='eclissi_ship_collection',v=JSON.parse(localStorage.getItem(k)||'{}');v.approvedGuardianClaims=['TEN-BOSS-IONIC'];localStorage.setItem(k,JSON.stringify(v));return true;})()`);
 await bootWithRetry();
 // The old R198/R199 save is preserved verbatim; only reader visual playback can reset.
 await ev(`localStorage.setItem(${JSON.stringify(guardKey)},JSON.stringify([0,1,2]));localStorage.removeItem(${JSON.stringify(motionKey)});true`);
 if(width===393)await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await mapToCity(city);await cityBuilding(city,'torre');
 await wait(()=>code(`!!d.querySelector(${JSON.stringify(dialog)})?.open`),'native Tower interior',60000);
 const baseline=await code("JSON.stringify(w.VolteraEconomia.snapshot().wins)");
 const campaignBefore=await ev(`(()=>{const v=JSON.parse(localStorage.getItem('eclissi_ship_collection')||'{}');return JSON.stringify([v.approvedGuardianClaims,v.approvedEncounterBestStars])})()`);
 assert.deepEqual(await ledger(),[false,false]);assert.deepEqual(await code(`JSON.parse(w.localStorage.getItem(${JSON.stringify(guardKey)}))`),[0,1,2]);assert.equal(await code(`w.localStorage.getItem(${JSON.stringify(motionKey)})`),null);
 await ev(`(()=>{window.__r198Arrivals=[];addEventListener('eclissi:r80-reward-arrival',e=>__r198Arrivals.push(e.detail));return true;})()`);
 const routes=[];
 for(let i=0;i<1;i++){
   await wait(()=>code(`d.querySelector('.tf-room')?.dataset.piano==='${i}'`),'floor '+i,30000);
   const p=floorSel(i),a=actorSel(i);
   await wait(()=>code(`d.querySelector(${JSON.stringify(a)})?.dataset.r80Mode==='guard'`),'original detailed full-body guard '+i,30000);
   assert.equal(await code(`d.querySelector(${JSON.stringify(p)}).dataset.trialCustode`),'guard');
   assert.equal(await code(`d.querySelector(${JSON.stringify(a)}).dataset.r189Quality`),'painted-2d-cels');
   if(i===0){assert.equal(Number(await code(`d.querySelector(${JSON.stringify(a)}).dataset.r80FootX`)),69.5,'reader directly in front of lower stair');assert.equal(Number(await code(`d.querySelector(${JSON.stringify(a)}).dataset.r80FootY`)),85,'front floor plane');}
   await capture('floor-'+i+'-before');
   // The actual painted upper staircase must NOT permit passage before the visual win.
   await safeTap(p+' .tf-stair-up',30000);
   await wait(()=>code("!d.querySelector('.tf-vignetta').hidden&&d.querySelector('.tf-vignetta').dataset.phase==='before'"),'guard dialogue triggered by blocked staircase',20000);
   assert.equal(await code("d.querySelector('.tf-room').dataset.piano"),String(i));
   assert.equal(await code("d.querySelector('.tf-vignetta .tf-avanti').textContent"),'Sfida');
   await capture('floor-'+i+'-blocked');
   await safeTap('.tf-vignetta .tf-avanti',30000);
   await wait(()=>code(`d.querySelector(${JSON.stringify(p)}).dataset.trialCustode==='walk'`),'simulated local win begins accepted route',30000);
   // Read only independently painted full-body cels; every root contact stays
   // on one ground row and constant body scale. No CSS morph or body-part splice.
   const sampled=code(`new Promise(resolve=>{const actor=d.querySelector(${JSON.stringify(a)}),panel=d.querySelector(${JSON.stringify(p)}),out={};let start=w.performance.now();function loop(){if(actor.dataset.r80Mode==='route'){const k=actor.dataset.frame;if(!out[k]){const r=actor.getBoundingClientRect();out[k]={footX:Number(actor.dataset.r80FootX),footY:Number(actor.dataset.r80FootY),scale:Number(actor.dataset.r80Scale),height:r.height,quality:actor.dataset.r189Quality,mocap:actor.dataset.r199Mocap,root:Number(actor.dataset.r199RootPixels),png:actor.querySelector('canvas.tf-r80-frame').toDataURL('image/png').split(',')[1]};}}if(panel.dataset.trialCustode==='done'||w.performance.now()-start>6500){resolve(out);return}w.requestAnimationFrame(loop)}loop()})`);
   await sleep(220);await capture('floor-'+i+'-walking');
   const frames=await sampled,values=Object.values(frames);assert.ok(values.length>=4,'multiple independent route cels '+i);
   assert.ok(values.every(x=>x.quality==='painted-2d-cels'));
   if(i===0){assert.ok(values.length>=12,'capture-guided route samples');assert.ok(values.every(x=>x.mocap==='mixamo-turn-start-stop'));assert.ok(Math.max(...values.map(x=>x.root))>195,'real motion displacement');assert.ok(Math.min(...values.map(x=>x.footX))<51,'stairs cleared');assert.ok(new Set(values.map(x=>x.png)).size>=12,'independent full-body illustrations');}
   assert.ok(Math.max(...values.map(x=>x.footY))-Math.min(...values.map(x=>x.footY))<.01,'fixed ground row '+i);
   assert.ok(Math.max(...values.map(x=>x.height))-Math.min(...values.map(x=>x.height))<.5,'constant body height '+i);
   assert.ok(Math.max(...values.map(x=>x.scale))-Math.min(...values.map(x=>x.scale))<.01,'constant scale '+i);
   for(const [k,v] of Object.entries(frames))writeFileSync(join(out,'floor-'+i+'-cel-'+k+'.png'),Buffer.from(v.png,'base64'));
   routes.push({floor:i,frames:values.length,x:values.map(v=>v.footX),ground:values[0].footY,height:values[0].height});
   await wait(()=>code(`d.querySelector(${JSON.stringify(p)}).dataset.trialCustode==='done'&&d.querySelector(${JSON.stringify(a)}).dataset.r80Mode==='activity'`),'verified post-victory activity',30000);
   await wait(()=>code("!d.querySelector('.tf-vignetta').hidden&&d.querySelector('.tf-vignetta').dataset.phase==='after'"),'after dialogue',20000);
   await capture('floor-'+i+'-after-dialogue');await safeTap('.tf-vignetta .tf-avanti',30000);await sleep(450);await capture('floor-'+i+'-after');
   assert.deepEqual(await code(`JSON.parse(w.localStorage.getItem(${JSON.stringify(guardKey)}))`),[0,1,2]);assert.equal(await code(`w.localStorage.getItem(${JSON.stringify(motionKey)})`),'1','marker written only after route');
   await safeTap(p+' .tf-stair-up',30000);
 }
 console.log('Routes: ',JSON.stringify(routes));
 if(width===393)await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 for(let i=1;i<3;i++){await wait(()=>code(`d.querySelector('.tf-room')?.dataset.piano==='${i}'`),'old victory floor '+i,30000);assert.equal(await code(`d.querySelector(${JSON.stringify(floorSel(i))}).dataset.trialCustode`),'done','old victories preserved');await safeTap(floorSel(i)+' .tf-stair-up',30000);}
 await wait(()=>code("d.querySelector('.tf-room')?.dataset.piano==='3'"),'roof',30000);
 await wait(()=>code("d.querySelector('.tf-floor[data-piano=\"3\"] .tf-presenza')?.dataset.r198Roof==='rear-three-quarter-window-observer'"),'new full-body rear-facing rooftop observer',30000);
 assert.ok((await code("d.querySelector('.tf-floor[data-piano=\"3\"] .tf-presidio-posa').src")).includes('r198-roof-activity-poster.webp'));
 const roof=actorSel(3);assert.equal(await code(`d.querySelector(${JSON.stringify(roof)}).dataset.r80Action`),'Osserva il panorama dalla finestra');
 await capture('roof-window-initial');
 const roofFrames=await code(`new Promise(resolve=>{const a=d.querySelector(${JSON.stringify(roof)}),canvas=a.querySelector('canvas.tf-r80-frame'),out={};let finished=false;function stop(){if(!finished){finished=true;resolve(out)}}w.setTimeout(stop,40000);function loop(){if(finished)return;if(a.dataset.r80Mode==='activity'){const k=a.dataset.frame;if(!out[k])out[k]={png:canvas.toDataURL('image/png').split(',')[1],height:a.getBoundingClientRect().height,ground:Number(a.dataset.r80FootY)};}const actual=new Set(Object.values(out).map(v=>v.png)).size;if(actual>=4){stop();return}w.requestAnimationFrame(loop)}loop()})`);
 const poses=Object.values(roofFrames),distinctRoof=new Set(poses.map(v=>v.png));console.log('Roof distinct painted poses',distinctRoof.size,'frame indexes',Object.keys(roofFrames));
 assert.ok(distinctRoof.size>=3,'roof actual canvas activity must advance, not a static placeholder');
 assert.ok(Math.max(...poses.map(v=>v.height))-Math.min(...poses.map(v=>v.height))<.5,'roof observer body height unchanged');
 assert.ok(poses.every(v=>v.ground===49.5),'roof feet planted');
 for(const [k,v] of Object.entries(roofFrames))writeFileSync(join(out,'roof-observer-cel-'+k+'.png'),Buffer.from(v.png,'base64'));
 await capture('roof-window-gaze-alternate');
 const old=await ev('window.__r198Arrivals.length');
 await safeTap('.tf-baule-vetta',30000);
 await wait(()=>code("d.querySelector('.tf-r73-chest-canvas')?.dataset.progress==='1.000'"),'original rigid chest opens',20000);
 await capture('roof-rewards');
 for(const k of ['fragment','clue']){
   await safeTap('.tf-r74-reward[data-kind="'+k+'"]',30000);
   await wait(()=>ev("!!document.querySelector('.r80-reward-flight[data-reward-kind=inventory]')"),'physical shared flight '+k,12000);
   await capture('roof-flight-'+k);await sleep(850);
 }
 await wait(()=>ev(`window.__r198Arrivals.length===${old+2}`),'two real inventory arrivals');
 assert.deepEqual(await ledger(),[true,true]);
 assert.equal(await code("JSON.stringify(w.VolteraEconomia.snapshot().wins)"),baseline,'no campaign encounter writes by the visual trial');
 const campaignAfter=await ev(`(()=>{const v=JSON.parse(localStorage.getItem('eclissi_ship_collection')||'{}');return JSON.stringify([v.approvedGuardianClaims,v.approvedEncounterBestStars])})()`);
 assert.equal(campaignAfter,campaignBefore,'no boss claims or star rewards from simulated tower custodians');
 await sleep(1500);await safeTap('.tf-exit',30000);await wait(()=>code(`!d.querySelector(${JSON.stringify(dialog)})?.open`),'leave tower');
 await cityBuilding(city,'torre');await wait(()=>code(`!!d.querySelector(${JSON.stringify(dialog)})?.open`),'reenter tower');
 // Gold save: old wins and collected chest remain while replay is explicitly requested.
 assert.equal(await code(`d.querySelector(${JSON.stringify(floorSel(0))}).dataset.trialCustode`),'done','no automatic replay after one complete motion');
 await safeTap(actorSel(0),30000);await wait(()=>code("!d.querySelector('.tf-vignetta').hidden&&!d.querySelector('.tf-riprova-reader').hidden"),'contextual replay button',20000);await capture('reader-replay-option');
 await safeTap('.tf-riprova-reader',30000);await wait(()=>code("d.querySelector('.tf-floor[data-piano=\"0\"]').dataset.trialCustode==='guard'"),'reader visual reset',20000);assert.deepEqual(await ledger(),[true,true]);assert.deepEqual(await code(`JSON.parse(w.localStorage.getItem(${JSON.stringify(guardKey)}))`),[0,1,2]);
 await capture('reader-replay-reset');await safeTap('.tf-vignetta .tf-avanti',30000);await wait(()=>code("d.querySelector('.tf-floor[data-piano=\"0\"]').dataset.trialCustode==='walk'"),'second actual motion',30000);
 const replayCels=await code(`new Promise(resolve=>{const a=d.querySelector(${JSON.stringify(actorSel(0))}),p=d.querySelector(${JSON.stringify(floorSel(0))}),s=new Set();let began=w.performance.now();function loop(){if(a.dataset.r80Mode==='route')s.add(a.dataset.frame);if(p.dataset.trialCustode==='done'||w.performance.now()-began>7000)return resolve([...s]);w.requestAnimationFrame(loop)}loop()})`);assert.ok(replayCels.length>=12,'second replay displays real route');console.log('Replay cels',replayCels.length);await wait(()=>code("d.querySelector('.tf-floor[data-piano=\"0\"]').dataset.trialCustode==='done'"),'second replay complete',30000);await safeTap('.tf-vignetta .tf-avanti',30000);assert.deepEqual(await ledger(),[true,true]);
 for(let i=0;i<3;i++){
   assert.equal(await code(`d.querySelector(${JSON.stringify(floorSel(i))}).dataset.trialCustode`),'done','already defeated guard remains aside');
   await safeTap(floorSel(i)+' .tf-stair-up',30000);
 }
 await wait(()=>code("d.querySelector('.tf-r73-chest-canvas')?.dataset.progress==='1.000'&&!d.querySelector('.tf-r73-chest-canvas').hidden"),'reopened permanent empty chest',20000);
 assert.equal(await code("w.getComputedStyle(d.querySelector('.tf-baule-vetta')).opacity"),'1');
 assert.equal(await code("d.querySelectorAll('.tf-r74-reward').length"),0);
 assert.deepEqual(await ledger(),[true,true]);assert.equal(await ev('window.__r198Arrivals.length'),old+2);
 await capture('roof-reenter-empty');assert.equal(errors.length,0,JSON.stringify(errors));
 console.log('R200 TOWER PASS: migrated previous guard wins, first visual replay, reduced-motion explicit route, contextual second replay, chest and other victories preserved',width,height);
}finally{socket?.close();proc.kill();server.close()}
