#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R132_SHA;assert.ok(pin);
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




 const width=Number(process.env.R132_WIDTH||393),height=width===393?852:920,rec={width,height,fixtureOnly:true,checks:{},errors:[],result:'FAIL'};
 const city=()=>'document.querySelector(\'iframe[data-territorio="fulmine"]\')';
 const cityDoc=()=>'('+city()+')?.contentDocument';
 const cityWin=()=>'('+city()+')?.contentWindow';
 const code=(expr)=>ev('(()=>{const f='+city()+',d=f?.contentDocument,v=f?.contentWindow?.VolteraEconomia;if(!f||!d||!v)return null;return '+expr+'})()');
 const common='.f1-world[data-sala=centro]',spec='.f1-world[data-sala=quarta]',npc='.f1-r132-custode',speech='.f1-r132-speech';
 const stanza=()=>code("d.querySelector('.f1-room')?.dataset.stanza");
 const visible=()=>code("!!d.querySelector('.f1-r132-speech:not([hidden])')");
 async function navigateCity(){
  await closeMapIfOpen();
  await safeTap('.pull-grip[aria-expanded=false]',25000);
  await wait(()=>touchRect('button.collaudo2040-hotspot[data-territorio=fulmine]'),'actual Fulmine map point',25000);
  await ev("document.querySelector('button.collaudo2040-hotspot[data-territorio=fulmine]').click();true");
  await wait(()=>code("!!d.querySelector('#e-serrature')&&!!f.contentWindow.FulmineFrammento?.open"),'native Fulmine iframe ready',120000);
  await sleep(800);await closeMapIfOpen();
 }
 async function enterLocks(){
  await closeMapIfOpen();await sleep(400);

 await capture(width+'-before-lock-tap');
 const targetAt=()=>wait(()=>ev(`(()=>{const f=${city()},d=f.contentDocument,w=f.contentWindow,e=d.querySelector('#e-serrature');if(!e?.complete||!e.naturalWidth)return null;const t=f.getBoundingClientRect(),r=e.getBoundingClientRect(),c=d.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext('2d');g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(w.innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(w.innerHeight-2,r.bottom);y+=4){if(d.elementFromPoint(x,y)?.closest('button'))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const px=t.x+x*t.width/f.offsetWidth,py=t.y+y*t.height/f.offsetHeight;if(document.elementFromPoint(px,py)!==f)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x:px,y:py,dist,lx:x,ly:y};}return best})()`),'opaque native lock building',120000);
 for(let attempt=0;attempt<4;attempt++){
  const target=await targetAt();const pt=attempt===1?{x:target.lx,y:target.ly}:attempt===2?{x:target.x,y:target.y-20}:target;
  console.log('native target attempt',attempt,JSON.stringify(target),JSON.stringify(pt));
  await tap(pt);await sleep(550);
  if(await code("d.querySelector('#app')?.dataset.selezione==='serrature'"))break;
  await closeMapIfOpen();await sleep(650);
 }
 await capture(width+'-after-lock-tap');
 await wait(()=>code("d.querySelector('#app')?.dataset.selezione==='serrature'"),'native lock selected',6000);
  await safeTap('button.enter',30000);
  await wait(()=>stanza(),'actual lock room open',20000);await sleep(600);
 }

 async function moveRight(){await hit('.f1-nav-des');await sleep(850)}
 async function moveLeft(){await hit('.f1-nav-sin');await sleep(850)}
 async function placeFragment(room){
  for(let attempt=0;attempt<3;attempt++){if(await code(`d.querySelector('${room}')?.dataset.inMano==='true'`))break;await hit(room+' .f1-frammento');await sleep(450);}
  await wait(()=>code(`d.querySelector('${room}')?.dataset.inMano==='true'`),'real fragment held');
  await capture(width+'-'+room.match(/sala=([^\]]+)/)[1]+'-fragment-selected');
  await hit(room+' .f1-alloggio');await sleep(550);
 }
 async function guard(room,expected){
  const pos=await wait(async()=>{const p=await code(`(()=>{const a=d.querySelector('${room} ${npc}'),p=a?.parentElement,s=p?.querySelector('.f1-alloggio'),z=p?.querySelector('.f1-frammento'),b=a?.getBoundingClientRect(),q=s?.getBoundingClientRect(),c=z?.getBoundingClientRect();return b&&q?{npc:b.toJSON(),socket:q.toJSON(),fragment:c.toJSON(),art:a.dataset.art,hidden:a.closest('[inert]')!=null}:null})()`);return p&&!p.hidden&&p.npc.left>=-1&&p.npc.right<=width+1?p:null},'native actor projection settled',5000);
  assert.equal(pos.art,expected);assert.ok(!pos.hidden&&pos.npc.width>50&&pos.npc.height>120);
  assert.ok(pos.npc.right<=pos.socket.left+1,'actor cannot cover socket');assert.ok(pos.npc.left>=-1&&pos.npc.right<=width+1,'actor not clipped');console.log('Native room geometry',pos);return pos;
 }
 async function touchDrag(sel,dx,dy){const r=await wait(()=>touchRect(sel),sel,25000);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+dx*i/16,y:r.y+dy*i/16,id:1}]});await sleep(20)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(700)}
 const wallet=()=>ev(`(()=>{const arr=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);try{const v=JSON.parse(localStorage.getItem(k));if(Array.isArray(v.claimedRewards)&&v.owned&&typeof v.owned==='object')arr.push({key:k,claimed:v.claimedRewards,owned:v.owned});}catch{}}return arr})()`);
 async function openPack(){
   await hit(spec+' .f1-baule');await wait(()=>touchRect(spec+' .f1-pack-action'),'native chest pack action',12000);await capture(width+'-special-pack-present');
   await hit(spec+' .f1-pack-action');await wait(()=>touchRect(spec+' .seal-pull'),'native tamper seal',12000);await capture(width+'-pack-seal');
   const ds=await code("Math.min(83,Math.max(52,d.querySelector('.seal-pull').parentElement.offsetWidth*1.40))");await touchDrag(spec+' .seal-pull',ds*.96,0);
   await wait(()=>touchRect(spec+' .tray-pull'),'native tray pull',15000);await capture(width+'-pack-tray');
   const dt=await code("Math.min(112,Math.max(64,d.querySelector('.slipcase').getBoundingClientRect().height*.48))");await touchDrag(spec+' .tray-pull',0,dt*.94);
   await sleep(1000);await capture(width+'-pack-after-tray');
   const result=await code("({status:d.querySelector('.f1-sr')?.textContent,cards:d.querySelectorAll('.f1-world[data-sala=quarta] .f1-card').length,retry:!!d.querySelector('.f1-retry'),boxed:!!d.querySelector('.f1-unbox'),phase:d.querySelector('.f1-world[data-sala=quarta]').dataset.fase,ledger:!!f.fulmineRoomPrizes})");
   console.log('After native pack pull',JSON.stringify(result));return result;
 }

 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await boot();await navigateCity();
 // Explicit fixture-only preparation, exact native wallet APIs. Target is the
 // pack's real receipt bridge, not the map hit test. Physical gestures start
 // at the special chest, never mock or synthesize the reward or grant result.

 const draws=await ev("window.__r132SampleDraws()");
 assert.equal(draws.length,50);for(const d of draws){assert.equal(d.length,7);assert.equal(new Set(d.map(c=>c.id)).size,7);assert.ok(d.every(c=>c.element==='ionic'&&c.eligible&&c.path));assert.equal(d.filter(c=>c.rarity==='Comune').length,3);assert.equal(d.filter(c=>c.rarity==='Rara').length,2);assert.equal(d.filter(c=>c.rarity==='Epica').length,1);assert.equal(d.filter(c=>c.rarity==='Leggendaria').length,1);assert.equal(d.filter(c=>c.id==='weapon-designed-ionic-giudizio-temporale').length,1);}
 rec.checks.fiftyDraws={count:draws.length,uniqueCandidates:new Set(draws.flat().map(c=>c.id)).size,distribution:'3C 2R 1E 1 exclusive L',allFronts:true};
 console.log('50 native catalog draws PASS',JSON.stringify(rec.checks.fiftyDraws));
 assert.equal(await code(`(()=>{for(let i=1;i<=9;i++)if(!v.simulate(i,3).ok)return false;if(!v.simulate('boss',3).ok)return false;const a=v.start('serrature');if(!a.ok&&!v.start('serrature',a.prisms).ok)return false;const q=v.quote('serrature');if(q.ok&&!v.finish('serrature',q.cost).ok)return false;return !v.snapshot().restored.includes('centrale')})()`),true);
 await ev(`(()=>{const f=${city()},v=f.contentWindow.VolteraEconomia;return f.contentWindow.FulmineFrammento.open({centralOnline:()=>v.snapshot().restored.includes('centrale')===true})})()`);
 await wait(()=>stanza(),'native room open through exact Fulmine method fixture');await wait(visible,'first common dialogue');assert.equal(await stanza(),'centro');assert.equal(await code("d.querySelector('.f1-r132-speech p').textContent"),'Solo il frammento giusto può aprire questa serratura.');await guard(common,'common');await capture(width+'-common-first-dialogue');await hit(speech+' .vt-resident-next');await sleep(450);assert.equal(await visible(),false);await capture(width+'-common-guard');await hit(common+' '+npc);await wait(visible,'common dialogue replay');await hit(speech+' .vt-resident-next');await sleep(350);
 await moveRight();await wait(visible,'first special dialogue');assert.equal(await stanza(),'quarta');assert.equal(await code("d.querySelector('.f1-r132-speech p').textContent"),'Questo frammento è diverso dagli altri… chissà dove si nasconde.');await guard(spec,'special');await capture(width+'-special-first-dialogue');await hit(speech+' .vt-resident-next');await sleep(350);await capture(width+'-special-guard');
 await moveRight();await wait(()=>code("!!d.querySelector('.f1-central-gate')"),'reserves blocked by central');assert.equal(await stanza(),'quarta');await capture(width+'-central-gate');await moveLeft();assert.equal(await stanza(),'centro');assert.equal(await visible(),false);await moveRight();assert.equal(await stanza(),'quarta');assert.equal(await visible(),false);await hit('.f1-return');await wait(()=>code("!d.querySelector('dialog.f1-room')"),'native room exit');
 assert.equal(await code(`(()=>{const a=v.start('centrale');if(!a.ok&&!v.start('centrale',a.prisms).ok)return false;const q=v.quote('centrale');if(q.ok&&!v.finish('centrale',q.cost).ok)return false;f.contentWindow.localStorage.setItem('eclissi.collaudo.fulmine.frammento-quarto.v1','trovato');return v.openLock('quarta','speciale').ok})()`),true);
 await ev(`(()=>{const f=${city()},v=f.contentWindow.VolteraEconomia;return f.contentWindow.FulmineFrammento.open({centralOnline:()=>v.snapshot().restored.includes('centrale')===true})})()`);
 await wait(()=>stanza(),'native room reopen through exact Fulmine method fixture');assert.equal(await stanza(),'centro');assert.equal(await visible(),false);await moveRight();assert.equal(await stanza(),'quarta');assert.equal(await visible(),false);assert.equal(await code("d.querySelector('.f1-world[data-sala=quarta]').dataset.fase"),'pronto');await capture(width+'-ready-special-pack');
 await ev(`(()=>{const f=${city()},real=f.fulmineRoomPrizes;if(!real)throw Error('Missing native claim bridge');window.__r132Receipts=[];f.fulmineRoomPrizes=Object.freeze({claimed:real.claimed,claim(a){return real.claim(a).then(result=>{window.__r132Receipts.push({room:a,result});return result})}});return true})()`);
 const before=await wallet();console.log('Before pack wallet keys',before.map(x=>({key:x.key,claimed:x.claimed.length,owned:Object.keys(x.owned).length})));
 const r=await openPack();rec.checks.packNativeResult=r;rec.checks.nativeBridgeReceipts=await ev('window.__r132Receipts');console.log('Native actual bridge receipts',JSON.stringify(rec.checks.nativeBridgeReceipts));
 // Diagnostic, no mock or fallbacks: only native bridge grants after real unsealing.
 if(r.cards!==7){console.error('PACK REPRODUCED: '+JSON.stringify(r));rec.checks.packDiagnosis=await code("({frameHidden:f.hidden,claimed:f.fulmineRoomPrizes?.claimed('quarta'),nativeLock:v.lockOpen('quarta')})");throw Error('Special pack did not render seven cards');}
 await wait(()=>code("Array.from(d.querySelectorAll('.f1-world[data-sala=quarta] .f1-card img')).every(i=>i.complete&&i.naturalWidth>0)"),'14 genuine card faces/back images decode',30000);await capture(width+'-pack-seven-cards');
 const distribution=await code("Array.from(d.querySelectorAll('.f1-world[data-sala=quarta] .f1-card')).map(c=>c.dataset.rarity)");assert.equal(distribution.filter(x=>x==='Comune').length,3);assert.equal(distribution.filter(x=>x==='Rara').length,2);assert.equal(distribution.filter(x=>x==='Epica').length,1);assert.equal(distribution.filter(x=>x==='Leggendaria').length,1);
 for(let i=0;i<7;i++){await hit(spec+' .f1-card[data-girata=false]');}assert.equal(await code("d.querySelectorAll('.f1-world[data-sala=quarta] .f1-card[data-girata=true]').length"),7);await sleep(450);await capture(width+'-pack-seven-revealed');
 const after=await wallet();const reward='stage-fulmine-quattro-sale:quarta:v2';const actual=after.find(x=>x.claimed.includes(reward));assert.ok(actual,'exact actual native receipt persisted');const ids=actual.claimed.filter(x=>x.startsWith(reward+':card:')).map(x=>x.slice((reward+':card:').length));assert.equal(ids.length,7);assert.equal(new Set(ids).size,7);assert.ok(ids.includes('weapon-designed-ionic-giudizio-temporale'));const prior=before.find(x=>x.key===actual.key);for(const id of ids){assert.equal(actual.owned[id],id==='weapon-designed-ionic-giudizio-temporale'?1:(prior?.owned[id]||0)+1);}
 await hit(spec+' .f1-done');await wait(()=>code("!d.querySelector('.f1-sample')"),'native receipt closed');
 await moveRight();assert.equal(await stanza(),'destra');await capture(width+'-central-room-unblocked');await hit('.f1-return');
 await ev(`(()=>{${city()}.contentWindow.location.reload();return true})()`);await wait(()=>code("!!d.querySelector('#e-serrature')&&!!f.contentWindow.FulmineFrammento?.open"),'real reload');await ev(`(()=>{const f=${city()},v=f.contentWindow.VolteraEconomia;return f.contentWindow.FulmineFrammento.open({centralOnline:()=>v.snapshot().restored.includes('centrale')===true})})()`);await wait(()=>stanza(),'native room reopen through exact Fulmine method fixture');await moveRight();assert.equal(await stanza(),'quarta');assert.equal(await visible(),false);const later=(await wallet()).find(x=>x.key===actual.key);assert.deepEqual(later.claimed,actual.claimed);assert.deepEqual(later.owned,actual.owned);assert.ok(await code("f.fulmineRoomPrizes.claimed('quarta')&&v.lockOpen('quarta')"));
 await hit(spec+' .f1-baule');await wait(()=>touchRect(spec+' .f1-pack-action'),'persistent replay pack from existing chest');await hit(spec+' .f1-pack-action');await wait(()=>touchRect(spec+' .seal-pull'),'replay seal');await hit(spec+' .seal-pull');await sleep(650);if(!await touchRect(spec+' .tray-pull')){const ds=await code("Math.min(83,Math.max(52,d.querySelector('.seal-pull').parentElement.offsetWidth*1.40))");await touchDrag(spec+' .seal-pull',ds*.96,0);}await wait(()=>touchRect(spec+' .tray-pull'),'replay tray');await hit(spec+' .tray-pull');await sleep(750);if(await touchRect(spec+' .tray-pull')){const dt=await code("Math.min(112,Math.max(64,d.querySelector('.slipcase').getBoundingClientRect().height*.48))");await touchDrag(spec+' .tray-pull',0,dt*.94);}await wait(()=>code("d.querySelectorAll('.f1-world[data-sala=quarta] .f1-card').length===7"),'replay displays seven exact previously granted cards');await capture(width+'-pack-replay-seven');assert.equal(await code("d.querySelector('.f1-sample').dataset.r80Delivery"),'replay');const replayWallet=(await wallet()).find(x=>x.key===actual.key);assert.deepEqual(replayWallet.claimed,actual.claimed);assert.deepEqual(replayWallet.owned,actual.owned);
 rec.checks.pack={distribution,ids,persisted:true,exactlyOnce:true};rec.checks.guides='both visible and first dialogue, tap replay, no repeat, and real central gate before/after; building open via native fixture method';assert.equal(errors.length,0,JSON.stringify(errors));rec.result='PASS';
 }catch(e){rec.error=String(e);console.error(e);await capture(width+'-failure').catch(()=>{});}
 rec.errors=errors;rec.dialogs=dialogs;rec.proxyFailures=proxyFailures;rec.loaderErrors=loaderErrors;console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}
