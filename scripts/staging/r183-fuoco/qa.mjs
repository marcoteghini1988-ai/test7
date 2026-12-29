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
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[],loaderErrors=[],cast=[],recording=false;const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const t=setTimeout(()=>{if(inf.delete(id))reject(Error('CDP_TIMEOUT '+method));},20000);inf.set(id,{resolve:x=>{clearTimeout(t);resolve(x)},reject:e=>{clearTimeout(t);reject(e)}});socket.send(JSON.stringify({id,method,params}));});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Page.screencastFrame'){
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
 }const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:68});writeFileSync(join(out,name+'.jpg'),Buffer.from(shot.data,'base64'));if(/^00-|^01-|settled/.test(name))console.log('R183_SCREEN_'+name+' '+shot.data);};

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
   const point=await wait(()=>cityCode(city,'(()=>{const e=d.querySelector('+JSON.stringify(sel)+');if(!e?.complete||!e.naturalWidth)return null;const fr=f.getBoundingClientRect(),r=e.getBoundingClientRect(),c=d.createElement("canvas");c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext("2d");g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(w.innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(w.innerHeight-2,r.bottom);y+=4){if(d.elementFromPoint(x,y)?.closest("button"))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const px=fr.x+x*fr.width/f.offsetWidth,py=fr.y+y*fr.height/f.offsetHeight;if(document.elementFromPoint(px,py)!==f)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x:px,y:py,dist};}return best})()'),'opaque native '+id,120000);await tap(point);await sleep(750);if(!(await touchRect('button.enter'))){console.log('Native opaque selection did not activate; exact building accessibility action');await cityCode(city,"(()=>{const b=[...d.querySelectorAll('#scelte-accessibili button.accesso')].find(e=>e.textContent.includes('Stanza delle decisioni'));if(!b)return false;b.click();return true})()");await sleep(450);}
  }else {await safeTap(sel,120000);await sleep(650);if(!(await touchRect('button.enter'))){const ok=await cityCode(city,'(()=>{const b=d.querySelector('+JSON.stringify(sel)+');if(!b)return false;b.click();return true})()');assert.ok(ok,'exact native building selection fallback');await sleep(800);}}
  await sleep(400);await safeTap('button.enter',30000);
 }




 const city=process.env.TEST_CITY||'metallo';
 const cfg={fulmine:['.fd-room','.fd-hatch','recupero','.fd-cellar-stairs-r7','eclissi.collaudo.fulmine.decisioni.amici.v1',3,true],luce:['.lsc-room','.lsc-hatch','salvage','.lsc-cellar-stairs','eclissi.collaudo.luce.decisioni.amici.v1',3,true],acqua:['.rimessa-acqua','.rai-barca','salvage','.rai-barca','eclissi.collaudo.acqua.rimessa.v1',3],ombra:['.ombra-custode','.oc-lift','salvage','.oc-lift','eclissi.collaudo.ombra.custode.v1',5],metallo:['.metallo-cantiere','.mc-lift','salvage','.mc-lift','eclissi.collaudo.metallo.cantiere.v1',5],ghiaccio:['.ghiaccio-turbine','.iturb-lift','salvage','.iturb-lift','eclissi.collaudo.ghiaccio.custode.v1',5],vento:['.vento-rimessa','.wr-lift','salvage','.wr-lift','eclissi.collaudo.vento.rimessa.v1',5],fuoco:['.fuoco-cantiere','.fc-lift','salvage','.fc-lift','eclissi.collaudo.fuoco.cantiere.v1',5],terra:['.terra-room','.tr-salvagegate','salvage','.tr-returnlift','eclissi.collaudo.terra.pozzo.v1',5],gravita:['.gravita-cantiere','.gvcs-lift','salvage','.gvcs-lift','eclissi.collaudo.gravita.cantiere.v1',5]}[city];const [room,go,building,back,key,count,session]=cfg;
 const code=expr=>cityCode(city,expr), tapText=async(re,ms=20000)=>tap(await wait(()=>byText(re),re,ms));
 const state=()=>code(`(()=>{const e=d.querySelector('${room}');if(!e)return null;const rewards=e.querySelector('.r156-fragment-rewards'),landing=e.querySelector('.oc-lower-scene,.mc-lower-scene,.fc-lower-scene,.gvcs-lower-scene,.iturb-lower-scene'),c=e.querySelector('.r8-ice-cab-journey canvas'),frame=e.querySelector('.tr-frame'),shaft=e.querySelector('.tr-shaft-r3'),p=e.querySelector('.tr-r176-departing'),a=e.querySelector('.tr-arrival-r3');return {rewards:rewards?{shown:!rewards.hidden,retained:rewards.dataset.r176Retained,frames:[...rewards.querySelectorAll('canvas')].map(q=>q.dataset.frame),allDisabled:[...rewards.querySelectorAll('button')].every(b=>b.disabled)}:null,landingOpacity:landing?+w.getComputedStyle(landing).opacity:null,ice:c?{shown:w.getComputedStyle(c).visibility!=='hidden',from:c.dataset.r176From,to:c.dataset.r176To}:null,terra:{from:p?.dataset.r176Pose,to:a?.dataset.r176Pose,coverage:shaft&&frame?(shaft.getBoundingClientRect().top+shaft.getBoundingClientRect().height*.7-frame.getBoundingClientRect().top)/frame.getBoundingClientRect().height:null},data:{...e.dataset},hatch:e.querySelector('.fc-hatch')?.getBoundingClientRect().toJSON(),letterFrames:[...e.querySelectorAll('.fc-r183-chest')].map(q=>q.dataset.frame),shaftProps:[...e.querySelectorAll('.fc-r183-shaft-props canvas')].map(q=>q.dataset.frame),shaftGem:!!e.querySelector('.fc-r183-shaft-gem'),visualReady:e.dataset.r171Ready,images:[...e.querySelectorAll('img')].filter(k=>{const r=k.getBoundingClientRect();return r.width*r.height>10000&&w.getComputedStyle(k).visibility!=='hidden'&&w.getComputedStyle(k).display!=='none'&&!k.closest('[hidden]')}).map(k=>({path:k.src.split('/').pop(),ready:k.complete&&k.naturalWidth>0})),canvases:[...e.querySelectorAll('canvas')].filter(c=>{const r=c.getBoundingClientRect();return r.width*r.height>10000&&!c.closest('[hidden]')}).map(c=>({class:c.className,frame:c.dataset.frame})),text:e.innerText.slice(0,600)};})()`);
 const arr=()=>ev("window.__r164arrivals||[]");
 const sampleTrace=async(label,action,done)=>{cast=[];recording=true;await send('Page.startScreencast',{format:'jpeg',quality:55,maxWidth:width,maxHeight:height,everyNthFrame:2});await action();const samples=[];let end=Date.now()+100000;while(Date.now()<end){const s=await state();samples.push(s);if(done(s))break;await sleep(450);}recording=false;await send('Page.stopScreencast');rec[label]={samples,cast:cast.map((x,i)=>({file:label+'-'+x.file,t:x.t}))};for(const x of cast){const {renameSync}=await import('node:fs');renameSync(join(out,x.file),join(out,label+'-'+x.file));}await capture(label+'-settled');return samples.at(-1);};
 async function drag(sel,axis){const r=await wait(()=>touchRect(sel),sel,30000);let start={x:r.x,y:r.y};await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...start,id:1}]});
 for(let i=1;i<=16;i++){const end=axis==='x'?{x:Math.min(width-8,start.x+i*8),y:start.y}:{x:start.x,y:Math.min(height-8,start.y+i*8)};await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...end,id:1}]});await sleep(25)}
 await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(600);if(await touchRect(sel))await safeTap(sel);}
 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:2,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await boot();console.log('boot ready');await mapToCity(city);console.log('map city ready',city);
 // Isolated fixture only pre-solves the previously native-tested R163 lock; no rewards credited or opened.
 await code(`(()=>{w.${session?'sessionStorage':'localStorage'}.setItem(${JSON.stringify(key)},JSON.stringify({code:'BCE',count:0,unlocked:false,open:true,islandChests:[false,false]}));w.localStorage.removeItem('eclissi.collaudo.fuoco.frammento-quarto.v1');return true;})()`);
 if(width===720&&['terra','ghiaccio'].includes(city))await code(`w.localStorage.setItem('eclissi.collaudo.${city}.frammento-quarto.v1','trovato')`);await cityBuilding(city,building);console.log('actual building entered',building);await wait(()=>state(),'actual regional room',60000);await wait(()=>touchRect('.fc-chest'),'native letter chests',60000);await capture('00-closed');rec.letterFrames=[];for(let i=1;i<=5;i++){await safeTap('.fc-footer .fc-action');await tapText('^Simula un amico · metti una moneta$');if([1,3,5].includes(i)){const n=[1,3,5].indexOf(i),frames=[];let end=Date.now()+25000;while(Date.now()<end){const f=await code("[...d.querySelectorAll('.fc-r183-chest')]["+n+"].dataset.frame");frames.push(f);if(f==='35')break;await sleep(130)}assert.equal(frames.at(-1),'35');rec.letterFrames.push([...new Set(frames)]);if(frames.length>4)assert(frames.some(x=>+x>0&&+x<35));}await tapText('^Torna alla sala$');await sleep(160)}await capture('00-opened');await safeTap('.fc-lock');await wait(()=>touchRect('.r163-wheel[data-index="0"]'),'physical combination lock',20000);for(let i=0;i<3;i++){await safeTap('.r163-wheel[data-index="'+i+'"]');await code("d.querySelectorAll('.r163-wheel')["+i+"].focus();true");await send('Input.dispatchKeyEvent',{type:'keyDown',key:['b','c','e'][i],text:['b','c','e'][i]});await send('Input.dispatchKeyEvent',{type:'keyUp',key:['b','c','e'][i]});await sleep(180)}await wait(()=>touchRect(go),'unlocked actual travel control',60000);await sleep(900);rec.upper=await state();await capture('00-upper');
 await ev("(()=>{window.__r164arrivals=[];window.addEventListener('eclissi:r80-reward-arrival',e=>window.__r164arrivals.push(e.detail));return true})()");
 const lower=x=>x&&(x.data.mode==='lower'||x.data.floor==='lower'||x.data.cellar==='open'||x.data.luogo==='isolotto');const upper=x=>x&&(x.data.mode==='upper'||x.data.floor==='upper'||x.data.r30Facing==='entrance'||x.data.luogo==='pontile');
 const travel=async(sel)=>{await safeTap(sel);if(city==='acqua'){const b=await wait(()=>touchRect('.rai-accelera'),'boat throttle',45000);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x,y:b.y,id:1}]});const end=Date.now()+100000;while(Date.now()<end){let q=await state();if(q?.data?.luogo!=='viaggio')break;await sleep(300)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}};
 console.log('upper settled',rec.upper);const ls=await sampleTrace('down',()=>travel(go),lower);assert(lower(ls),'no arrival at lower room');await wait(async()=>{const q=await state();return q?.rewards?.shown&&q.rewards.frames.every(x=>x==='0')},'actual lower props ready',20000);await sleep(200);await capture('01-lower');
 if(city!=='acqua'&&process.env.R172_REWARDS==='1'){
 await wait(()=>touchRect('.r156-fragment-chest[data-kind="prisms"]'),'actual reward lower',30000);await safeTap('.r156-fragment-chest[data-kind="prisms"]');await wait(()=>touchRect('.r156-reward-host .f1-done'),'prism receipt',15000);await capture('02-prisms');await safeTap('.r156-reward-host .f1-done');await wait(async()=> (await arr()).length===1,'actual inventory arrival',10000);
 await safeTap('.r156-fragment-chest[data-kind="pack"]');await wait(()=>touchRect('.r156-fragment-pack'),'element pack',15000);await safeTap('.r156-fragment-pack');await drag('.seal-pull','x');await drag('.tray-pull','y');await wait(()=>touchRect('.r156-five-receipt .f1-card'),'five cards',30000);rec.rarities=await code("[...d.querySelectorAll('.r156-five-receipt .f1-card')].map(b=>b.dataset.rarity)");assert.equal(rec.rarities.length,5);
 for(let i=0;i<5;i++){await safeTap('.r156-five-receipt .f1-card[data-girata="false"]');await sleep(100)}await capture('03-five-cards');await safeTap('.r156-five-receipt .f1-done');await wait(async()=> (await arr()).length===6,'actual Assetto five card arrivals',10000);rec.arrivals=await arr();assert.equal(rec.arrivals.filter(v=>v.kind==='assetto').length,5);
 }
 assert(rec.down.samples.some(q=>+q?.data?.hatchAngle>0&&+q?.data?.hatchAngle<95),'hinge sampled in motion');assert(rec.down.samples.some(q=>q?.shaftProps?.join(',')==='0,0'&&q.shaftGem),'real states carried during descent');await safeTap('.fc-gem');await wait(async()=> (await arr()).length===7,'fragment direct inventory flight',15000);assert.equal(await code("w.localStorage.getItem('eclissi.collaudo.fuoco.frammento-quarto.v1')"),'trovato');assert.equal((await arr()).filter(v=>v.kind==='inventory').length,2);rec.arrivals=await arr();await capture('04-fragment');console.log('lower settled',ls);const us=await sampleTrace('up',()=>travel(back),upper);assert(upper(us),'no return');assert(rec.up.samples.some(q=>q?.shaftProps?.join(',')==='35,35'&&!q.shaftGem),'real open states carried during ascent');
 const downFrames=rec.down.samples.filter(x=>x),upFrames=rec.up.samples.filter(x=>x);rec.retention={};const normalized=x=>String(x||'').split(',').sort().join(',');
 if(['ombra','metallo','fuoco','gravita'].includes(city)){
  const inspect=(samples,poses,label)=>{const a=samples.filter(q=>q.data?.mode==='moving');assert(a.length>0,label+' motion sampled');const retained=a.filter(q=>q.rewards?.retained==='true');assert(retained.length>0,label+' explicitly retained actual props');for(const q of retained){assert.equal(q.rewards.shown,true);assert.equal(q.rewards.allDisabled,true);assert.equal(q.rewards.frames.join(','),poses);}for(const q of a.filter(x=>x.landingOpacity>.02))assert(q.rewards?.shown,label+' no vanished lower props while scene visible');return retained.length;};rec.retention={down:inspect(downFrames,'0,0','outbound'),up:inspect(upFrames,'35,35','return')};
 }else if(city==='ghiaccio'){
  const d=downFrames.filter(q=>q.ice?.shown),u=upFrames.filter(q=>q.ice?.shown);assert(d.length&&u.length,'native Ice camera plates');for(const x of d){assert(x.ice.from.includes('35')&&x.ice.from.includes('letter'),'actual upper chests carried into camera');assert.equal(normalized(x.ice.to),width===720?'0,0':'0,0,img','real lower destination only');}for(const x of u){assert.equal(normalized(x.ice.from),width===720?'35,35':'35,35,img','actual opened lower props retained');assert(x.ice.to.includes('35')&&x.ice.to.includes('letter'),'actual upper destination preserved');}rec.retention={down:d.length,up:u.length};
 }else if(city==='terra'){
  const d=downFrames.filter(q=>q.terra?.coverage!==null),u=upFrames.filter(q=>q.terra?.coverage!==null);assert(d.length&&u.length,'shaft motion sampled');assert([...d,...u].every(q=>q.terra.coverage>=.71),'moving shaft fully overlaps fixed cage rail');assert(d.some(q=>q.terra.from?.includes('35')&&q.terra.from?.includes('letter')),'actual upper chest props remain registered');assert(d.some(q=>q.terra.to===(width===720?'0,0':'0,0,img')),'actual incoming lower props');assert(u.some(q=>normalized(q.terra.from)===(width===720?'35,35':'35,35,img')),'actual open chest props remain at departure');assert(u.some(q=>q.terra.to?.includes('35')&&q.terra.to?.includes('letter')),'upper real state arrives');rec.retention={down:d.length,up:u.length,minCoverage:Math.min(...[...d,...u].map(q=>q.terra.coverage))};
 }
 await travel(go);await wait(async()=>lower(await state()),'replay lower arrival',100000);assert.equal(await code("d.querySelector('.fc-gem').hidden"),true);await safeTap('.r156-fragment-chest[data-kind="prisms"]');await wait(()=>touchRect('.r156-reward-host .f1-done'),'prism replay receipt',30000);assert.equal(await code("d.querySelector('.r156-prism-receipt').dataset.r80Delivery"),'replay');await safeTap('.r156-reward-host .f1-done');await safeTap('.r156-fragment-chest[data-kind="pack"]');await wait(()=>touchRect('.r156-fragment-pack'),'replay pack',30000);await safeTap('.r156-fragment-pack');await drag('.seal-pull','x');await drag('.tray-pull','y');await wait(()=>touchRect('.r156-five-receipt .f1-card'),'five replay cards',30000);assert.equal(await code("d.querySelector('.r156-five-receipt').dataset.r80Delivery"),'replay');for(let i=0;i<5;i++){await safeTap('.r156-five-receipt .f1-card[data-girata="false"]');await sleep(100)}await safeTap('.r156-five-receipt .f1-done');await sleep(1700);assert.equal((await arr()).filter(x=>!x.preview).length,7,'no duplicate earned reward flights on replay');rec.replayArrivals=(await arr()).filter(x=>x.preview).length;rec.replay='PASS';rec.result='PASS';assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(proxyFailures.length,0,JSON.stringify(proxyFailures));rec.proxyFailures=proxyFailures;
 }catch(e){rec.failure=String(e);rec.finalState=await state().catch(()=>null);console.error(String(e),JSON.stringify(await details()),'CHROME_STDERR',output.slice(-2200));await capture(width+'-failure').catch(()=>{});throw e}
 finally{rec.errors=errors;console.log('R176 registered props audit',JSON.stringify({city,result:rec.result,failure:rec.failure}));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));}
}finally{socket?.close();proc.kill();server.close();}
