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
const baseURL='http://127.0.0.1:'+port+prefix+'index.html'+(process.env.TEST_SECTION==='crypt'?'?finale=1':'');const baseOrigin=new URL(baseURL).origin;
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
 }const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:92});writeFileSync(join(out,name+'.jpg'),Buffer.from(shot.data,'base64'));};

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
  const splash=await wait(async()=>await byText('ENTRA ALLA BASE|ENTER.*BASE')||await touchRect('.pull-grip[aria-expanded]'),'boot',120000);
  if(await byText('ENTRA ALLA BASE|ENTER.*BASE'))await tap(splash);
  const end=Date.now()+120000;while(Date.now()<end){if(await touchRect('.pull-grip[aria-expanded]'))return;const input=await rect('input[type="text"]:not([hidden]),input:not([type]):not([hidden])');if(input){await tap(input);await send('Input.insertText',{text:'Collaudo QA Hangar R125'});const c=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(c)await tap(c);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(350);}
  throw Error('Home map handle not found');
 }
 async function dismissGreeting(){
  for(let n=0;n<6;n++){const q=await touchRect('dialog.fd-vignetta[open] button.jade-key,dialog[open][aria-label*="Arrivo"] button.jade-key');if(!q)break;await tap(q);await sleep(350);}
 }






 const section=process.env.TEST_SECTION||'arena',width=Number(process.env.R134_WIDTH||393),height=width===393?852:920;const rec={section,width,height,tests:[],findings:[],result:'FAIL'};
 const panelSelector='dialog[open],.kit40-detail,.r76-settings-tablet,.home-shop-upgrade-sheet,.r109-home-upgrade,.arena-room .r130-arena-info-sheet,.market-prism-confirm,.regional-market-resident-dialog,.mother-card-dialog,.r112-owned-catalog,.hangar-home-panel,.r127-crypt-gate[data-r127-guide=true],.r14-elite-confirm,.shg-residents .shg-bubble,.kit40-notice,.inv53-detail,.r93-detail,.live-choice-panel';
 const view=()=>ev(`(()=>{const sel=${JSON.stringify(panelSelector)},out=[];function scan(d,n=0){if(!d||n>4)return;const w=d.defaultView;if(!w)return;const visible=e=>{const r=e.getBoundingClientRect(),c=w.getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.display!=='none'&&!e.closest('[hidden],[inert],[aria-hidden=true]')};const style=e=>{const c=w.getComputedStyle(e);return{bg:c.backgroundImage,bgColor:c.backgroundColor,border:c.borderTopColor,radius:c.borderTopLeftRadius,color:c.color,font:c.fontFamily,shadow:c.boxShadow,transform:c.transform}};const desc=b=>({tag:b.tagName,cls:typeof b.className==='string'?b.className:b.className?.baseVal,text:(b.innerText||b.textContent||'').trim().slice(0,120),aria:b.getAttribute('aria-label'),title:b.title||'',data:{...b.dataset},disabled:!!b.disabled,style:style(b),visual:!!b.querySelector('img,canvas,video'),r:b.getBoundingClientRect().toJSON()});const buttons=[];function collect(root){for(const b of root.querySelectorAll('button,[role=button],input[type=range]'))if(visible(b)&&buttons.length<110)buttons.push(desc(b));for(const e of root.querySelectorAll('*'))if(e.shadowRoot)collect(e.shadowRoot)}collect(d);
 const panels=[...d.querySelectorAll(sel)].filter(visible).map(e=>({tag:e.tagName,cls:e.className,id:e.id,data:{...e.dataset},aria:e.getAttribute('aria-label'),text:e.innerText?.trim().slice(0,800),style:style(e),rect:e.getBoundingClientRect().toJSON(),buttons:[...e.querySelectorAll('button')].filter(visible).map(desc)}));const physical=[...d.querySelectorAll('.kit44-case,.kit37-case,.kit40-carousel,.kit40-machine-area,.r76-settings-tablet,.r76-settings-screen,.market-room,.market-walk,.arena-room,.arena-world-target,.crypt-room,.hangar-native-frame,.ledger,.stall-face,.arena-commands')].filter(visible).slice(0,20).map(e=>({cls:e.className,style:style(e),rect:e.getBoundingClientRect().toJSON(),tagged:[...e.querySelectorAll('button[data-r164-action]')].filter(b=>visible(b)&&!b.closest('dialog[open],.kit40-detail,.home-shop-upgrade-sheet,.regional-market-resident-dialog,.hangar-native-guide')).map(desc)}));
 out.push({url:d.URL,style:!!d.querySelector('link[data-r164-ui]'),bodyText:d.body?.innerText?.slice(0,800),panels,buttons,physical,canvas:[...d.querySelectorAll('canvas')].filter(visible).slice(0,10).map(c=>({class:c.className,px:[c.width,c.height],rect:c.getBoundingClientRect().toJSON()}))});for(const f of d.querySelectorAll('iframe'))try{if(visible(f))scan(f.contentDocument,n+1)}catch{}}scan(document);return out})()`);
 const brief=s=>s.map(d=>({url:d.url,style:d.style,panels:d.panels.map(p=>({cls:p.cls,id:p.id,data:p.data,aria:p.aria,text:p.text,style:p.style,buttons:p.buttons.map(b=>({cls:b.cls,text:b.text,aria:b.aria,kind:b.data.r164Action,style:b.style,disabled:b.disabled}))})),buttons:d.buttons.map(b=>({cls:b.cls,text:b.text,aria:b.aria,title:b.title,kind:b.data.r164Action,disabled:b.disabled,visual:b.visual})),physical:d.physical.map(x=>({cls:x.cls,style:x.style,rect:x.rect,tagged:x.tagged.map(b=>({cls:b.cls,text:b.text,aria:b.aria,kind:b.data.r164Action}))})),canvas:d.canvas}));
 async function shot(label){const s=await view();rec.tests.push({label,screen:brief(s)});await capture(label);return s}
 const ledger=()=>ev(`(()=>{const r={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/eclissi|stage|village|helios/i.test(k))continue;let v;try{v=JSON.parse(localStorage.getItem(k))}catch{continue}function scan(o,p='',depth=0){if(depth>6||o==null||typeof o!=='object')return;for(const [a,b] of Object.entries(o)){const path=p? p+'.'+a:a;if(typeof b==='number'&&/credit|prism|prism[ai]|energia|energy|balance|wallet|repair|riparaz/i.test(a))r[k+':'+path]=b;else if(typeof b==='object'&&!Array.isArray(b))scan(b,path,depth+1)}}scan(v)}return r})()`);
 const diff=(a,b)=>Object.keys({...a,...b}).filter(k=>a[k]!==b[k]).map(k=>({key:k,before:a[k],after:b[k]}));
 async function tapChoice(label,sels,rx,ms=20000){const t=await wait(async()=>{for(const s of sels){const b=await touchRect(s);if(b)return b}return rx?await byText(rx):null},label,ms);await tap(t);await sleep(550);return t}
 async function safeCancel(){const c=await wait(async()=>await touchRect('dialog[open] button[data-r164-action=secondary],.kit40-detail button[aria-label*="Chiudi"],.kit40-detail button[aria-label*="Close"],dialog[open] button[aria-label*="Chiudi"],dialog[open] button[aria-label*="Close"]')||await byText('^Annulla$|^Cancel$|^Chiudi$|^Close$|^No$'),'actual cancel/close button',12000);await tap(c);await sleep(550);}
 async function dismissGuides(){for(let i=0;i<5;i++){const b=await touchRect('.hangar-native-guide button.jade-key,.regional-market-resident-dialog button.jade-key,.arena-attendant-dialog button,.r131-workshop-guide button.jade-key')||await byText('^Continua$|^Continue$|^Ho capito$|^Got it$|^Ok$');if(!b)break;await tap(b);await sleep(350)}}
 async function homeBuilding(role,inside,dismiss=true){await closeMapIfOpen();const plots=await waitHomeProjection();rec.plots=plots;const patterns={arena:/arena/i,shop:/shop|market|negozio|mercato/i,hangar:/hangar|officina/i,crypt:/museum/i,library:/command/i};const actual=plots.find(p=>patterns[role].test(p.id));assert(actual,'Home actual projected plot '+role+' missing');await enterHomeBuilding(actual.id,inside);await sleep(550);await shot('01-'+role+'-entered');if(dismiss)await dismissGuides();return actual.id;}
 async function observePanel(label,selector){const s=await wait(async()=>{const v=await view();const p=v.flatMap(d=>d.panels).find(p=>selector.test((p.cls||'')+' '+(p.aria||'')+' '+(p.id||'')+' '+JSON.stringify(p.data||{})+' '+(p.text||'')));return p||null},label+' opened',16000);const standard=s.style.bg.includes('40, 64, 61')&&s.style.border==='rgb(174, 151, 103)'&&s.style.radius==='12px';const act=s.buttons.filter(b=>/[\p{L}]{2,}/u.test(b.text)&&!b.visual);const missed=act.filter(b=>!b.data.r164Action||b.style.radius!=='22px'||!b.style.bg.includes('radial-gradient')).map(b=>({cls:b.cls,text:b.text,tag:b.data.r164Action,radius:b.style.radius,bg:b.style.bg}));rec.findings.push({label,klass:s.cls,panelStandard:standard,panelStyle:s.style,missedTextButtons:missed});await shot(label);return s}
 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:2,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});await boot();await closeMapIfOpen();await shot('00-home');
 if(section==='arena'){
  await homeBuilding('arena','.arena-room');
  await tapChoice('Arena Information',['.arena-room button[aria-label*="Info"]','.arena-room button[title*="Info"]','.arena-room .arena-actions button[aria-label*="Inform"]'],'^Info$|^Informazioni$|^Information$');
  await observePanel('02-arena-info',/r130Info|r126Guide|r130-arena-info|arena-info|Arena information|Info arena|Arena attendant|Assistente arena|Normal PvP/i);assert(rec.findings.at(-1).panelStandard,'V3 arena Info panel standard');await safeCancel();await shot('03-arena-info-closed');
  let v=await view();assert(v.flatMap(d=>d.physical).filter(p=>p.cls.includes('arena-room')).every(p=>p.tagged.every(b=>!['Info','Enter','Entra','Gioca'].includes(b.text))),'Arena actual gameplay controls retagged');
  await tapChoice('Arena Information again',['.arena-room button[aria-label*="Info"]','.arena-room button[title*="Info"]'],'^Info$|^Informazioni$|^Information$');
  await observePanel('04-arena-info-again',/r130Info|r126Guide|r130-arena-info|arena-info|Arena information|Info arena|Arena attendant|Assistente arena|Normal PvP|Rules/i);assert(rec.findings.at(-1).panelStandard,'V3 second arena information panel standard');await safeCancel();
 }else if(section==='shop'){
  await homeBuilding('shop','.market-room');await tapChoice('Packs counter',['.market-room [data-stall="packs"]'],'^Pacchetti$|^Packs$');await shot('02-pack-counter');await dismissGuides();
  const chooser=await view();rec.packControls=brief(chooser);await shot('03-pack-choices');
  // Select an offer only; never press the final purchase confirmation.
  const before=await ledger();await tapChoice('Pack offer quote',['.market-room .ledger button.offer','.market-room .ledger button[data-offer]','.market-room .ledger .offer button','.market-room .ledger button[aria-label*="Acquista"]','.market-room .ledger button[aria-label*="Buy"]'],'^Acquista$|^Buy$|^Compra$|^Purchase$');
  await observePanel('04-shop-confirm',/market-prism-confirm|r112-shop-quote|conferma|confirm/i);assert(rec.findings.at(-1).panelStandard,'V3 shop quote canonical');await safeCancel();const changed=diff(before,await ledger());rec.ledgerDiff=changed;assert(!changed.length,'resource change on canceled quote '+JSON.stringify(changed));await shot('05-shop-cancelled');
 }else if(section==='hangar'){
  await homeBuilding('hangar','.owned-hangar,.workshop-room,.hangar-native-frame,.bay-cell',false);
  const initial=await wait(()=>rect('.shg-residents[data-room=hangar] .shg-bubble'),'Hangar completed pedestal ingress and guide',35000).catch(()=>null);
  if(!initial){await tapChoice('actual Hangar guide',['.hangar-native-guide','button[aria-label*="Parla con Tessa"]'],null);await wait(()=>rect('.shg-residents[data-room=hangar] .shg-bubble'),'Hangar valid guide popup',20000);}
  await observePanel('02-hangar-guide',/shg-bubble/);assert(rec.findings.at(-1).panelStandard,'V3 Hangar guide panel standard');
  const g=await touchRect('.shg-residents .shg-bubble button.shg-skip');assert(g,'native skip guide');await tap(g);await sleep(550);
  await shot('03-hangar-bay');
  const v=await view();const available=await touchRect('.owned-hangar button[aria-label*="Ripara"],.workshop-room button[aria-label*="Ripara"],.bay-cell button[aria-label*="Ripara"],.bay-cell button[aria-label*="Repair"]')||await byText('^Ripara$|^Repair$|^Migliora$|^Upgrade$');
  if(available){const before=await ledger();await tap(available);await sleep(650);const p=await observePanel('03-hangar-quote',/repair|ripara|upgrade|miglior|quote|confirm|stage-prism/i).catch(e=>{rec.findings.push({label:'03-hangar-quote',unverified:String(e)});return null});if(p){await safeCancel();rec.ledgerDiff=diff(before,await ledger());assert(!rec.ledgerDiff.length,'resource change after hangar cancel');}await shot('04-hangar-closed');}
  else rec.findings.push({label:'Hangar repair/upgrade',unverified:'No damaged machine or enabled upgrade in fresh fixture. No fake damage or spending.'});
 }else if(section==='crypt'){
  await homeBuilding('crypt','.r127-crypt-gate-wrap,.crypt-room,.crypt-lab,.exploration-crypt-door,.crypt-tools,.crypt-look',false);await shot('02-crypt-door');
  if(await rect('.r127-crypt-gate[data-r127-guide=false]')){
    await tapChoice('Iva guide',['.r127-crypt-gate footer button:not([disabled])'],'^Parla con Iva$');
    await observePanel('03-crypt-iva-guide',/r127-crypt-gate|Iva, custode della Cripta/);
    await tapChoice('Return to physical door',['.r127-crypt-iva-dialog button'],'^Avvicinati alla porta$');
    await wait(()=>rect('.r127-door-scene[data-r127-door-loaded=true]'),'loaded physical door',45000);
    for(let i=0;i<10;i++){let b=await wait(()=>touchRect('.r127-door-socket[data-r127-inserted=false]:not([disabled])'),'gem slot '+i,12000);await tap(b);await sleep(850);}
    await shot('04-crypt-gems-seated');
    await tapChoice('Enter physical Crypt',[],'^Entra
    await wait(()=>rect('.crypt-room,.crypt-lab,.crypt-tools,.crypt-look,.crypt-orbit,.crypt-stage'),'real Crypt interior',45000);await shot('05-crypt-room');
  }
  const avail=await byText('^Restaura$|^Restore$|^Migliora$|^Upgrade$');
  if(avail){const before=await ledger();await tap(avail);await sleep(650);const p=await observePanel('03-crypt-quote',/restore|restaur|upgrade|miglior|quote|confirm|stage-prism/i).catch(e=>{rec.findings.push({label:'03-crypt-quote',unverified:String(e)});return null});if(p){await safeCancel();rec.ledgerDiff=diff(before,await ledger());assert(!rec.ledgerDiff.length,'resource change after crypt cancel');}await shot('04-crypt-closed');}else rec.findings.push({label:'Crypt restoration',unverified:'No enabled restore button in trial fixture'});
 }else if(section==='asset-settings'){
  await tapChoice('Assetto HUD',['.collaudo2040-zaino,#filo-dotazione','button[aria-label="Loadout"]','button[aria-label="Assetto"]'],'^Assetto$|^Loadout$');
  await wait(()=>rect('.kit44-case,.kit37-case,.kit40-machine-area'),'actual physical case',30000);await shot('01-asset-case');
  if(!(await touchRect('.kit40-info-top'))){const machine=await touchRect('.kit40-machine-area .kit40-slot:not([disabled]),.kit40-machine-picture[tabindex],.kit40-slide-current');if(machine){await tap(machine);await sleep(550);}}
  await tapChoice('Machine Info',['.kit40-info-top','.kit40-machine-area button[aria-label*="Info"]','.kit40-side-actions button[aria-label*="Info"]'],'^Info$|^Information$');await observePanel('02-asset-machine-info',/kit40-detail|mother-card-dialog|machine information/i);assert(rec.findings.at(-1).panelStandard,'V3 actual Assetto detail standard');const close=await wait(()=>touchRect('.kit40-detail button[aria-label="Chiudi dettagli"],.kit40-detail header button'),'physical modal close icon',16000);await tap(close);await wait(async()=>!(await rect('.kit40-detail')),'actual detail closed',10000);await shot('03-asset-info-closed');const v=await view();assert(v.flatMap(d=>d.physical).filter(p=>p.cls.includes('kit40-machine-area')||p.cls.includes('kit37-case')).every(p=>!p.tagged.some(b=>/kit40-info-top|kit40-repair-action/.test(b.cls))),'approved outer Assetto command restyled');
  // Settings is a physical tablet; do not restyle its sliders or change any values.
  const settings=await touchRect('.helios-settings,button[aria-label="Settings"],button[aria-label="Impostazioni"]');if(!settings){rec.findings.push({label:'Settings',unverified:'Physical case overlays HUD; close gesture needed; independent settings job recommended'});}else{await tap(settings);await wait(()=>rect('.r76-settings-tablet'),'actual physical settings tablet',18000);await shot('04-settings-tablet');}
 }else if(section==='library'){
  await homeBuilding('library','.library-return,.library-room,.shg-residents[data-room=album]',false);
  if(!(await rect('.shg-residents .shg-bubble'))){const g=await touchRect('.shg-resident,button[aria-label*="Mira"]');if(g){await tap(g);await sleep(550);}}
  await observePanel('02-library-guide',/shg-bubble|Mira|Bibliotecaria/i);assert(rec.findings.at(-1).panelStandard,'V3 library guide panel standard');const x=await touchRect('.shg-residents .shg-bubble button.shg-skip');if(x)await tap(x);await shot('03-library-guide-closed');
 }else if(section==='settings'){
  await tapChoice('Settings HUD',['.helios-settings,button[aria-label="Settings"],button[aria-label="Impostazioni"]'],'^Settings$|^Impostazioni$');await wait(()=>rect('.r76-settings-tablet'),'actual physical settings tablet',20000);await shot('01-settings-tablet');
 }
 rec.result='PASS';
 }catch(e){rec.failure=String(e);const v=await view().catch(()=>[]);rec.diagnostics=brief(v);await capture('failure').catch(()=>{});}
 finally{
 rec.errors=errors;rec.proxyFailures=proxyFailures;if(errors.length)rec.result='FAIL';
 const ps=rec.tests.map(t=>({label:t.label,panels:t.screen.flatMap(x=>x.panels.map(p=>({cls:p.cls,data:p.data,aria:p.aria,text:p.text,style:p.style,buttons:p.buttons.map(b=>({cls:b.cls,text:b.text,aria:b.aria,kind:b.kind,radius:b.style.radius}))}))),physical:t.screen.flatMap(x=>x.physical.map(p=>({cls:p.cls,tagged:p.tagged})))}));
 const diag=rec.diagnostics?.map(d=>({url:d.url,panels:d.panels?.map(p=>({cls:p.cls,text:p.text})),buttons:d.buttons?.map(b=>({cls:b.cls,text:b.text,aria:b.aria,disabled:b.disabled}))}));
 console.log('R164 Home audit result',JSON.stringify({section,width,height,result:rec.result,failure:rec.failure,findings:rec.findings,ledgerDiff:rec.ledgerDiff,plots:rec.plots?.map(p=>p.id),panels:ps,diag,errors:rec.errors}));
 writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }
}finally{socket?.close();proc.kill();server.close();}
,25000);
    await wait(()=>rect('.crypt-room,.crypt-lab,.crypt-tools,.crypt-look,.crypt-orbit,.crypt-stage'),'real Crypt interior',45000);await shot('05-crypt-room');
  }
  const avail=await byText('^Restaura$|^Restore$|^Migliora$|^Upgrade$');
  if(avail){const before=await ledger();await tap(avail);await sleep(650);const p=await observePanel('03-crypt-quote',/restore|restaur|upgrade|miglior|quote|confirm|stage-prism/i).catch(e=>{rec.findings.push({label:'03-crypt-quote',unverified:String(e)});return null});if(p){await safeCancel();rec.ledgerDiff=diff(before,await ledger());assert(!rec.ledgerDiff.length,'resource change after crypt cancel');}await shot('04-crypt-closed');}else rec.findings.push({label:'Crypt restoration',unverified:'No enabled restore button in trial fixture'});
 }else if(section==='asset-settings'){
  await tapChoice('Assetto HUD',['.collaudo2040-zaino,#filo-dotazione','button[aria-label="Loadout"]','button[aria-label="Assetto"]'],'^Assetto$|^Loadout$');
  await wait(()=>rect('.kit44-case,.kit37-case,.kit40-machine-area'),'actual physical case',30000);await shot('01-asset-case');
  if(!(await touchRect('.kit40-info-top'))){const machine=await touchRect('.kit40-machine-area .kit40-slot:not([disabled]),.kit40-machine-picture[tabindex],.kit40-slide-current');if(machine){await tap(machine);await sleep(550);}}
  await tapChoice('Machine Info',['.kit40-info-top','.kit40-machine-area button[aria-label*="Info"]','.kit40-side-actions button[aria-label*="Info"]'],'^Info$|^Information$');await observePanel('02-asset-machine-info',/kit40-detail|mother-card-dialog|machine information/i);assert(rec.findings.at(-1).panelStandard,'V3 actual Assetto detail standard');const close=await wait(()=>touchRect('.kit40-detail button[aria-label="Chiudi dettagli"],.kit40-detail header button'),'physical modal close icon',16000);await tap(close);await wait(async()=>!(await rect('.kit40-detail')),'actual detail closed',10000);await shot('03-asset-info-closed');const v=await view();assert(v.flatMap(d=>d.physical).filter(p=>p.cls.includes('kit40-machine-area')||p.cls.includes('kit37-case')).every(p=>!p.tagged.some(b=>/kit40-info-top|kit40-repair-action/.test(b.cls))),'approved outer Assetto command restyled');
  // Settings is a physical tablet; do not restyle its sliders or change any values.
  const settings=await touchRect('.helios-settings,button[aria-label="Settings"],button[aria-label="Impostazioni"]');if(!settings){rec.findings.push({label:'Settings',unverified:'Physical case overlays HUD; close gesture needed; independent settings job recommended'});}else{await tap(settings);await wait(()=>rect('.r76-settings-tablet'),'actual physical settings tablet',18000);await shot('04-settings-tablet');}
 }else if(section==='library'){
  await homeBuilding('library','.library-return,.library-room,.shg-residents[data-room=album]',false);
  if(!(await rect('.shg-residents .shg-bubble'))){const g=await touchRect('.shg-resident,button[aria-label*="Mira"]');if(g){await tap(g);await sleep(550);}}
  await observePanel('02-library-guide',/shg-bubble|Mira|Bibliotecaria/i);assert(rec.findings.at(-1).panelStandard,'V3 library guide panel standard');const x=await touchRect('.shg-residents .shg-bubble button.shg-skip');if(x)await tap(x);await shot('03-library-guide-closed');
 }else if(section==='settings'){
  await tapChoice('Settings HUD',['.helios-settings,button[aria-label="Settings"],button[aria-label="Impostazioni"]'],'^Settings$|^Impostazioni$');await wait(()=>rect('.r76-settings-tablet'),'actual physical settings tablet',20000);await shot('01-settings-tablet');
 }
 rec.result='PASS';
 }catch(e){rec.failure=String(e);const v=await view().catch(()=>[]);rec.diagnostics=brief(v);await capture('failure').catch(()=>{});}
 finally{
 rec.errors=errors;rec.proxyFailures=proxyFailures;if(errors.length)rec.result='FAIL';
 const ps=rec.tests.map(t=>({label:t.label,panels:t.screen.flatMap(x=>x.panels.map(p=>({cls:p.cls,data:p.data,aria:p.aria,text:p.text,style:p.style,buttons:p.buttons.map(b=>({cls:b.cls,text:b.text,aria:b.aria,kind:b.kind,radius:b.style.radius}))}))),physical:t.screen.flatMap(x=>x.physical.map(p=>({cls:p.cls,tagged:p.tagged})))}));
 const diag=rec.diagnostics?.map(d=>({url:d.url,panels:d.panels?.map(p=>({cls:p.cls,text:p.text})),buttons:d.buttons?.map(b=>({cls:b.cls,text:b.text,aria:b.aria,disabled:b.disabled}))}));
 console.log('R164 Home audit result',JSON.stringify({section,width,height,result:rec.result,failure:rec.failure,findings:rec.findings,ledgerDiff:rec.ledgerDiff,plots:rec.plots?.map(p=>p.id),panels:ps,diag,errors:rec.errors}));
 writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }
}finally{socket?.close();proc.kill();server.close();}
