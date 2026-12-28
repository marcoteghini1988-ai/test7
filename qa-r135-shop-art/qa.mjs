#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R135_SHA;assert.ok(pin);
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
     if(f==='assets/index-4C3M3Nce.js'){
      let js=buf.toString('utf8');const edits=[["function OXe(e,t,a=Math.random){const i=Object.values(e).filter(n=>n.id!==s5&&n.elementId===\"ionic\"&&t(n.id));","function OXe(e,t,a=Math.random,l=()=>true,h={}){const i=Object.values(e).filter(n=>n.id!==s5&&n.elementId===\"ionic\"&&t(n.id)&&!!l(n.id)&&(h[n.id]||0)<999);"],[":OXe(o,s,u);if(g===\"quarta\"",":OXe(o,s,u,l,y.owned);if(g===\"quarta\""]];
      for(const [old,v] of edits){if(js.split(old).length===2)js=js.replace(old,v);else assert.equal(js.split(v).length,2,'already-patched exact R132 anchor');}
      const c='function DXe(e,t){';assert.equal(js.split(c).length,2);
      js=js.replace(c,'window.__r132SampleDraws=()=>Array.from({length:50},()=>OXe(Qa,e=>fp(e).available,Math.random,e=>e===s5?"/test7/collaudo-gioco/fulmine/frammento/quervaldissio.webp":Vz(e,"it")||uN(e),Pt().owned).map(e=>({id:e,rarity:Qa[e].rarita,element:Qa[e].elementId,eligible:e===s5||fp(e).available,path:e===s5?"/test7/collaudo-gioco/fulmine/frammento/quervaldissio.webp":Vz(e,"it")||uN(e)})));'+c);
      buf=Buffer.from(js);
     }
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





 const width=Number(process.env.R135_WIDTH||393),height=width===393?852:920,rec={width,height,shops:[],reward:[],errors:[],result:'FAIL'};
 const cities=(process.env.R135_CITIES||'home,fulmine,luce,acqua,ombra,metallo,ghiaccio,vento,fuoco,terra,gravita').split(',');
 const packIDs=['shop-pack-0','shop-pack-1','shop-pack-2','shop-pack-3','shop-pack-mixed-common','shop-pack-mixed-rare'];
 const plaques=['common','r135-rare','r135-epic','r135-legendary','r135-mixed-common','r135-mixed-rare'];
 const marketCode=expr=>ev('(()=>{function q(d){const m=d.querySelector(".market-room");if(m)return {m,d};for(const f of d.querySelectorAll("iframe"))try{if(f.getBoundingClientRect().width&&!f.hidden){const a=q(f.contentDocument);if(a)return a}}catch{}return null}const z=q(document);if(!z)return null;const {m,d}=z,w=d.defaultView;return '+expr+'})()');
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
  }else {const point=await wait(()=>touchRect(sel),sel,18000).catch(()=>null);if(point)await tap(point);else {await closeMapIfOpen();const clicked=await cityCode(city,"(()=>{const b=d.querySelector('button[data-edificio=shop]');if(!b)return false;b.click();return true})()");assert.ok(clicked,'native accessible shop button');}}
  await sleep(650);await closeMapIfOpen();
  if(!await touchRect('button.enter')){if(city==='fulmine')await cityCode(city,"(()=>{const b=[...d.querySelectorAll('#scelte-accessibili button.accesso')].find(x=>x.textContent.trim()==='Shop');if(b)b.click();return !!b})()");else await cityCode(city,"(()=>{const b=d.querySelector('button[data-edificio=shop]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click();return !!b})()");await sleep(450);await closeMapIfOpen();}await safeTap('button.enter',30000);
 }
 async function enterShop(city){
  if(city==='home')await enterHomeBuilding('shop','.market-room');
  else {await mapToCity(city);await cityBuilding(city,'shop')}
  await wait(()=>marketCode("m.dataset.r126City==="+JSON.stringify(city)),'native market '+city,120000);
  await dismissGreeting();await wait(()=>marketCode("m.querySelector('.market-walk')?.dataset.stop==='packs'"),'initial Pacchetti',25000);
  const shelf=await marketCode("(()=>{return [...m.querySelectorAll('[data-stall=packs] .shelf>.foil')].map(p=>{const a=w.getComputedStyle(p,'::before'),b=w.getComputedStyle(p,'::after');return{bodyFit:a.backgroundSize,plateFit:b.backgroundSize,plateDisplay:b.display,plateWidth:parseFloat(b.width),plateHeight:parseFloat(b.height),hostWidth:p.offsetWidth,hostHeight:p.offsetHeight}})})()");assert.ok(shelf.length>=4,'actual shelf packs');for(const q of shelf){assert.equal(q.bodyFit,'contain');assert.equal(q.plateFit,'contain');assert.equal(q.plateDisplay,'block');const fw=Math.min(q.hostWidth,q.hostHeight*2/3);assert.ok(Math.abs(q.plateWidth-fw*.78)<3,JSON.stringify(q));assert.ok(Math.abs(q.plateHeight-q.plateWidth*173/419)<2,JSON.stringify(q));}await capture(width+'-'+city+'-shelf-before-open');await safeTap('button[data-stall="packs"]',30000);await wait(()=>rect('.pack-table'),'pack ledger '+city,30000);
  await sleep(550);
  const rack=await marketCode("(()=>{return [...m.querySelectorAll('.pack-table .rack button>.foil')].map(p=>{const b=w.getComputedStyle(p,'::after'),a=p.parentElement.getBoundingClientRect(),r=p.getBoundingClientRect();return{w:p.offsetWidth,h:p.offsetHeight,center:Math.abs(r.x+r.width/2-a.x-a.width/2),plateWidth:parseFloat(b.width),plateHeight:parseFloat(b.height),fit:w.getComputedStyle(p,'::before').backgroundSize}})})()");assert.equal(rack.length,6);for(const q of rack){assert.ok(q.w>=45&&q.h>=67&&Math.abs(q.w/q.h-2/3)<.03,JSON.stringify(q));assert.ok(q.center<3,JSON.stringify(q));assert.equal(q.fit,'contain');assert.ok(Math.abs(q.plateWidth-q.w*.78)<3,JSON.stringify(q));}assert.ok(Math.max(...rack.map(x=>x.w))-Math.min(...rack.map(x=>x.w))<3,JSON.stringify(rack));console.log('PASS equal centred rack',city,rack);
 }
 async function checkPackArt(city,id,index){
  const btn='.pack-table .rack button[data-pack="'+id+'"]';
  await safeTap(btn,20000);
  const verify=await wait(()=>marketCode("(()=>{const e=m.querySelector("+JSON.stringify(btn)+"),p=m.querySelector('.pack-table .offer .foil');if(!e||!p||e.getAttribute('aria-pressed')!=='true')return null;const a=w.getComputedStyle(p,'::before'),b=w.getComputedStyle(p,'::after'),z=w.getComputedStyle(p);return {body:a.backgroundImage,plaque:b.backgroundImage,base:z.backgroundImage,bodyFit:a.backgroundSize,plateFit:b.backgroundSize,plateWidth:parseFloat(b.width),plateHeight:parseFloat(b.height),plateBottom:parseFloat(b.bottom),plateDisplay:b.display,containerType:z.containerType,hostWidth:p.offsetWidth,hostHeight:p.offsetHeight,rank:p.dataset.rank,mixed:p.dataset.mixed,box:p.getBoundingClientRect().toJSON()}})()"),'art selected '+id,20000);
  assert.match(verify.body,new RegExp('/r134-pack-art/'+city+'-body.webp'));
  assert.match(verify.plaque,new RegExp('/r134-pack-art/'+plaques[index]+'-plaque.webp'));
  assert.equal(verify.base,'none');assert.equal(verify.bodyFit,'contain');assert.equal(verify.plateFit,'contain');assert.equal(verify.plateDisplay,'block');assert.equal(verify.containerType,'size');assert.ok(verify.hostWidth>10&&verify.hostHeight>10);const fittedW=Math.min(verify.hostWidth,verify.hostHeight*2/3),fittedH=fittedW*1.5;assert.ok(Math.abs(verify.plateWidth-fittedW*.78)<3,JSON.stringify(verify));assert.ok(Math.abs(verify.plateHeight-verify.plateWidth*173/419)<2,JSON.stringify(verify));assert.ok(Math.abs(verify.plateBottom-((verify.hostHeight-fittedH)/2+fittedH*.05))<3,JSON.stringify(verify));
  const decoded=await marketCode("(async()=>{const p=m.querySelector('.pack-table .offer .foil');const urls=['::before','::after'].map(q=>w.getComputedStyle(p,q).backgroundImage.match(/url\\([\"']?(.*?)[\"']?\\)/)?.[1]);return await Promise.all(urls.map(async u=>{const img=new w.Image;img.src=u;await img.decode();return [img.naturalWidth,img.naturalHeight]}))})()");
  // Runtime.evaluate expression returns the promise through the outer helper.
  assert.ok(decoded?.every(x=>x[0]>100&&x[1]>40),'two original bitmap layers');
  if(city==='home'||city==='luce'||city==='fulmine')await capture(width+'-'+city+'-'+id);return {...verify,decoded};
 }
 async function drag(sel,dx,dy){const r=await wait(()=>touchRect(sel),sel,20000);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+dx*i/16,y:r.y+dy*i/16,id:1}]});await sleep(22)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(650);}
 async function shopOpen(city){
  await safeTap('.rack button[data-pack="shop-pack-0"]');
  const buy=await wait(()=>touchRect('.buy-pack:not([disabled])'),'test-only common pack affordable '+city,20000);
  await tap(buy);await sleep(450);
  for(let i=0;i<4;i++){if(await touchRect('.market-room .seal-pull'))break;const c=await touchRect('dialog.market-prism-confirm[open] footer button:last-child,dialog.market-prism-confirm[open] button:last-child');if(c){await tap(c);await sleep(600);}else await sleep(350);}
  await wait(()=>touchRect('.market-room .seal-pull'),'actual shop seal '+city,30000);
  const pack=await marketCode("(()=>{const p=m.querySelector('.slipcase'),s=p.querySelector('.sticker'),v=p.querySelector('.inner-tray');return{body:w.getComputedStyle(p.querySelector('.foil'),'::before').backgroundImage,seal:w.getComputedStyle(s,'::before').backgroundImage,peel:w.getComputedStyle(s.querySelector('i')).backgroundImage,tray:w.getComputedStyle(v).backgroundImage,fit:w.getComputedStyle(p.querySelector('.foil'),'::before').backgroundSize,trayFit:w.getComputedStyle(v).backgroundSize}})()");
  assert.match(pack.body,new RegExp(city+'-body.webp'));assert.match(pack.seal,/seal-intact.webp/);assert.match(pack.peel,/seal-peel.webp/);assert.match(pack.tray,/tray.webp/);assert.equal(pack.fit,'contain');assert.equal(pack.trayFit,'contain');
  await capture(width+'-'+city+'-shop-sealed');
  const ds=await marketCode("m.querySelector('.seal-pull').parentElement.offsetWidth*1.66");await drag('.market-room .seal-pull',ds*.96,0);
  await wait(()=>touchRect('.market-room .tray-pull'),'actual tray '+city,15000);await capture(width+'-'+city+'-shop-tray');
  const dt=await marketCode("m.querySelector('.slipcase').getBoundingClientRect().height*.78");await drag('.market-room .tray-pull',0,dt*.73);
  await wait(()=>marketCode("m.querySelectorAll('.turn-card').length===5&&m.querySelector('.unboxing')?.dataset.ready==='true'"),'five legitimate shop purchase cards',45000);
  await capture(width+'-'+city+'-shop-five');
  for(let n=0;n<5;n++){await sleep(650);await safeTap('.market-room .turn-card[data-up="false"]');await wait(()=>marketCode("m.querySelectorAll('.turn-card[data-up=\"true\"]').length==="+(n+1)),'revealed '+(n+1),10000);await sleep(650);}
  await wait(()=>marketCode("m.querySelectorAll('.turn-card[data-up=\"true\"]').length===5"),'all five turned');
  await capture(width+'-'+city+'-shop-five-revealed');
  await safeTap('.market-room .finish-case');return pack;
 }
 try{
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  for(const city of cities){
   await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await boot();await closeMapIfOpen();
   console.log('CITY SHOP',city,width);await enterShop(city);const results=[];
   await capture(width+'-'+city+'-shop-rack');
   for(let i=0;i<packIDs.length;i++)results.push(await checkPackArt(city,packIDs[i],i));
   await capture(width+'-'+city+'-shop-last');
   let opening=null;if((process.env.R135_OPEN||'home,fulmine,luce').split(',').includes(city))opening=await shopOpen(city);
   rec.shops.push({city,packs:results,opening});console.log('PASS SHOP',city,results.length);
  }
  rec.result='PASS';assert.equal(errors.length,0,JSON.stringify(errors));
 }catch(e){rec.failure=String(e);console.error(String(e),JSON.stringify(await details()));await capture(width+'-failure');throw e}
 finally{rec.errors=errors;writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));}
}finally{socket?.close();proc.kill();server.close();}
