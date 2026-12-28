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
  await safeTap(sel,35000);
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


 const room='dialog#loggia-delle-maree[open]',key='eclissi.campagna.chiave-cripta.v1',placeKey='eclissi.collaudo.acqua.loggia.v1';
 rec.steps=[];rec.flights=[];
 const ledgerRaw=()=>ev("localStorage.getItem("+JSON.stringify(key)+")");
 const snap=()=>cityCode('acqua',`(()=>{const r=d.querySelector('#loggia-delle-maree[open]');if(!r)return null;const p=r.querySelector('.loggia-canvas'),a=r.querySelector('.loggia-custode'),water=r.querySelector('.loggia-acqua'),through=r.querySelector('.loggia-passo'),bg=r.querySelector('.loggia-fondo'),ledger=w.EclissiAnelloCripta?.read?.();const R=e=>e?e.getBoundingClientRect().toJSON():null;const item=(sel)=>{const b=r.querySelector(sel),i=b?.querySelector('img');return b&&{hidden:b.hidden,disabled:b.disabled,rect:R(b),icon:R(i),src:i.src,loaded:i.complete&&i.naturalWidth>0,number:i.dataset.r140Clue,label:b.getAttribute('aria-label')}};return{data:{...r.dataset},canvas:R(p),water:{flow:water.dataset.afflusso,foam:water.dataset.schiuma},actor:{hidden:a.hidden,rect:R(a)},throughHidden:through.hidden,story:r.querySelector('.loggia-vignetta')?.hidden===false,treasureHidden:r.querySelector('.loggia-tesori')?.hidden,gem:item('.loggia-gem-button'),clue:item('.loggia-clue-button'),reviewHidden:r.querySelector('.loggia-review')?.hidden,caption:r.querySelector('.loggia-caption')?.textContent,oldModal:!!r.querySelector('.loggia-premio,.loggia-altare'),background:{src:bg.src,width:bg.naturalWidth,height:bg.naturalHeight},ledger:{gem:ledger?.fragments?.acqua===true,clue:ledger?.clues?.['anello-indizio-acqua']===true,official:w.EclissiAnelloCripta?.discoveredClue?.('acqua')},view:[w.innerWidth,w.innerHeight]}})()`);
 async function expect(sala,soglia,ms=20000){return wait(async()=>{const s=await snap();return s?.data?.sala===String(sala)&&s.data.soglia===soglia?s:null},'native Loggia sala '+sala+' '+soglia,ms)}
 async function mount(){await cityBuilding('acqua','landmark');await wait(()=>rect(room),'actual Loggia native entry',45000);await wait(async()=>{const s=await snap();return s?.background?.width>0?s:null},'actual Loggia art',35000);await sleep(450);}
 async function leave(){await safeTap(room+' .eclissi-room-return');await wait(async()=>!(await snap()),'actual exit from Loggia');await sleep(500);}
 async function listen(){
  await ev(`(()=>{const w=document.querySelector('iframe[data-territorio=acqua]')?.contentWindow;if(!w)return false;window.__r155arr=[];window.__r155sfx=[];window.__r155played=[];for(const z of [window,w]){z.addEventListener('eclissi:r80-reward-arrival',e=>window.__r155arr.push(e.detail));z.addEventListener('eclissi:r80-reward-sfx',e=>window.__r155sfx.push(e.detail));z.addEventListener('eclissi:r103-reward-played',e=>window.__r155played.push(e.detail));}return true})()`);
 }
 function physical(s){
  assert.equal(s.oldModal,false);assert.equal(s.treasureHidden,false);assert.equal(s.background.width,1254);assert.equal(s.background.height,1254);assert.equal(s.clue.number,'3');
  for(const item of [s.gem,s.clue]){if(item.hidden)continue;assert.ok(item.loaded,'official image decoded');assert.ok(item.rect.width>=44&&item.rect.height>=44,'touch target >44px');assert.ok(item.rect.left>=0&&item.rect.right<=s.view[0]&&item.rect.top>=0&&item.rect.bottom<=s.view[1],'objects in viewport');const plane=s.canvas.top+s.canvas.height*.5465;assert.ok(Math.abs(item.icon.bottom-plane)<4,'object physically sits at altar plane');}
  if(!s.gem.hidden&&!s.clue.hidden)assert.ok(s.gem.rect.right<s.clue.rect.left+1,'distinct non-overlapping physical hit targets');
 }
 async function pick(kind,preview=false){
  const before=await snap(),beforeCount=await ev('window.__r155arr.length'),beforeSfx=await ev('window.__r155sfx.length'),sel=room+' .loggia-'+(kind==='fragment'?'gem':'clue')+'-button:not([hidden])';
  await safeTap(sel);const flight=await wait(()=>ev(`(()=>{const d=${docExpr('acqua')};const items=[...document.querySelectorAll('.r80-reward-flight'),...d.querySelectorAll('.r80-reward-flight')].map(e=>({...e.dataset}));return items.length?items:null})()`),'official icon flight '+kind,3000);
  assert.equal(flight.length,1);assert.equal(flight[0].rewardKind,'inventory');assert.equal(flight[0].preview,String(preview));await capture(width+'-'+(preview?'preview-':'')+kind+'-flight');
  const arrival=await wait(()=>ev("window.__r155arr.length>"+beforeCount+"?window.__r155arr.at(-1):null"),'actual inventory arrival',5000);
  assert.equal(arrival.kind,'inventory');assert.equal(arrival.preview,preview);assert.ok(Math.hypot(arrival.x-arrival.targetX,arrival.y-arrival.targetY)<3);
  await sleep(420);const sfx=await ev("window.__r155sfx.slice("+beforeSfx+")");assert.ok(sfx.some(x=>x.name==='takeoff'),'official pickup sound');assert.ok(sfx.some(x=>x.name==='arrival'),'official landing sound');const after=await snap();
  if(!preview){assert.equal(after.ledger.gem,kind==='fragment'||before.ledger.gem,'gem only on its own tap');assert.equal(after.ledger.clue,kind==='clue'||before.ledger.clue,'clue only on its own tap');assert.equal(after.gem.hidden,after.ledger.gem);assert.equal(after.clue.hidden,after.ledger.clue);}
  else{assert.deepEqual(before.ledger,after.ledger,'visual replay does not grant another object');assert.equal(after[kind==='fragment'?'gem':'clue'].hidden,true);assert.equal(after.data.r155Preview,'true');}
  rec.flights.push({kind,preview,flight,arrival,sfx,played:await ev('window.__r155played'),after});await capture(width+'-'+(preview?'preview-':'')+kind+'-claimed');return after;
 }
 try{
  await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await boot();await mapToCity('acqua');
  // Fresh disposable profile only: clear the two relevant receipts and reset the three-room sequence. No fake victory, claims or inventory.
  const seeded=await cityCode('acqua',`(()=>{if(w.__eclissiStageStorage!==true)return false;const k=${JSON.stringify(key)},s=w.EclissiAnelloCripta?.read?.();if(!s||s.version!==1)return false;delete s.fragments.acqua;delete s.clues['anello-indizio-acqua'];w.localStorage.setItem(k,JSON.stringify(s));w.localStorage.setItem(${JSON.stringify(placeKey)},JSON.stringify({cleared:0}));return true})()`);assert.equal(seeded,true);
  await mount();await listen();
  for(let i=1;i<=3;i++){
   const before=await expect(i,'chiusa');assert.equal(before.data.r155Cleared,String(i-1));assert.equal(before.actor.hidden,false);assert.equal(before.treasureHidden,true);assert.equal(before.gem.hidden,true);assert.equal(before.clue.hidden,true);assert.equal(before.ledger.gem,false);assert.equal(before.ledger.clue,false);assert.equal(await touchRect(room+' .loggia-reward'),null);await capture(width+'-room-'+i+'-before');
   await safeTap(room+' .loggia-custode');await wait(async()=>{const s=await snap();return s?.story?s:null},'real guardian dialogue '+i);await capture(width+'-room-'+i+'-guardian');
   await safeTap(room+' .loggia-vignetta .loggia-btn:not(.loggia-alt)');const during=await expect(i,'drenaggio');assert.equal(during.treasureHidden,true);await sleep(600);await capture(width+'-room-'+i+'-draining');
   const after=await expect(i,'aperta',12000);assert.equal(after.data.r155Cleared,String(i));assert.equal(after.water.flow,'0.000');assert.equal(after.ledger.gem,false,'no auto grant');assert.equal(after.ledger.clue,false,'no auto grant');await capture(width+'-room-'+i+'-after');rec.steps.push({i,before,during,after});
   if(i<3){assert.equal(after.throughHidden,false);assert.equal(after.treasureHidden,true);await safeTap(room+' .loggia-passo:not([hidden])');await expect(i+1,'chiusa');}
   else{assert.equal(after.data.r155Reward,'premio');assert.equal(after.gem.hidden,false);assert.equal(after.clue.hidden,false);await sleep(550);physical(await snap());await capture(width+'-altar-both');}
  }
  assert.ok((await ev("window.__r155sfx")).some(x=>x.name==='reveal'),'official reveal sound');
  const first=width===393?'fragment':'clue',second=first==='fragment'?'clue':'fragment';await pick(first);const savedFirst=await ledgerRaw();
  await leave();await mount();let partial=await expect(3,'aperta');assert.equal(partial.gem.hidden,first==='fragment');assert.equal(partial.clue.hidden,first==='clue');assert.equal(await ledgerRaw(),savedFirst);physical(partial);rec.partialReentry=partial;await capture(width+'-partial-reentry');
  // Reload whole game between the two separate claims, then return via actual map/building.
  await leave();await boot();await mapToCity('acqua');await mount();await listen();partial=await expect(3,'aperta');assert.equal(partial.gem.hidden,first==='fragment');assert.equal(partial.clue.hidden,first==='clue');assert.equal(await ledgerRaw(),savedFirst);rec.partialReload=partial;await capture(width+'-partial-reload');await pick(second);
  const completed=await expect(3,'aperta');assert.equal(completed.data.r155Reward,'raccolto');assert.equal(completed.ledger.official.element,'acqua');assert.equal(completed.ledger.official.number,3);assert.equal(completed.gem.hidden,true);assert.equal(completed.clue.hidden,true);assert.equal(completed.reviewHidden,false);const reviewStyle=await cityCode('acqua',"(()=>{const e=d.querySelector('.loggia-review'),s=w.getComputedStyle(e);return {background:s.backgroundImage,border:s.borderTopColor,radius:s.borderTopLeftRadius,height:e.offsetHeight}})()");assert.match(reviewStyle.background,/radial-gradient/);assert.equal(reviewStyle.border,'rgb(221, 184, 120)');assert.equal(reviewStyle.radius,'26px');assert.ok(reviewStyle.height>=46);rec.reviewStyle=reviewStyle;const ledgerBefore=await ledgerRaw();rec.completed=completed;await capture(width+'-altar-empty');
  await safeTap(room+' .loggia-review:not([hidden])');let replay=await expect(3,'aperta');assert.equal(replay.data.r155Preview,'true');assert.equal(replay.gem.hidden,false);assert.equal(replay.clue.hidden,false);await sleep(520);await capture(width+'-altar-preview');await pick('clue',true);await pick('fragment',true);assert.equal(await ledgerRaw(),ledgerBefore,'exact real ledger not changed by replay');
  await leave();await boot();await mapToCity('acqua');await mount();let reopened=await expect(3,'aperta');assert.equal(reopened.gem.hidden,true);assert.equal(reopened.clue.hidden,true);assert.equal(reopened.data.r155Preview,'false');assert.equal(await ledgerRaw(),ledgerBefore);await leave();
  await boot();await safeTap('.kit53-inventory-trigger');await wait(()=>rect('.inv53-object-pocket'),'real inventory pocket',30000);await sleep(800);await capture(width+'-inventory-open');
  for(let n=0;n<5&&!await rect('.r140-object-full');n++){await ev("document.querySelector('.inv53-object-pocket').scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})");await sleep(600);const x=await wait(()=>touchRect('.inv53-object-pocket'),'actual pocket hit');await tap(x);await sleep(750);}
  await wait(()=>rect('.r140-object-full'),'actual full-screen objects',20000);
  await wait(()=>ev(`document.querySelector('[data-r140-number="3"][data-filled=true]')?.getAttribute('aria-label')==='Indizio 3 · Acqua'&&!!document.querySelector('[data-r140-kind=gem][data-r140-id=acqua][data-filled=true]')`),'actual inventory both receipts',30000);await capture(width+'-inventory-both');
  await ev(`document.querySelector('[data-r140-number="3"]').scrollIntoView({block:'center',behavior:'instant'})`);await sleep(450);await safeTap('[data-r140-number="3"]');await wait(()=>ev("document.querySelector('.r140-object-detail h3')?.textContent==='3 · Acqua'"),'actual official clue detail');await capture(width+'-inventory-clue-detail');
  rec.inventory=true;rec.result='PASS';assert.equal(errors.length,0,JSON.stringify(errors));rec.proxyFailures=proxyFailures;
 }catch(e){rec.failure=String(e);console.error(String(e),JSON.stringify(await details()));await capture(width+'-failure').catch(()=>{});throw e}
 finally{rec.errors=errors;console.log('R155 report',JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));}
}finally{socket?.close();proc.kill();server.close();}
