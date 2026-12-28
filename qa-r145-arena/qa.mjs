#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r107-arena-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R132_PIN;
const raw='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
const map=JSON.parse(readFileSync(join(dir,'asset-map.json'),'utf8')),cache=new Map();
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';
 if(f==='__qa-city.html'){const city=u.searchParams.get('city')||'fulmine';if(!/^[a-z]+$/.test(city)){res.writeHead(400).end();return}const route=city==='fulmine'?'fulmine/index.html?battaglie=ufficiali':'campagna/territorio.html?c='+city+'&battaglie=ufficiali';res.setHeader('content-type','text/html');res.end('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}iframe{display:block;width:100%;height:100%;border:0}</style><script>window.__qaBattles=[];addEventListener("message",e=>{if(e.origin!==location.origin||e.source!==document.querySelector("iframe")?.contentWindow)return;if(e.data?.type=== "campagna2040:richiesta-stato")e.source.postMessage({type:"campagna2040:stato-battaglie",status:{available:[1,2,3,4,5,6,7,8,9],won:[1,2,3,4,5,6,7,8,9],bossAvailable:true,bossDefeated:false}},location.origin);else window.__qaBattles.push(e.data)})</script><iframe src="'+route+'"></iframe>');return}
 const local=resolve(dir,f);if(local.startsWith(dir+'/')&&existsSync(local)&&statSync(local).isFile()){res.setHeader('content-type',map.paths[f]||type[extname(f)]||'application/octet-stream');createReadStream(local).pipe(res);return}
 const remote=map.shared[f]?.[0]||raw+f.split('/').map(encodeURIComponent).join('/'),mime=map.shared[f]?.[1]||map.paths[f]||type[extname(f)]||'application/octet-stream';
 let result=cache.get(f);if(!result){for(let n=0;n<5;n++)try{const rsp=await fetch(remote+(n?'?qa-retry='+n:''),{signal:AbortSignal.timeout(60000)});if(rsp.ok){result=Buffer.from(await rsp.arrayBuffer());cache.set(f,result);break;}if(rsp.status===404&&!map.paths[f]&&!map.shared[f])break;}catch(e){console.warn(f,String(e));}}
 if(!result){res.writeHead(404).end();return}res.setHeader('content-type',mime);res.end(result);
}catch(e){console.error(String(e));res.writeHead(500).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader',...(process.env.R145_CPU?['--disable-webgl']:[]),'--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'settings76-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[];const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 async function wait(fn,label,ms=20000){const t=Date.now();while(Date.now()-t<ms){try{const x=await fn();if(x)return x}catch{}await sleep(180)}throw Error('Missing '+label+': '+String(await ev('document.body?.innerText?.slice(0,2000)')))}
 const rect=sel=>ev(`(()=>{const sel=${JSON.stringify(sel)};function f(doc,dx=0,dy=0){for(const e of doc.querySelectorAll(sel)){const r=e.getBoundingClientRect();const cs=doc.defaultView.getComputedStyle(e);if(r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.disabled){return {x:r.x+r.width/2+dx,y:r.y+r.height/2+dy,w:r.width,h:r.height,text:e.textContent,aria:e.getAttribute('aria-label'),checked:e.getAttribute('aria-checked'),background:cs.backgroundColor}}}for(const fr of doc.querySelectorAll('iframe')){try{const r=fr.getBoundingClientRect();const a=f(fr.contentDocument,dx+r.x,dy+r.y);if(a)return a}catch{}}return null}return f(document)})()`);const byText=rx=>ev(`(()=>{const re=new RegExp(${JSON.stringify(rx)},'i');function f(doc,dx=0,dy=0){for(const e of doc.querySelectorAll('button')){const r=e.getBoundingClientRect(),cs=doc.defaultView.getComputedStyle(e);if(r.width&&r.height&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.disabled&&re.test((e.innerText||e.getAttribute('aria-label')||'').trim()))return {x:r.x+r.width/2+dx,y:r.y+r.height/2+dy,text:e.innerText}}for(const fr of doc.querySelectorAll('iframe')){try{const r=fr.getBoundingClientRect(),a=f(fr.contentDocument,dx+r.x,dy+r.y);if(a)return a}catch{}}return null}return f(document)})()`);
 const tap=async(r)=>{assert.ok(r);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});await sleep(75);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};const hit=async(sel)=>tap(await wait(()=>rect(sel),sel));const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));};
 await send('Page.enable');await send('Runtime.enable');const report=[];
 const cities=(process.env.R132_CITIES||'fulmine,luce,acqua,ombra,metallo,ghiaccio,vento,gravita,fuoco,terra').split(',');
 const fly=['acqua','ombra','metallo','ghiaccio','vento','gravita'];
 const sel='dialog.fa-room[open]';
 const state=()=>ev(`(()=>{const doc=document.querySelector('iframe')?.contentDocument||document,d=doc.querySelector('${sel}'),c=d?.querySelector('canvas[data-r107-models]'),f=d?.querySelector('.fa-orbit');const r=c?.getBoundingClientRect();return d?{phase:d.dataset.fase,field:f?.dataset.r132FieldCenter?JSON.parse(f.dataset.r132FieldCenter):null,view:{w:r?.width,h:r?.height},models:Number(c?.dataset.r107Models||0),center:Number(c?.dataset.r107GroupCenter||0),width:Number(c?.dataset.r107GroupWidth||0),ground:c?.dataset.r107Ground||'',ambient:f?.dataset.r143Ambient||'',ambientFrame:Number(f?.dataset.r143AmbientFrame||0),front:c?.dataset.r143Front==null?null:Number(c.dataset.r143Front),actorScale:Number(c?.dataset.r143ActorScale||0),proportions:c?.dataset.r144Proportions?JSON.parse(c.dataset.r144Proportions):null,rendered:c?.dataset.rendered==='true',visible:!!(r&&r.width>0&&r.height>0&&!c.closest('[hidden]')),renderer:c?.dataset.encounterRenderer||'webgl',speech:!!d.querySelector('.fa-speech:not([hidden])'),status:d.querySelector('.fa-status')?.textContent||'',motherBounds:c?.dataset.r145MotherBounds?JSON.parse(c.dataset.r145MotherBounds):null,yaw:Number(c?.dataset.r145Yaw||0),rain:f?.dataset.r145Rain||'',lightning:f?.dataset.r145Lightning||'',bossVisible:!!d.querySelector('.fa-boss-hit:not([hidden])')}:null;})()`);
 for(const [width,height] of [[393,852],[720,920]].filter(x=>!process.env.R132_WIDTH||x[0]===+process.env.R132_WIDTH))for(const city of cities){
  if(process.env.R107_ONE&&city!==process.env.R107_ONE)continue;
  const base=process.env.R107_PUBLIC_URL||'http://127.0.0.1:'+port+prefix+'index.html';const origin=new URL(base).origin;
  await send('Storage.clearDataForOrigin',{origin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  if(process.env.R107_PUBLIC_URL){await send('Page.navigate',{url:base});await wait(()=>ev('!!navigator.serviceWorker?.controller'),'public stage worker',45000);}
  await send('Page.navigate',{url:new URL('__qa-city.html?city='+city,base).href});
  let entry='native-city-bridge-fixture';
  const sprite=()=>ev(`(()=>{const fr=document.querySelector('iframe'),d=fr?.contentDocument;if(!d)return null;const e=d.querySelector('#e-arena,button[data-edificio="arena"]');if(!e)return null;const r=e.getBoundingClientRect(),hr=fr.getBoundingClientRect();if(!r.width||!r.height)return null;if(e.tagName==='IMG'){if(!e.complete||!e.naturalWidth)return null;const c=d.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext('2d');g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(d.defaultView.innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(d.defaultView.innerHeight-2,r.bottom);y+=4){if(d.elementFromPoint(x,y)?.closest('button'))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x:x+hr.x,y:y+hr.y,dist};}return best;}for(const fx of [.5,.2,.8,.35,.65])for(const fy of [.5,.2,.8,.35,.65]){const x=r.left+fx*r.width,y=r.top+fy*r.height;if(e.contains(d.elementFromPoint(x,y)))return{x:x+hr.x,y:y+hr.y};}return null})()`);
  const enter=()=>ev(`(()=>{const fr=document.querySelector('iframe'),d=fr?.contentDocument;if(!d)return null;const hr=fr.getBoundingClientRect();function locate(root){for(const e of root.querySelectorAll('button.enter')){const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&!e.hidden&&!e.disabled){let hit=root.elementFromPoint(x,y);if(e===hit||e.contains(hit))return{x:x+hr.x,y:y+hr.y}}}for(const host of root.querySelectorAll('*'))if(host.shadowRoot){const p=locate(host.shadowRoot);if(p)return p}return null}return locate(d)})()`);
  async function enterCityArena(){await tap(await wait(sprite,'opaque/clickable exterior '+city,45000));await tap(await wait(enter,'shadow-root native Entra '+city,20000));await wait(()=>rect(sel),'native arena '+city,40000)}
  await wait(()=>ev(`!!document.querySelector('iframe')?.contentDocument?.querySelector('#app')`),'city document');await sleep(800);const arrival=await byText('^Entra in città$|^Entra nella città$');if(arrival){await tap(arrival);await sleep(650);}await wait(sprite,'landmark loaded '+city,45000);if(city==='fulmine'){await sleep(600);await capture(city+'-'+width+'-exterior-prima');}
  await enterCityArena();
  async function phase(p){if((await state())?.phase===p)return;await hit(sel+' .arena-fasi-collaudo summary');await hit(sel+' button[data-arena-phase="'+p+'"]');await wait(async()=> (await state())?.phase===p,'phase '+p,15000);}
  await phase('prima');
  const ready=async()=>{let s=await state();return s?.rendered&&s.visible&&s.models===(city==='gravita'?1:2)&&(!process.env.R132_AFTER||s.field&&Math.abs(s.center-s.field.x/s.view.w)<.003)?s:null};
  let s=await wait(ready,'actual official GLB render '+city,120000);if(process.env.R132_AFTER==='1'){assert(s.field,'measured field center');assert(Math.abs(s.center-s.field.x/s.view.w)<.003,'official models aligned to measured field');assert(s.field.y>0&&s.field.y<s.view.h);assert(s.width>0&&s.width<=.721)}else assert.equal(s.center,.5);assert.equal(s.ground,fly.includes(city)?'airborne':'grounded');
  await capture(city+'-'+width+'-prima');
  if(process.env.R143_PATCH==='1'){
   const snap=()=>ev(`(()=>{const d=document.querySelector('iframe').contentDocument,f=d.querySelector('dialog.fa-room[open] .fa-orbit');const c=d.createElement('canvas');c.width=80;c.height=160;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(f,0,0,80,160);return Array.from(g.getImageData(0,0,80,160).data);})()`);
   const aa=await state(),a=await snap();await sleep(1150);const bb=await state(),b=await snap();
   assert(aa.ambient&&bb.ambientFrame>aa.ambientFrame,'ambient running only preboss '+JSON.stringify([aa,bb]));
   let diff=0,pixel=0;for(let i=0;i<a.length;i+=4){const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);if(d>2)pixel++;diff+=d;}
   assert(pixel>2&&diff>10,'material animation not visually changing '+JSON.stringify({pixel,diff,city}));
   assert(Math.abs(bb.front-(city==='fulmine'?-Math.PI/2:city==='metallo'?Math.PI:0))<.001,'canonical model front');
   assert(bb.actorScale>Math.min(width*.19,90),'human silhouette larger');
   if(process.env.R144_PATCH==='1'){const p=bb.proportions;assert(p?.mother?.width>0&&p.mother.height>0,'real machine bounds');assert(p.mother.width<=width*.57,'machine no longer dominates full viewport');if(city!=='gravita'){assert(p.boss?.height>0,'actual human bounds');assert(p.mother.width<=p.boss.height*1.65,'balanced machine width / boss height '+JSON.stringify(p));assert(p.mother.height<=p.boss.height*1.55,'balanced machine height / boss height '+JSON.stringify(p));}else assert(!p.boss,'no Gravity human');}

   s={...s,ambient:bb.ambient,ambientFrame:bb.ambientFrame,actorScale:bb.actorScale,front:bb.front,proportions:bb.proportions,pixel,diff};
   await capture(city+'-'+width+'-prima-ambient');
  }
  if(process.env.R145_PATCH==='1'){
   const initial=await state();
   assert(Math.abs(initial.field.y/initial.view.h-.75)<.005,'forefront ground anchor');
   assert(initial.motherBounds,'actual machine projected bounds');
   const boss0=await rect(sel+' .fa-boss-hit');
   const origin=()=>ev(`(()=>{const f=document.querySelector('iframe'),r=f.getBoundingClientRect(),c=f.contentDocument.querySelector('dialog.fa-room[open] canvas[data-r107-models]'),q=c.getBoundingClientRect();return{x:r.x+q.x,y:r.y+q.y};})()`);
   const swipe=async()=>{
    const a=await state(),b=a.motherBounds,o=await origin();
    const x=(b.left+b.right)/2+o.x,y=(b.top+b.bottom)/2+o.y;
    const dx=Math.min(width*.34,width-x-8);assert(dx>0);
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
    for(let i=1;i<=8;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/8,y,id:1}]});await sleep(26);}
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(process.env.R145_CPU?1000:200);
   };
   await swipe();const turn=await state();assert(turn.yaw>1.4,'machine yaw via real touch: '+JSON.stringify(turn));assert(!turn.speech,'no accidental boss tap');await capture(city+'-'+width+'-turned');
   for(let i=0;i<5&&(await state()).yaw<Math.PI*2;i++)await swipe();
   const full=await state();assert(full.yaw>=Math.PI*2-.08,'full rotation by repeated swipes: '+full.yaw);await capture(city+'-'+width+'-fullturn');
   const boss1=await rect(sel+' .fa-boss-hit');if(boss0&&boss1)assert(Math.hypot(boss0.x-boss1.x,boss0.y-boss1.y)<1,'boss position unchanged');
   if(city==='fulmine'){
    const deadline=Date.now()+14000;let flash=false,clear=false;
    while(Date.now()<deadline&&!(flash&&clear)){const t=await state();assert(t.rain==='moving','live rain');if(t.lightning==='active'&&!flash){flash=true;await capture(city+'-'+width+'-flash');}if(t.lightning==='absent'&&!clear){clear=true;await capture(city+'-'+width+'-clear');}await sleep(55);}
    assert(flash&&clear,'short visible lightning and completely absent between discharges');
   }
   s={...s,near:initial.field.y/initial.view.h,yaw:full.yaw};
  }
  await phase('rovina');assert.equal((await state()).visible,false,'no preboss figures after defeat');if(process.env.R143_PATCH==='1')assert.equal((await state()).ambient,'','no preboss atmosphere after defeat');await capture(city+'-'+width+'-rovina');
  await phase('aperta');assert.equal((await state()).visible,false,'no preboss figures after restore');if(process.env.R143_PATCH==='1')assert.equal((await state()).ambient,'','no preboss atmosphere after restore');await capture(city+'-'+width+'-aperta');
  await phase('prima');await wait(ready,'figures returned without reset',20000);
  let interaction='Gravity official machine only';if(city!=='gravita'){
   const boss=await wait(()=>rect(sel+' .fa-boss-hit'),'actual boss hit region');assert(boss.x>0&&boss.x<width&&boss.y>0&&boss.y<height);await tap(boss);
   const a=await wait(async()=>{const q=await state();return q.speech||q.status?q:null},'native boss interaction',10000);
   interaction=a.speech?'dialogue shown':'gated: '+a.status;assert(a.speech||/sfid|boss|incontr/i.test(a.status),'expected gated native interaction');assert.equal(await ev("window.__qaBattles?.find(x=>x.type==='campagna2040:sfida'||x.type==='campagna2040:duello-soreno')||null"),null,'no battle started by first tap');await capture(city+'-'+width+'-boss-tap');
  }else assert.equal(s.bossVisible,false,'no invented Gravity human boss');
  report.push({city,width,height,entry,renderer:s.renderer,models:s.models,center:s.center,field:s.field,view:s.view,widthFraction:s.width,ground:s.ground,ambient:s.ambient,ambientFrame:s.ambientFrame,actorScale:s.actorScale,front:s.front,proportions:s.proportions,pixel:s.pixel,diff:s.diff,interaction,near:s.near,yaw:s.yaw});
 }
 writeFileSync(join(out,'report.json'),JSON.stringify({result:'PASS_NATIVE_RENDER',report,errors},null,2));console.log('R132 native render + tap report',report);assert.equal(errors.length,0,errors.join('\n'));
}finally{socket?.close();proc.kill();server.close();}
