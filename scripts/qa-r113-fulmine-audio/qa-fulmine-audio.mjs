#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'qa-r112-audio'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const server=createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return;}const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';if(f==='qa-r112-cold.html'){res.setHeader('content-type','text/html');res.end(`<!doctype html><meta charset="utf-8"><script>window.__eclissiStageStorage=true</script><script defer src="r90-volume-output.js"></script><script defer src="soundscape-r81/runtime.js"></script><script defer src="r80-rewards/reward-fx.js"></script><body style="margin:30px"><button id="cold" style="width:220px;height:80px">Prova cue originale</button><button id="mute" style="width:220px;height:80px">Audio 0</button><script>window.addEventListener('DOMContentLoaded',()=>{window.coldEvents=[];window.addEventListener('eclissi:r103-reward-played',e=>coldEvents.push(e.detail.name));window.addEventListener('eclissi:r81-sfx',e=>coldEvents.push(e.detail.name));document.querySelector('#cold').onclick=()=>{const b=window.__eclissiR81Bus,o={};b.ensure();b.play({},'r92-building',()=>true);b.play(o,'r92-monitor-on',()=>true);b.release(o);const valid={};b.play(valid,'r92-shop-decks',()=>true);for(const n of ['seal-pull','seal','tray-pull','tray','deal','flip','reveal','takeoff','arrival'])window.EclissiRewardFx.play(n);};document.querySelector('#mute').onclick=()=>{localStorage.setItem('eclissi_volume_bgm','78');localStorage.setItem('eclissi_volume_sfx','0');window.dispatchEvent(new Event('eclissi:r90-volume'));window.__eclissiR81Bus.play({},'r92-building',()=>true);window.EclissiRewardFx.play('flip');};})</script></body>`);return;}let p=resolve(dir,f);if(!p.startsWith(dir+'/')){res.writeHead(404).end();return;}if(!existsSync(p))p=resolve(publicRoot,f);if(!existsSync(p)||!statSync(p).isFile()){res.writeHead(404).end();return;}res.setHeader('content-type',type[extname(p)]||'application/octet-stream');createReadStream(p).pipe(res);});await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;const baseURL=process.env.R112_PUBLIC_URL||'http://127.0.0.1:'+port+prefix+'index.html';const baseOrigin=new URL(baseURL).origin;
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'r112-audio-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[];const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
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
 async function waitHomeProjection(){try{return await wait(async()=>{const a=await projectedHome();if(!a)return null;await sleep(300);const b=await projectedHome();if(JSON.stringify(a)!==JSON.stringify(b))return null;await sleep(300);const c=await projectedHome();if(JSON.stringify(b)!==JSON.stringify(c))return null;return c;},'Home real qv projection/terrain ready',150000);}catch(e){console.error('Home projection diagnostics',await ev(`(()=>{const f=document.querySelector('iframe.approved-village-city'),d=f?.contentDocument;return{outerText:document.body?.innerText?.slice(0,1000),frameSrc:f?.src,frameInert:f?.inert,frameRect:f?.getBoundingClientRect()?.toJSON(),message:d?.querySelector('#message')?.textContent,plots:[...(d?.querySelectorAll('button[data-edificio-home]')||[])].map(b=>({id:b.dataset.edificioHome,left:b.style.left,top:b.style.top,image:b.querySelector('img')?.src,loaded:b.querySelector('img')?.complete,naturalWidth:b.querySelector('img')?.naturalWidth,rect:b.getBoundingClientRect().toJSON()}))}})()`));await capture('home-projection-timeout-'+Date.now());throw e}}
 async function enterHomeBuilding(id,inside){const sel='button[data-edificio-home="'+id+'"]';await closeMapIfOpen();const projection=await waitHomeProjection();console.log('Home projected plots',projection);await capture('home-'+id+'-before-touch-'+Date.now());const target=await wait(()=>touchRect(sel),'touchable visible '+sel,30000);console.log('Native building tap',id,target);await tap(target);await sleep(500);await capture('home-'+id+'-after-touch-'+Date.now());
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
  const end=Date.now()+55000;while(Date.now()<end){if(await touchRect('.pull-grip[aria-expanded]'))return;const input=await rect('input[type="text"]:not([hidden]),input:not([type]):not([hidden])');if(input){await tap(input);await send('Input.insertText',{text:'Collaudo QA Audio R112'});const c=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(c)await tap(c);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(350);}
  throw Error('Home map handle not found');
 }
 async function dismissGreeting(){
  for(let n=0;n<6;n++){const q=await touchRect('#fulmine-vignetta[open] .fd-azioni button:last-child');if(!q||!/^Entra in città$|^Torna in città$|^Continua$/i.test((q.text||q.aria||'').trim()))break;await tap(q);await sleep(350);}
 }
 const config={
  fulmine:[
   ['centrale','dialog.fc-room[open]','central','button[aria-label="Torna a Città Fulmine"]'],
   ['torre','dialog.tf-room[open]','tower','.tf-exit'],
   ['hangar','dialog.officina-urbana-staging[open],#inside:not([hidden])','workshop','#inside button#exit'],
   ['shop','dialog[open][aria-label="Mercato del territorio"]','shop','.market-room .eclissi-room-return,.market-room button[aria-label="Torna in città"]'],
   ['serrature','dialog.f1-room[open]','locks','.f1-return'],
   ['recupero','dialog.fd-room[open]','choices','.fd-exit'],
   ['arena','dialog.fa-room[open]','arena','.fa-exit']],
  luce:[
   ['landmark','dialog.specchi-room[open]','mirrors','.specchi-exit'],
   ['production','dialog.cgc-room[open],dialog.cdt-room[open]','central','.cgc-exit'],
   ['workshop','dialog.officina-urbana-staging[open],#inside:not([hidden])','workshop','#inside button#exit'],
   ['shop','dialog[open][aria-label="Mercato del territorio"]','shop','.market-room .eclissi-room-return,.market-room button[aria-label="Torna in città"]'],
   ['locks','dialog.f1-room[open]','locks','.f1-return'],
   ['salvage','dialog.lsc-room[open]','choices','.lsc-exit'],
   ['arena','dialog.fa-room[open]','arena','.fa-exit']]
 };
 async function goCity(city,force=false){
  if(!force&&!(await touchRect('.pull-grip[aria-expanded="true"]'))&&await ev(`(()=>{const f=${frameExpr(city)},r=f?.getBoundingClientRect();return !!f&&!f.closest('[inert],[hidden]')&&!!r?.width&&!!r?.height&&!!f.contentDocument?.querySelector(${JSON.stringify(city==='fulmine'?'#e-centrale':'button.edificio[data-edificio="production"]')})})()`))return;
  if(force||!(await touchRect('.pull-grip[aria-expanded]')))await boot();
  const ready=()=>ev(`(()=>{const f=${frameExpr(city)},r=f?.getBoundingClientRect();return !!f&&!f.closest('[inert],[hidden]')&&!!r?.width&&!!r?.height&&!!f.contentDocument?.querySelector(${JSON.stringify(city==='fulmine'?'#e-centrale':'button.edificio[data-edificio="production"]')})})()`);
  for(let turn=0;turn<5&&!await ready();turn++){
   if(await touchRect('.pull-grip[aria-expanded="false"]')){await safeTap('.pull-grip[aria-expanded="false"]');await sleep(900);}
   const map=await touchRect('.pull-grip[aria-expanded="true"]');if(!map){await sleep(1000);continue;}
   await sleep(900);
   const target=await touchRect('button.collaudo2040-hotspot[data-territorio="'+city+'"]');
   if(target){await tap(target);try{await wait(ready,'city click '+city,8000);break}catch(e){console.log('Retry city target '+city+' '+turn);}}
   await sleep(700);
  }
  await wait(ready,'actual city iframe '+city,35000);await sleep(1000);await dismissGreeting();
 }
 const bsel=(city,id)=>city==='fulmine'?'#e-'+id:'button.edificio[data-edificio="'+id+'"]';
 async function selectBuilding(city,id){
  const sel=bsel(city,id);
  const b=await wait(async()=>await touchRect(sel)||await rect(sel),'actual city artwork '+sel,18000);
  const selected=()=>ev(`(()=>{const e=${docExpr(city)}?.querySelector(${JSON.stringify(sel)});return e&&(e.getAttribute('aria-pressed')==='true'||e.dataset.inRilievo==='true')})()`);
  if(!await selected()){for(const p of [b,{x:b.x,y:b.y+b.h*.12},{x:b.x,y:b.y-b.h*.12},{x:b.x+b.w*.12,y:b.y}]){await tap(p);await sleep(300);if(await selected())break;}}
  if(!await selected())throw Error('Building not visually selected '+id);
 }
 const snap=()=>ev("window.__eclissiR81Bus?.snapshot?.()||null");
 const ntest=(label,fn)=>({label,fn});
 const results=[];
 const width=Number(process.env.R112_AUDIO_WIDTH||393),height=width===720?920:852;
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 async function check(label,fn){try{const result=await fn();results.push({label,status:'PASS',result});console.log(JSON.stringify(results.at(-1)));}catch(e){results.push({label,status:'FAIL',reason:String(e),snapshot:await snap().catch(()=>null),diagnostic:await details().catch(()=>null)});await capture('failure-'+results.length).catch(()=>{});console.error(label,String(e));}}

 // R113: the Tower is intentionally gated by encounter 9 before Soreno.
 // Exercise the stage's own one-star simulation UI, not a bypass or a real duel.
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});
 await check('actual Fulmine rain / Tower / dry thunder after isolated boss',async()=>{
   await goCity('fulmine',true);
   const win=frameExpr('fulmine')+'?.contentWindow';
   const ext=()=>ev('('+win+')?.__eclissiR98Exterior?.snapshot()');
   const tn=()=>ev('('+win+')?.__eclissiR80RoomAudio?.snapshot()');
   const state=()=>ev('('+win+')?.VolteraEconomia?.snapshot()');
   const modal=()=>ev('('+win+')?.document?.querySelector("#fulmine-vignetta[open]")?.innerText||""');
   const modalButton=async (expected,last=false)=>{
    const selector='#fulmine-vignetta[open] .fd-azioni button:'+(last?'last-child':'first-child');
    const r=await wait(async()=>await touchRect(selector)||await rect(selector),'actual vignette button '+expected,8000);
    assert(expected.test((r.text||r.aria||'').trim()),'unexpected vignette button: '+JSON.stringify(r));
    await tap(r);await sleep(250);
   };
   // Select the real building while it is gated and record the actual denial.
   // Native pointerdown/click in city unlocks the local audio context.
   const initial=await state();assert(initial&&!initial.boss,'fresh isolated city must be preboss');
   const tower=await wait(async()=>await touchRect('#e-torre')||await rect('#e-torre'),'native tower artwork coordinates',20000);
   for(const p of [tower,{x:tower.x,y:tower.y+tower.h*.12},{x:tower.x,y:tower.y-tower.h*.12},{x:tower.x+tower.w*.12,y:tower.y}]){await tap(p);await sleep(350);if(/Le scale sono chiuse/.test(await modal()))break;}
   const gated=await wait(async()=>{const t=await modal();return /Le scale sono chiuse/.test(t)?t:null},'Tower keeper intentional custody gate',9000);
   await capture('fulmine-tower-gated');
   assert(!initial.wins?.[9]?.stars,'fresh Tower gate already cleared unexpectedly');
   await modalButton(/^Sfida$/i);
   await wait(async()=>/Esito di prova/i.test(await modal()),'stage-only simulated duel UI',9000);
   // One star is enough to open the tower and does not complete the boss.
   await modalButton(/^1 stella$/i);
   await wait(async()=>/Risultato/i.test(await modal()),'native simulation result',9000);
   await capture('fulmine-keeper-result');
   await modalButton(/^Chiudi$/i,true);
   const keeper=await wait(async()=>{const s=await state();return s?.wins?.[9]?.stars===1&&s.boss===false?s:null},'encounter 9 one-star, boss unchanged',8000);
   // Now a legitimate touch selects Tower without the gate.
   await selectBuilding('fulmine','torre');
   const pre=await wait(async()=>{const x=await ext();return x?.state==='running'&&x.outdoor&&x.rain>0&&x.roof>0?x:null},'preboss rain native',16000);
   const preThunderBefore=(await tn())?.thunder??0;
   const preThunder=await wait(async()=>{const x=await tn();return x?.thunder>preThunderBefore?x:null},'actual preboss thunder',25000);
   await capture('fulmine-wet');
   await safeTap('button.enter,button#enter',10000);
   await wait(()=>rect('dialog.tf-room[open]'),'Tower room',23000);
   const indoor=await wait(async()=>{const x=await ext();return x&&x.outdoor===false&&x.rain===0&&x.roof===0&&x.env===0?x:null},'rain exact zero in Tower',5000);
   const indoorThunderBefore=(await tn())?.thunder??0;
   await sleep(3500);
   const indoorThunderAfter=await tn();
   assert.equal(indoorThunderAfter?.thunder,indoorThunderBefore,'unexpected new outdoor thunder in Tower');
   assert.equal(indoorThunderAfter?.active,0,'old thunder still active in Tower');
   await capture('fulmine-tower-quiet');
   // The first-floor keeper sometimes displays an informational speech.
   if(!await touchRect('.tf-exit')){
     const close=await byText('^Continua$|^Chiudi$|^Torna al villaggio$');
     if(close)await tap(close);
   }
   await safeTap('.tf-exit',12000);
   const outsideAgain=await wait(async()=>{const x=await ext();return x?.outdoor&&x.rain>0?x:null},'rain returned outside',10000);
   // Isolate progression preparation to this fresh ephemeral profile; all nine
   // custodians + boss are simulated using official stage helper, not gameplay.
   const fixture=await ev(`(()=>{const w=${win},v=w?.VolteraEconomia;if(w?.__eclissiStageStorage!==true||!v?.simulate||!v?.snapshot)return {ok:false};for(let i=1;i<=8;i++)v.simulate(i,1);const b=v.simulate('boss'),s=v.snapshot();return{ok:s.boss===true,wins:Object.keys(s.wins).length,result:b}})()`);
   assert(fixture.ok&&fixture.wins===9,'isolated boss fixture unavailable');
   const afterModal=await modal();if(afterModal&&/Dopo Soreno/i.test(afterModal))await modalButton(/^Torna in città$/i,true);
   const dry=await wait(async()=>{const x=await ext();return x?.outdoor&&x.rain===0&&x.roof===0?x:null},'postboss rain exact zero',16000);
   const before=(await tn())?.thunder??0;
   const thunder=await wait(async()=>{const x=await tn();return x?.thunder>before?x:null},'actual dry thunder after boss',30000);
   const dryDuringThunder=await ext();assert.equal(dryDuringThunder.rain,0);assert.equal(dryDuringThunder.roof,0);
   await capture('fulmine-dry');return{gate:gated,nativeKeeper:{wins:keeper.wins,boss:keeper.boss},pre,preThunderBefore,preThunder,indoor,indoorThunderBefore,indoorThunderAfter,outsideAgain,dry,fixture,thunderBefore:before,thunder,dryDuringThunder}
 });
 writeFileSync(join(out,'report.json'),JSON.stringify({result:results.every(x=>x.status==='PASS')?'PASS':'PARTIAL',width,height,actualBrowser:'Headless Chromium, native WebAudio starts, not human listening',results,errors,dialogs},null,2));
 if(results.some(x=>x.status!=='PASS'))process.exitCode=2;
}finally{socket?.close();proc.kill();server.close()}
