import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const pin=process.env.R132_SHA;
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
let map;
for(let attempt=0;attempt<7&&!map;attempt++){
 try{const r=await fetch(root+'asset-map.json',{signal:AbortSignal.timeout(20000),cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(j?.paths&&j?.shared)map=j;}catch(e){console.log('manifest retry',attempt+1,String(e));await new Promise(r=>setTimeout(r,700*(attempt+1)));}
}
assert.ok(map,'Pinned manifest unavailable');
const observed=new Set();
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';
 const local=join(dir,'dist-stage',f);if(existsSync(local)&&statSync(local).isFile()){observed.add(f);res.setHeader('content-type',type[extname(f)]||'application/octet-stream');createReadStream(local).pipe(res);return;}
 const remote=map.shared[f]?.[0]||root+f.split('/').map(encodeURIComponent).join('/');
 const mime=map.shared[f]?.[1]||map.paths[f]||type[extname(f)]||'application/octet-stream';
 let rsp;for(let i=0;i<3;i++){rsp=await fetch(remote,{signal:AbortSignal.timeout(30000)}).catch(()=>null);if(rsp?.ok||rsp?.status===404)break}
 if(!rsp?.ok){res.writeHead(rsp?.status||502).end();return}
 const buf=Buffer.from(await rsp.arrayBuffer());observed.add(f);res.setHeader('content-type',mime);res.end(buf)
}catch(e){res.writeHead(502).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-first-run','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'torre80-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const exceptions=[];const inf=new Map();let seq=0;socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''));if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}});const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 async function wait(fn,label,ms=35000){const t=Date.now();while(Date.now()-t<ms){try{const x=await fn();if(x)return x}catch{}await sleep(120)}throw Error('Missing '+label+': '+String(await ev('document.body?.innerText?.slice(0,2000)')))}
 const tap=async(r)=>{assert.ok(r);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
 const point=sel=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();for(let x=Math.round(Math.max(0,r.left)+5);x<Math.min(innerWidth,r.right)-4;x+=7)for(let y=Math.round(Math.max(0,r.top)+5);y<Math.min(innerHeight,r.bottom)-4;y+=7){let o=document.elementFromPoint(x,y);if(o===e||e.contains(o))return {x,y}}return null})()`);
 const selectLocks=()=>ev(`(()=>{const e=document.querySelector('#e-serrature');if(!e?.complete||!e.naturalWidth)return null;const r=e.getBoundingClientRect(),c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext('2d');g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(innerHeight-2,r.bottom);y+=4){const at=document.elementFromPoint(x,y);if(at?.closest('button'))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x,y,dist};}return best})()`);
 const center=sel=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();const x=r.x+r.width*.5,y=r.y+r.height*.5;const t=document.elementFromPoint(x,y);return e.contains(t)?{x,y}:null})()`);
 const openConversation=async(i)=>{
  const s='.tf-floor[data-piano="'+i+'"] .tf-presenza',visible=()=>ev("!!document.querySelector('.tf-room .tf-vignetta:not([hidden])')");
  if(await visible())return;
  await tap(await wait(()=>center(s),'center of native actor '+i));await sleep(600);
  if(!await visible()){console.log("Actor touch did not show dialogue, trying native listen center",i);await tap(await wait(()=>center('.tf-listen'),'listen button center'));await sleep(600);}
  assert.equal(await visible(),true,'actual touch opens speech on floor '+i);
 };
 const named=label=>ev(`(()=>{const label=${JSON.stringify(label)};for(const e of document.querySelectorAll('button')){if(![e.innerText?.trim(),e.getAttribute('aria-label')].includes(label))continue;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&e.contains(document.elementFromPoint(x,y))&&!e.disabled)return {x,y}}return null})()`);
 const enter=()=>ev(`(()=>{function locate(root){const e=root.querySelector('button.enter');if(e){const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&!e.hidden&&!e.disabled){let hit=root.elementFromPoint(x,y);if(e===hit||e.contains(hit))return {x,y}}}for(const host of root.querySelectorAll('*'))if(host.shadowRoot){const p=locate(host.shadowRoot);if(p)return p}return null}return locate(document)})()`);

 await send('Page.enable');await send('Runtime.enable');

 const w=Number(process.env.R132_WIDTH||393),h=w===720?920:852;
 const qa=resolve(process.argv[3]||'qa-r132-serrature');mkdirSync(qa,{recursive:true});
 async function shot(n){const z=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(qa,w+'-'+n+'.png'),Buffer.from(z.data,'base64'));}
 async function hit(sel){await tap(await wait(()=>point(sel),'touch '+sel));await sleep(130)}
 async function boot(){await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'fulmine/index.html'});await wait(()=>ev('!!window.VolteraEconomia&&!!window.FulmineFrammento?.open&&!!document.querySelector("#e-serrature")'),'native city map')}
 async function enterLocks(){
  await tap(await wait(selectLocks,'opaque four-lock building sprite'));
  await wait(()=>ev('document.querySelector("#app")?.dataset.selezione==="serrature"'),'native four-lock selection');
  await tap(await wait(enter,'native Enter in city'));
  await wait(()=>ev('!!document.querySelector("dialog.f1-room[open]")'),'native four-lock room');
  await sleep(500);
 }
 const stanza=()=>ev("document.querySelector('.f1-room')?.dataset.stanza");
 const common='.f1-world[data-sala=centro]';
 const spec='.f1-world[data-sala=quarta]';
 const npc='.f1-r132-custode';
 const speech='.f1-r132-speech';
 const visible=()=>ev("!!document.querySelector('.f1-r132-speech:not([hidden])')");
 async function verifyGuard(room,expected){
  await wait(()=>ev(`(()=>{const e=document.querySelector('${room} ${npc}');if(!e||e.closest('[inert]'))return false;const r=e.getBoundingClientRect();return r.width>60&&r.height>150&&r.left>=0&&r.right<=innerWidth})()`),'grounded visible native actor');
  const box=await ev(`(()=>{const a=document.querySelector('${room} ${npc}'),p=a.parentElement,s=p.querySelector('.f1-alloggio'),f=p.querySelector('.f1-frammento'),r=a.getBoundingClientRect(),q=s.getBoundingClientRect(),c=f.getBoundingClientRect();return {guard:[r.left,r.top,r.right,r.bottom],lock:[q.left,q.top,q.right,q.bottom],fragment:[c.left,c.top,c.right,c.bottom],art:a.dataset.art,plate:p.getBoundingClientRect().toJSON()}})()`);
  assert.equal(box.art,expected);assert.ok(box.guard[2] <= box.lock[0]+1,'no socket overlap');
  if(box.fragment[2]>box.fragment[0])assert.ok(box.guard[3]<box.fragment[1]||box.guard[2]<box.fragment[0],'no fragment overlap');
  console.log('native guard geometry',w,room,box);
 }
 await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await boot();await ev('localStorage.clear();sessionStorage.clear();true');await boot();
 // Only native disposable collaudo economy setup. No player progression touched.
 assert.equal(await ev(`(()=>{const v=window.VolteraEconomia;for(let i=1;i<=9;i++)if(!v.simulate(i,3).ok)return false;if(!v.simulate('boss',3).ok)return false;const x=v.start('serrature');if(!x.ok&&!v.start('serrature',x.prisms).ok)return false;const q=v.quote('serrature');if(q.ok&&!v.finish('serrature',q.cost).ok)return false;return v.snapshot().restored.includes('serrature')&&!v.snapshot().restored.includes('centrale')&&v.commonFragments()===3})()`),true);
 await boot();await wait(()=>ev('window.FulmineDialoghi?.after()===true'),'post-boss map');await enterLocks();
 assert.equal(await stanza(),'centro');assert.equal(await visible(),true);assert.equal(await ev("document.querySelector('.f1-r132-speech p').textContent"),'Solo il frammento giusto può aprire questa serratura.');
 await wait(()=>ev("new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth===1312&&i.naturalHeight===1199);i.onerror=()=>r(false);i.src=new URL('frammento/custodi-r132.png',location.href).href})"),'generated custodian sprites decode');
 await verifyGuard(common,'common');await shot('common-first-dialogue');await hit(speech+' .vt-resident-next');assert.equal(await visible(),false);await shot('common-guard');
 await hit(common+' '+npc);assert.equal(await visible(),true);await hit(speech+' .vt-resident-next');
 await hit('.f1-nav-sin');await wait(async()=>await stanza()==='sinistra','left normal resources');assert.equal(await visible(),false);
 await hit('.f1-nav-des');await wait(async()=>await stanza()==='centro','common return');assert.equal(await visible(),false);
 // Real player two-touch normal placement. Existing native lift and ledger only.
 await hit(common+' .f1-frammento');await hit(common+' .f1-alloggio');await wait(()=>ev("document.querySelector('.f1-world[data-sala=centro]').dataset.fase==='pronto'"),'common chest raised',6500);
 assert.equal(await ev("window.VolteraEconomia.lockOpen('centro')"),true);assert.equal(await ev("window.VolteraEconomia.commonFragments()"),2);await shot('common-unlocked');
 await hit('.f1-nav-des');await wait(async()=>await stanza()==='quarta','special third physical room');await wait(visible,'first special guide');
 assert.equal(await ev("document.querySelector('.f1-r132-speech p').textContent"),'Questo frammento è diverso dagli altri… chissà dove si nasconde.');
 await verifyGuard(spec,'special');await shot('special-first-dialogue');await hit(speech+' .vt-resident-next');await shot('special-guard');
 await hit('.f1-nav-des');await wait(()=>ev("!!document.querySelector('.f1-central-gate')"),'native reserves central gate');assert.equal(await stanza(),'quarta');assert.equal(await ev("document.querySelector('.f1-central-gate').textContent"),'Ricostruisci la Centrale per accedere.');await shot('reserved-gate');
 await hit('.f1-nav-sin');await wait(async()=>await stanza()==='centro','left from special');assert.equal(await visible(),false);
 await hit('.f1-nav-des');await wait(async()=>await stanza()==='quarta','special return');assert.equal(await visible(),false);
 await hit('.f1-return');await wait(()=>ev('!document.querySelector("dialog.f1-room")'),'city restored');
 // Restoration and fourth fragment are native fixture setup; all room interaction remains touch.
 assert.equal(await ev(`(()=>{const v=window.VolteraEconomia;const s=v.start('centrale');if(!s.ok&&!v.start('centrale',s.prisms).ok)return false;const q=v.quote('centrale');if(q.ok&&!v.finish('centrale',q.cost).ok)return false;localStorage.setItem('eclissi.collaudo.fulmine.frammento-quarto.v1','trovato');return v.snapshot().restored.includes('centrale')})()`),true);
 await boot();await enterLocks();assert.equal(await stanza(),'centro');assert.equal(await visible(),false);assert.equal(await ev("localStorage.getItem('eclissi.collaudo.fulmine.guide-serrature.v1.centro')"),'1');
 await hit('.f1-nav-des');await wait(async()=>await stanza()==='quarta','special reopen');assert.equal(await visible(),false);assert.equal(await ev("localStorage.getItem('eclissi.collaudo.fulmine.guide-serrature.v1.quarta')"),'1');
 await hit(spec+' '+npc);assert.equal(await visible(),true);await hit(speech+' .vt-resident-next');
 await hit(spec+' .f1-frammento');await hit(spec+' .f1-alloggio');await wait(()=>ev("document.querySelector('.f1-world[data-sala=quarta]').dataset.fase==='pronto'"),'special chest raised',6500);
 assert.equal(await ev("window.VolteraEconomia.lockOpen('quarta')"),true);assert.equal(await ev("window.VolteraEconomia.commonFragments()"),2);await shot('special-unlocked');
 await hit('.f1-nav-des');await wait(async()=>await stanza()==='destra','restored reserves reachable');assert.equal(await visible(),false);await shot('reserves-unblocked');
 assert.equal(exceptions.length,0,JSON.stringify(exceptions));assert.ok(observed.has('fulmine/frammento/custodi-r132.png'));
 console.log('PASS R132 '+w+'x'+h+' native actual city entry, two first dialogues, retained custodians, tap replay, persistence, native fragment unlocks and central gate');
 writeFileSync(join(qa,'report.json'),JSON.stringify({result:'PASS',width:w,height:h,errors:exceptions,observed:[...observed]},null,2));
}finally{socket?.close();proc.kill();server.close();}
