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
  await sleep(900);
  let entered=false;
  for(let attempt=0;attempt<5;attempt++){
   if(await ev(`!!document.querySelector('iframe[data-territorio="${city}"]')`)){entered=true;break;}
   const point=await touchRect(sel);if(point){console.log('Native Acqua map touch',attempt,point);await tap(point);}
   await sleep(2000);
   if(await ev(`!!document.querySelector('iframe[data-territorio="${city}"]')`)){entered=true;break;}
  }
  assert.ok(entered,'native map point produced real city iframe');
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



 const room='dialog.rimessa-acqua[open]',key='eclissi.collaudo.acqua.rimessa.v1',fragmentKey='eclissi.collaudo.acqua.frammento-speciale.v1',walletKey='eclissi_fleet_collection_v2',prismReceipt='stage-acqua-rimessa:prismi10:v1',packReceipt='stage-acqua-rimessa:pack-2-2-1:v1';rec.steps=[];rec.flights=[];
 const wallet=()=>ev(`JSON.parse(localStorage.getItem(${JSON.stringify(walletKey)})||'null')`);
 const state=()=>cityCode('acqua',`(()=>{const r=d.querySelector('dialog.rimessa-acqua[open]');if(!r)return null;const p=JSON.parse(w.localStorage.getItem(${JSON.stringify(key)})||'null'),R=e=>e?e.getBoundingClientRect().toJSON():null;function chest(e){const c=e.querySelector('canvas.rai-rigid-chest-r155');let vis=null;if(c&&!c.hidden){const g=c.getContext('2d'),a=g.getImageData(0,0,c.width,c.height).data;let l=c.width,top=c.height,right=0,bottom=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]>35){l=Math.min(l,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1)}const rect=c.getBoundingClientRect(),s=Math.min(rect.width/c.width,rect.height/c.height),ox=rect.x+(rect.width-c.width*s)/2,oy=rect.bottom-c.height*s;vis={left:ox+l*s,top:oy+top*s,right:ox+right*s,bottom:oy+bottom*s}}return{id:e.dataset.chest,open:e.dataset.aperto,frame:c?.dataset.frame??null,progress:c?.dataset.progress??null,rect:R(e),vis}}const gem=r.querySelector('.rai-frammento'),pack=r.querySelector('.rai-island-pack'),q=r.querySelector('.rai-reward-host');return{dataset:{...r.dataset},state:p,fragment:w.localStorage.getItem(${JSON.stringify(fragmentKey)}),chests:[...r.querySelectorAll('.rai-chest,.rai-island-chest')].map(chest),gem:{hidden:gem.hidden,rect:R(gem)},pack:{hidden:pack.hidden,rect:R(pack)},panel:r.querySelector('.rai-panel:not([hidden])')?.dataset.panel??null,reward:q?{presentation:q.dataset.presentation,delivery:q.querySelector('[data-r80-delivery]')?.dataset.r80Delivery,cards:[...q.querySelectorAll('.f1-card')].map(e=>({id:e.dataset.r155CardId,rarity:e.dataset.rarity,up:e.dataset.girata,face:e.querySelector('.rai-native-face')?.childElementCount||0,can:f.rimessaWallet?.canFace(e.dataset.r155CardId),rect:R(e)}))}:null,view:[w.innerWidth,w.innerHeight],back:r.querySelector('.rai-header .eclissi-room-return')?.hidden,bridge:!!f.rimessaWallet}})()`);
 async function loc(place,ms=20000){return wait(async()=>{let s=await state();return s?.dataset?.luogo===place?s:null},'native Rimessa '+place,ms)}
 async function mount(){await cityBuilding('acqua','salvage');await wait(()=>rect(room),'Rimessa native',45000);await wait(async()=>{let s=await state();return s?.bridge&&s.chests.every(c=>c.frame!==null)?s:null},'decoded rigid chests and real parent bridge',50000);await sleep(250)}
 async function leave(){await safeTap(room+' .rai-header .eclissi-room-return');await wait(async()=>!(await state()),'actual native exit',20000)}
 async function listen(){await ev(`(()=>{const w=document.querySelector('iframe[data-territorio=acqua]')?.contentWindow;if(!w)return false;window.__r155arr=[];window.__r155sfx=[];for(const z of [window,w]){z.addEventListener('eclissi:r80-reward-arrival',e=>window.__r155arr.push(e.detail));z.addEventListener('eclissi:r80-reward-sfx',e=>window.__r155sfx.push(e.detail));}return true})()`)}
 const countArrival=()=>ev('window.__r155arr.length');
 const flight=()=>ev(`(()=>{const d=${docExpr('acqua')};return [...document.querySelectorAll('.r80-reward-flight'),...d.querySelectorAll('.r80-reward-flight')].map(e=>({...e.dataset}))})()`);
 async function arrival(kind,before,expected,shot){const actual=await wait(async()=>{const f=await flight();return f.filter(x=>x.rewardKind===kind).length>=expected?f:null},'native '+kind+' flight',3000);assert.equal(actual.filter(x=>x.rewardKind===kind).length,expected);await capture(shot);const landed=await wait(()=>ev(`window.__r155arr.slice(${before}).filter(e=>e.kind===${JSON.stringify(kind)}).length>=${expected}?window.__r155arr.slice(${before}):null`),'native '+kind+' arrival',6000);rec.flights.push({kind,actual,landed});}
 async function btnText(rx){const p=await wait(()=>byText(rx),'button '+rx,20000);await tap(p)}
 const chest=(s,id)=>s.chests.find(c=>c.id===String(id));
 function physical(s,c){assert(c.rect.width>=44-1&&c.rect.height>=44-1,'touchable chest');assert(c.vis&&c.vis.left>=-2&&c.vis.right<=s.view[0]+2&&c.vis.top>=-2&&c.vis.bottom<=s.view[1]+2,'visible chest not clipped '+JSON.stringify(c));}
 async function motion(id,before,shot){const mid=await wait(async()=>{let s=await state(),c=chest(s,id);return c&&+c.frame>=4&&+c.frame<=29?{s,c}:null},'actual half-open rigid chest '+id,5000);physical(mid.s,mid.c);assert(Math.abs(mid.c.vis.bottom-before.vis.bottom)<2.5,'same fixed body footprint mid-open');await capture(shot);return mid.c;}
 async function settled(id,before){const s=await wait(async()=>{let s=await state(),c=chest(s,id);return c?.frame==='35'&&c.progress==='1.000'?s:null},'actual full lid open '+id,8000);const c=chest(s,id);physical(s,c);assert(Math.abs(c.vis.bottom-before.vis.bottom)<2.5,'same body plane open');return c;}
 async function drag(sel,dx,dy){const p=await wait(()=>touchRect(sel),'actual drag '+sel,20000);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x,y:p.y,id:1}]});for(let j=1;j<=12;j++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:p.x+j*dx/12,y:p.y+j*dy/12,id:1}]});await sleep(32)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(250)}
 async function sail(to){await safeTap(room+' .rai-barca');await loc('viaggio');const p=await wait(()=>touchRect(room+' .rai-accelera'),'native boat throttle',25000);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x,y:p.y,id:1}]});let s;try{s=await loc(to,18000)}finally{await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}assert.equal(s.back,to!=='pontile');await sleep(350);return s;}
 async function unlock(tag){let s=await loc('pontile');assert.equal(s.state.count,0);assert.equal(s.state.unlocked,false);for(let i=0;i<3;i++){let c=chest(s,i);physical(s,c);assert.equal(c.frame,'0');await safeTap(room+' .rai-pontile-ui .rai-action:not(.rai-reset)');await btnText('^Metti una moneta$');await motion(i,c,tag+'-pontile-'+i+'-half');await settled(i,c);await btnText('^Torna al pontile$');s=await loc('pontile');assert.equal(s.state.count,i+1);}
 await capture(tag+'-pontile-open');await safeTap(room+' .rai-pontile-lock');await wait(()=>rect(room+' .rai-wheel'),'real lock',20000);const code=s.state.code;
 for(let i=0;i<3;i++){const sel=room+' .rai-lock-col:nth-child('+(i+1)+') .rai-wheel';for(let j=0;j<12;j++){const cur=await cityCode('acqua',`d.querySelectorAll('.rai-wheel')[${i}]?.getAttribute('aria-valuetext')`);if(cur===code[i])break;const a=cur.charCodeAt(0)-65,b=code.charCodeAt(i)-65;let steps=(b-a+26)%26;if(steps>13)steps-=26;steps=Math.sign(steps)*Math.min(4,Math.abs(steps));await drag(sel,0,-18*steps);}assert.equal(await cityCode('acqua',`d.querySelectorAll('.rai-wheel')[${i}]?.getAttribute('aria-valuetext')`),code[i]);}
 await btnText('^Prova il lucchetto$');await wait(async()=>{const s=await state();return s?.state?.unlocked===true?s:null},'actual combination accepted',12000);await sleep(950);return sail('isolotto');}
 async function playThrough(tag,replay,baseline){let s=await unlock(tag);assert.equal(s.state.replay,replay);assert.deepEqual(s.state.islandChests,[false,false]);assert.equal(s.gem.hidden,false,'no automatic pickup');assert.equal(s.back,true);if(!replay)assert.equal(s.fragment,null,'actual fragment unclaimed before tap');await capture(tag+'-island-arrival');
 let count=await countArrival();await safeTap(room+' .rai-frammento:not([hidden])');await arrival('inventory',count,1,tag+'-fragment-flight');s=await loc('isolotto');assert.equal(s.gem.hidden,true);assert.equal(s.panel,null,'single tap without extra modal');assert.equal(s.reward,null);assert.ok(['trovato','usato'].includes(s.fragment));
 const a=chest(s,'island-0');physical(s,a);assert.equal(a.frame,'0');await safeTap(room+' .rai-island-chest[data-chest="island-0"]');await motion('island-0',a,tag+'-prism-half');await settled('island-0',a);
 await wait(()=>rect(room+' .f1-resources.rai-prism-receipt'),'native prism reward',20000);const earned=await wallet();assert(earned.claimedRewards.includes(prismReceipt));assert.equal(earned.village.specialCurrency,Math.min(1e9,baseline.village.specialCurrency+(replay?0:10)));assert.equal(earned.claimedRewards.filter(x=>x===prismReceipt).length,1);await capture(tag+'-prism-receipt');count=await countArrival();await safeTap(room+' .rai-prism-receipt .f1-done');await arrival('inventory',count,1,tag+'-prism-flight');
 s=await loc('isolotto');const b=chest(s,'island-1');physical(s,b);assert.equal(b.frame,'0');await safeTap(room+' .rai-island-chest[data-chest="island-1"]');await motion('island-1',b,tag+'-pack-half');await settled('island-1',b);await wait(()=>touchRect(room+' .rai-island-pack:not([hidden])'),'actual emerged pack',20000);assert.equal((await wallet()).claimedRewards.includes(packReceipt),replay,'pack only credited after gestures');await capture(tag+'-pack-emerged');await safeTap(room+' .rai-island-pack:not([hidden])');await capture(tag+'-pack-sealed');await drag(room+' .seal-pull',130,0);await wait(()=>touchRect(room+' .tray-pull'),'native tray after actual seal drag',12000);await capture(tag+'-pack-tray');await drag(room+' .tray-pull',0,160);
 const receipt=await wait(async()=>{let s=await state();return s?.reward?.cards?.length===5&&s.reward.cards.every(c=>c.face>0&&c.can)?s:null},'five actual native full card faces',30000);const cards=receipt.reward.cards,ids=cards.map(c=>c.id),award=await wallet();assert.equal(new Set(ids).size,5);assert.deepEqual(cards.map(c=>c.rarity),['Comune','Comune','Rara','Rara','Epica']);assert.deepEqual(ids,award.rimessaPackCards);assert(award.claimedRewards.includes(packReceipt));assert.equal(award.claimedRewards.filter(x=>x===packReceipt).length,1);for(const id of ids)assert.equal(award.owned[id],(baseline.owned[id]||0)+(replay?0:1),'canonical card delta');assert.equal(award.village.specialCurrency,Math.min(1e9,baseline.village.specialCurrency+(replay?0:10)));
 for(let i=0;i<5;i++){await safeTap(room+' .f1-card:nth-child('+(i+1)+')');await sleep(160)}await wait(async()=>{let s=await state();return s?.reward?.cards?.every(c=>c.up==='true')?s:null},'five real flips',10000);await capture(tag+'-pack-five-cards');await safeTap(room+' .f1-card:first-child');await wait(()=>rect(room+' .f1-inspect'),'actual inspected card',10000);await capture(tag+'-pack-inspect');await safeTap(room+' .f1-inspect .f1-done');count=await countArrival();await safeTap(room+' .f1-prize-footer .f1-done');await arrival('assetto',count,5,tag+'-cards-flight');
 s=await loc('isolotto');assert.deepEqual(s.state.islandChests,[true,true]);assert.equal(s.gem.hidden,true);await capture(tag+'-island-open');await sail('pontile');await capture(tag+'-returned');rec.steps.push({tag,cards,ids,prismDelta:award.village.specialCurrency-baseline.village.specialCurrency,fragment:s.fragment});return {award,ids};}
 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await boot();await mapToCity('acqua');await mount();await listen();const baseline=await wallet();assert(baseline&&!baseline.claimedRewards.includes(prismReceipt)&&!baseline.claimedRewards.includes(packReceipt),'fresh real test wallet');const first=await playThrough('first',false,baseline);await leave();await boot();await mapToCity('acqua');await mount();await listen();let s=await loc('pontile');assert.deepEqual(s.state.islandChests,[true,true]);assert.equal(s.state.unlocked,true);assert.equal(s.fragment,'trovato');const reload=await wallet();assert.equal(reload.village.specialCurrency,first.award.village.specialCurrency);assert.deepEqual(reload.rimessaPackCards,first.ids);assert.deepEqual(reload.owned,first.award.owned);await capture('reloaded-pier');
 await safeTap(room+' .rai-reset');await btnText('^Ripristina$');await wait(async()=>{let s=await state();return s?.state.replay===true&&s.state.count===0&&s.chests.every(c=>c.frame==='0')?s:null},'actual sandbox reset and closed physical chests',10000);const resetWallet=await wallet();assert.equal(resetWallet.village.specialCurrency,first.award.village.specialCurrency);assert.deepEqual(resetWallet.owned,first.award.owned);assert.deepEqual(resetWallet.rimessaPackCards,first.ids);assert.equal((await state()).fragment,'trovato');await capture('reset-pier');
 const again=await playThrough('replay',true,resetWallet);assert.deepEqual(again.ids,first.ids);assert.deepEqual(again.award.owned,first.award.owned);assert.equal(again.award.village.specialCurrency,first.award.village.specialCurrency);await leave();rec.result='PASS';rec.wallet={prisms:first.award.village.specialCurrency-baseline.village.specialCurrency,ids:first.ids,duplicateDelta:0};assert.equal(errors.length,0,JSON.stringify(errors));rec.proxyFailures=proxyFailures;
 }catch(e){rec.failure=String(e);const w=await wallet();rec.debugWallet={specialCurrency:w?.village?.specialCurrency,claimedRewards:w?.claimedRewards,rimessaPackCards:w?.rimessaPackCards};rec.debugRoom=await state();console.error(String(e),JSON.stringify(await details()));await capture(width+'-failure').catch(()=>{});throw e}
 finally{rec.errors=errors;console.log('R155 Rimessa report',JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));}
}finally{socket?.close();proc.kill();server.close();}
