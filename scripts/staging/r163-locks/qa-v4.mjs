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
  await sleep(400);await safeTap('button.enter',30000);
 }




 const city=process.env.TEST_CITY||'ombra';
 const cfg={
  fulmine:['.fd-room','.fd-hatch','.fd-exit','eclissi.collaudo.fulmine.decisioni.amici.v1',3,true,'recupero','.fd-reset'],
  luce:['.lsc-room','.lsc-hatch','.lsc-exit','eclissi.collaudo.luce.decisioni.amici.v1',3,true,'salvage','.lsc-reset'],
  acqua:['.rai-pontile-lock','.rai-pontile-lock','button.eclissi-room-return','eclissi.collaudo.acqua.rimessa.v1',3,false,'salvage','.rai-reset'],
  ombra:['.ombra-custode','.oc-lock','.oc-header button.eclissi-room-return','eclissi.collaudo.ombra.custode.v1',5,false,'salvage'],
  metallo:['.mc-lock','.mc-lock','.mc-header button.eclissi-room-return','eclissi.collaudo.metallo.cantiere.v1',5,false,'salvage'],
  ghiaccio:['.iturb-lock','.iturb-lock','.iturb-header button.eclissi-room-return','eclissi.collaudo.ghiaccio.custode.v1',5,false,'salvage'],
  vento:['.wr-lock','.wr-lock','.wr-header button.eclissi-room-return','eclissi.collaudo.vento.rimessa.v1',5,false,'salvage'],
  fuoco:['.fc-lock','.fc-lock','.fc-header button.eclissi-room-return','eclissi.collaudo.fuoco.cantiere.v1',5,false,'salvage'],
  gravita:['.gvcs-lock','.gvcs-lock','.gvcs-header button.eclissi-room-return','eclissi.collaudo.gravita.cantiere.v1',5,false,'salvage'],
  terra:['.terra-room','.tr-salvagegate','.tr-header button.eclissi-room-return','eclissi.collaudo.terra.pozzo.v1',5,false,'salvage'],
 }[city];assert(cfg,city);const [room,lock,exit,key,count,session,building,reset]=cfg;
 const code=(expr)=>cityCode(city,expr),storeState=()=>code('JSON.parse(w.'+(session?'sessionStorage':'localStorage')+'.getItem('+JSON.stringify(key)+')||"{}")');
 const tapText=async(re,ms=20000)=>tap(await wait(()=>byText(re),re,ms));
 const panelState=()=>code(`(()=>{const e=d.querySelector('.r163-lock-view');if(!e)return null;const p=e.closest('.r163-lock-panel');if(!p||p.hidden)return null;const c=w.getComputedStyle(p),s=e.querySelector('.r163-shackle'),b=e.querySelector('.r163-lock-body');return {clues:e.querySelector('.r163-lock-clues').textContent,wheels:[...e.querySelectorAll('.r163-wheel')].map(q=>q.getAttribute('aria-valuetext')),buttons:[...e.querySelectorAll('button')].map(q=>q.textContent),bg:c.backgroundColor,border:c.borderTopWidth,shadow:c.boxShadow,phase:e.dataset.phase,status:e.querySelector('.r163-lock-status').textContent,shackle:w.getComputedStyle(s).transform,body:w.getComputedStyle(b).transform,assetReady:s.complete&&s.naturalWidth>0&&b.complete&&b.naturalWidth>0,sceneVisible:[...d.querySelectorAll('.r163-inspecting-lock .r163-scene-lock')].some(x=>w.getComputedStyle(x).visibility!=='hidden'),legacyVisible:[...d.querySelectorAll('.r163-inspecting-lock > :is(.fd-footer,.lsc-footer,.fd-status,.lsc-status,.tr-status)')].some(x=>w.getComputedStyle(x).visibility!=='hidden'),lockRect:e.querySelector('.r163-assembly').getBoundingClientRect().toJSON()};})()`);
 async function openLock(){await safeTap(lock,45000);return await wait(async()=>{let x=await panelState();return x?.assetReady?x:null},'native common lock artwork',30000);}
 const closeLock=()=>safeTap('.r163-dismiss');
 async function dragTo(i,target){
  const sel='.r163-wheel[data-index="'+i+'"]';const p=await wait(()=>touchRect(sel),sel,12000),cur=(await panelState()).wheels[i];let delta=(target.charCodeAt(0)-cur.charCodeAt(0)+26)%26;if(delta>13)delta-=26;
  if(!delta)return;const step=Math.max(15,p.h*.45);const dy=-Math.sign(delta)*(Math.abs(delta)*step+1.9);const x=p.x,y=p.y;
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  for(let j=1;j<=Math.max(6,Math.abs(delta)*3);j++){const n=Math.max(6,Math.abs(delta)*3);await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+dy*j/n,id:1}]});await sleep(16)}
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const after=await wait(async()=>{const q=await panelState();return q?.wheels[i]===target?q:null},'actual touch dial '+i+' '+target,3000);assert.equal(after.wheels[i],target);
 }
 async function beginHeldDrag(i,target){
  const sel='.r163-wheel[data-index="'+i+'"]',p=await wait(()=>touchRect(sel),sel,12000),cur=(await panelState()).wheels[i];let delta=(target.charCodeAt(0)-cur.charCodeAt(0)+26)%26;if(delta>13)delta-=26;assert.notEqual(delta,0);
  const step=Math.max(15,p.h*.45),dy=-Math.sign(delta)*(Math.abs(delta)*step+1.9),x=p.x,y=p.y;
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  const n=Math.max(6,Math.abs(delta)*3);for(let j=1;j<=n;j++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+dy*j/n,id:1}]});await sleep(16)}
  await wait(async()=> (await panelState())?.wheels[i]===target,'held gesture reaches correct letter',3000);
  return {x,y,dy,step,delta,cur};
 }
 async function help(){await tapText('^Chiedi aiuto.*Simula un amico$|^Simula l.aiuto di un amico$|^Simula un amico$');await tapText('^Metti una moneta$|^Simula un amico.*metti una moneta$');await tapText('^Torna nella stanza$|^Torna alla sala$|^Torna al pontile$|^Fatto$',35000);await sleep(450);}
 function checkUI(s){assert.equal(s.bg,'rgba(0, 0, 0, 0)');assert.equal(s.border,'0px');assert.equal(s.shadow,'none');assert.deepEqual(s.buttons,['Torna alla stanza']);assert.equal(s.sceneVisible,false);assert.equal(s.legacyVisible,false);assert.equal(s.wheels.length,3);assert(s.lockRect.width>100&&s.lockRect.bottom<height);}
 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:2,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await boot();await mapToCity(city);await cityBuilding(city,building);await wait(()=>touchRect(lock),'native city lock scene',60000);if(city==='terra'){const decoded=await code(`(()=>{const b=d.querySelector('.tr-frame .tr-bg');return !!b&&b.complete&&b.naturalWidth>0&&b.src.includes('r163-salvageTop')})()`);assert.equal(decoded,true,'new room background already decoded on first native frame');rec.firstFrameDecoded=decoded;}await capture('00-native-room');
 let initial=await openLock();checkUI(initial);rec.initial=initial;assert.equal((initial.clues.match(/•/g)||[]).length,3);await capture('01-no-clues');
 await dragTo(0,'C');let denied=await panelState();assert.match(denied.status,/Trova le tre lettere/);assert.equal(denied.phase,'closed');await closeLock();await sleep(250);
 await help();assert.equal((await storeState()).count,1);const partial=await openLock();checkUI(partial);rec.partial=partial;assert.equal((partial.clues.match(/•/g)||[]).length,2);await capture('02-one-clue');await closeLock();
 for(let n=2;n<=count;n++){await help();assert.equal((await storeState()).count,n);}
 const full=await openLock();checkUI(full);assert.equal((full.clues.match(/•/g)||[]).length,0);rec.full=full;await capture('03-three-clues');
 const answer=[...full.clues.matchAll(/\d · ([A-Z])/g)].map(x=>x[1]);assert.equal(answer.length,3);rec.code=answer.join('');
 let wrong=answer[0]==='B'?'C':'B';await dragTo(0,wrong);let bad=await panelState();assert.match(bad.status,/Combinazione non corretta/);assert.equal(bad.phase,'closed');rec.wrong=bad;await capture('04-wrong');
 // Two dials first, the intentionally wrong first dial last. This ensures it
 // can only auto-open following a real touch on the final correct character.
 await dragTo(1,answer[1]);await dragTo(2,answer[2]);
 // Crossing the right combination while a finger is held never opens.
 let held=await beginHeldDrag(0,answer[0]);await sleep(560);let h=await panelState();assert.equal(h.phase,'closed');assert.equal(h.wheels.join(''),rec.code);let ss=await storeState();assert(!ss.unlocked&&!ss.open);rec.intermediate={phase:h.phase,wheels:h.wheels};await capture('04a-correct-held-no-open');
 const sign=Math.sign(held.delta);await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:held.x,y:held.y+held.dy-sign*held.step,id:1}]});await sleep(100);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(250);h=await panelState();assert.equal(h.phase,'closed');assert.notEqual(h.wheels.join(''),rec.code);rec.passedBeyond={phase:h.phase,wheels:h.wheels};
 // Cancel on the correct value restores the pregesture dial without unlocking.
 held=await beginHeldDrag(0,answer[0]);await sleep(300);assert.equal((await panelState()).phase,'closed');await send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await sleep(350);h=await panelState();assert.equal(h.phase,'closed');assert.equal(h.wheels[0],held.cur);ss=await storeState();assert(!ss.unlocked&&!ss.open);rec.cancelled={phase:h.phase,wheels:h.wheels};await capture('04b-cancelled-no-open');
 recording=true;await send('Page.startScreencast',{format:'jpeg',quality:65,maxWidth:width,maxHeight:height,everyNthFrame:2});
 await dragTo(0,answer[0]);const opening=await wait(async()=>{const s=await panelState();return s&&s.phase!=='closed'?s:null},'automatic unlocking animation',4000);rec.opening=opening;await capture('05-auto-opening');
 await wait(async()=>{let s=await storeState();return s.unlocked===true||s.open===true},'native saved unlocked state without confirm',9000);await sleep(1400);recording=false;await send('Page.stopScreencast');rec.cast=cast;rec.unlocked=await storeState();assert.equal(rec.unlocked.count,count);await capture('06-native-unlocked');
 // Re-enter via visible building return; native saved unlock persists.
 await safeTap(exit,30000);await sleep(900);await safeTap('button.enter',30000);await sleep(900);
 const reopened=await storeState();assert(reopened.unlocked===true||reopened.open===true);rec.reopened=reopened;await capture('07-reopened');
 if(reset){await safeTap(reset,15000);if(city==='acqua')await tapText('^Ripristina$');await sleep(500);assert.equal((await storeState()).count,0);const rs=await openLock();assert.equal((rs.clues.match(/•/g)||[]).length,3);await closeLock();rec.reset='native reset';}
 else{await safeTap(exit,30000);await code(`(()=>{w.localStorage.removeItem(${JSON.stringify(key)});return true})()`);await safeTap('button.enter',30000);const rs=await openLock();assert.equal((rs.clues.match(/•/g)||[]).length,3);await closeLock();rec.reset='isolated QA reset only';}
 rec.result='PASS';assert.equal(errors.length,0,JSON.stringify(errors));rec.proxyFailures=proxyFailures;
 }catch(e){rec.failure=String(e);console.error(String(e),JSON.stringify(await details()),'CHROME_STDERR',output.slice(-2200));await capture(width+'-failure').catch(()=>{});throw e}
 finally{rec.errors=errors;console.log('R163 lock report',JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));}
}finally{socket?.close();proc.kill();server.close();}
