import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const pin=process.env.R190_SHA;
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
 const selectTower=()=>ev(`(()=>{const e=document.querySelector('#e-torre');if(!e?.complete||!e.naturalWidth)return null;const r=e.getBoundingClientRect(),c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext('2d');g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(innerHeight-2,r.bottom);y+=4){const at=document.elementFromPoint(x,y);if(at?.closest('button'))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x,y,dist};}return best})()`);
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
 for(const [w,h] of (Number(process.env.R190_WIDTH)===720?[[720,920]]:[[393,852]])){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'campagna/territorio.html?c=luce'});
  await wait(()=>ev('!!window.LuceScelte?.open && !!document.querySelector("[data-edificio=salvage]") && !!window.CampagnaEconomia?.snapshots'),'native Luce city');
  const qa=resolve(process.argv[3]||'qa-r194-luce');mkdirSync(qa,{recursive:true});
  async function shot(n){const z=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(qa,w+'-'+n+'.png'),Buffer.from(z.data,'base64'));}
  const marker='eclissi.collaudo.luce.frammento-quarto.v1',lockKey='eclissi.collaudo.luce.prismi-locks.v1';
  const state=()=>ev("CampagnaEconomia.snapshots().find(x=>x.element==='Luce').level");
  const saved=()=>ev(`JSON.parse(localStorage.getItem('${lockKey}')||'{}')`);
  const fragment=()=>ev(`localStorage.getItem('${marker}')`);
  const actualCity=()=>ev("document.querySelector('#app')?.dataset.scena==='citta'");
  async function goBuilding(id){
    await wait(actualCity,'city map active');
    await tap(await wait(()=>point('[data-edificio="'+id+'"]'),'native city '+id));
    await tap(await wait(enter,'native Enter in '+id));
  }
  async function openPrismi(){
    await goBuilding('locks');
    await wait(()=>ev('!!document.querySelector("dialog[data-luce-prismi][open]")'),'native Camera dei Quattro Riflessi');
    await wait(()=>ev("document.querySelector('dialog[data-luce-prismi]').dataset.stanza==='centro'"),'initial central chamber');
    await tap(await wait(()=>point('.f1-nav-des'),'next special chamber'));
    await wait(()=>ev("document.querySelector('dialog[data-luce-prismi]').dataset.stanza==='quarta'"),'special chamber');
    await sleep(500);
  }
  const special='.f1-world[data-sala="quarta"]',piece=special+' .f1-frammento',seat=special+' .f1-alloggio';
  async function closePrismi(){await tap(await wait(()=>point('.f1-return'),'exit Camera'));await wait(actualCity,'return to map');}
  async function swipe(from,to){
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:from.x,y:from.y,id:1}]});
    for(let i=1;i<=10;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:from.x+(to.x-from.x)*i/10,y:from.y+(to.y-from.y)*i/10,id:1}]});await sleep(35);}
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  assert.equal(await state(),0,'Central genuinely offline');
  assert.equal(await fragment(),null);assert.deepEqual(await saved(),{});
  await openPrismi();
  assert.equal(await ev(`document.querySelector('${piece}').hidden`),true,'no fragment, no key');
  await tap(await wait(()=>center(seat),'actual special socket'));
  await wait(()=>ev("document.querySelector('.f1-fragment-tip')?.textContent?.includes('Sala delle Scelte')"),'missing fragment clue not central prerequisite');
  await shot('missing-fragment');
  await tap(await wait(()=>point('.f1-nav-des'),'reserve chamber while Central offline'));
  await wait(()=>ev("!!document.querySelector('.f1-central-gate')"),'reserve gate');
  assert.equal(await ev("document.querySelector('dialog[data-luce-prismi]').dataset.stanza"),'quarta');
  assert.deepEqual(await saved(),{});
  await shot('reserve-offline');
  await closePrismi();
  // Fixture only for the already completed three letter chests; player still
  // solves the actual combination, descends and taps the real special key.
  await ev("sessionStorage.setItem('eclissi.collaudo.luce.decisioni.amici.v1',JSON.stringify({count:3,unlocked:false}));localStorage.setItem('eclissi.collaudo.luce.decisioni.lettere.v1','ABC');true");
  await goBuilding('salvage');
  await wait(()=>ev('!!document.querySelector("dialog.lsc-room[open]")'),'native Sala delle Scelte');
  await tap(await wait(()=>named('Lucchetto della botola'),'actual padlock'));
  await wait(()=>ev('document.querySelectorAll(".r163-wheel").length===3'),'physical combination wheels');
  for(const [i,n] of [[1,1],[2,2]]){
    const sel='.r163-wheel[data-index="'+i+'"]';
    for(let j=0;j<n;j++){
      const p=await wait(()=>center(sel),'wheel '+i);
      const delta=await ev(`Math.max(15,document.querySelector('${sel}').clientHeight*.45)+3`);
      await swipe(p,{x:p.x,y:p.y-delta});
      await sleep(160);
    }
  }
  await wait(()=>ev("document.querySelector('[aria-label=\"Scendi dalla botola\"]')?.disabled===false"),'native lock released',12000);
  await shot('hatch-unlocked');
  await tap(await wait(()=>named('Scendi dalla botola'),'actual descent'));
  await wait(()=>ev('document.querySelector("dialog.lsc-room")?.dataset.cellar==="open"'),'cellar descended',60000);
  assert.equal(await fragment(),null);
  await shot('fragment-on-pedestal');
  await tap(await wait(()=>center('.lsc-cellar-fragment'),'collect real fragment'));
  await wait(()=>ev(`localStorage.getItem('${marker}')==='trovato'`),'real stored special fragment');
  assert.equal(await state(),0);
  await shot('fragment-collected');
  await tap(await wait(()=>named('Torna sopra'),'actual ascent'));
  await wait(()=>ev('document.querySelector("dialog.lsc-room")?.dataset.r30Facing==="entrance"'),'rear landing',60000);
  await tap(await wait(()=>named('Esci'),'door exit'));
  await wait(actualCity,'back in city',20000);
  await openPrismi();
  assert.equal(await state(),0);
  assert.equal(await ev(`document.querySelector('${piece}').hidden`),false);
  // A short touch selects, a later second touch seats. No duplicate toggling.
  await tap(await wait(()=>center(piece),'tap actual fragment'));
  await wait(()=>ev(`document.querySelector('${piece}').getAttribute('aria-pressed')==='true'`),'tap selected');
  await sleep(500);assert.equal(await ev(`document.querySelector('${piece}').getAttribute('aria-pressed')`),'true');
  await shot('special-tap-selected');
  await tap(await wait(()=>center(seat),'tap actual socket'));
  await wait(()=>ev(`JSON.parse(localStorage.getItem('${lockKey}')||'{}').quarta==='speciale'`),'tap-to-seat offline');
  await wait(()=>ev(`document.querySelector('${special}').dataset.fase==='aperto' && !!document.querySelector('${special} .f1-pack-action:not(:disabled)')`),'special reveal and pack available',20000);
  await shot('special-tap-offline');
  assert.equal(await state(),0);assert.deepEqual(await saved(),{quarta:'speciale'});
  assert.equal(await ev('document.querySelector("dialog[data-luce-prismi]").dataset.luceAnteprima'),undefined);
  await tap(await wait(()=>center(special+' .f1-pack-action'),'open sample pack'));
  await wait(()=>ev('document.querySelector("dialog[data-luce-prismi]")?.dataset.luceAnteprima==="true"'),'pack remains non-granting training preview');
  await shot('preview-only');
  assert.deepEqual(await saved(),{quarta:'speciale'});
  await closePrismi();
  // Separate gesture trials share the actually collected key; isolate the lock
  // state between trials. This is a disposable browser profile, not a save edit.
  await ev(`localStorage.removeItem('${lockKey}');true`);
  await openPrismi();
  const start=await wait(()=>center(piece),'actual key for drag'),target=await wait(()=>center(seat),'actual socket for drop');
  await swipe(start,{x:start.x+8,y:start.y-25});await sleep(500);
  assert.deepEqual(await saved(),{},'wrong drop does not unlock');
  await swipe(await wait(()=>center(piece),'actual key returned'),target);
  await wait(()=>ev(`JSON.parse(localStorage.getItem('${lockKey}')||'{}').quarta==='speciale'`),'drag-to-seat offline');
  await wait(()=>ev(`document.querySelector('${special}').dataset.fase==='aperto'`),'drag reveal',20000);
  await shot('special-drag-offline');
  await closePrismi();
  await openPrismi();
  await wait(()=>ev(`document.querySelector('${special}').dataset.fase==='aperto'`),'stored lock reopens');
  assert.equal(await ev(`document.querySelector('${piece}').disabled`),true);
  assert.equal(await state(),0);
  await closePrismi();
  // Restore Central through actual city UI, then verify the far-right room opens.
  await tap(await wait(()=>point('[data-edificio="central"],[data-edificio="production"],[data-edificio="plant"]'),'Central building'));
  const rebuild=await wait(()=>named('Ricostruisci'),'native rebuild button');
  await tap(rebuild);
  await sleep(600);
  if(await state()===0){
    const confirm=await wait(async()=>await named('Conferma')||await named('Ricostruisci')||await named('Migliora'),'native payment confirmation');
    await tap(confirm);
  }
  await wait(async()=>Number(await state())>0,'Central actually activated',20000);
  await shot('central-restored');
  await openPrismi();
  await tap(await wait(()=>point('.f1-nav-des'),'reserve after restoration'));
  await wait(()=>ev("document.querySelector('dialog[data-luce-prismi]').dataset.stanza==='destra'"),'reserve enters only after Central online');
  assert.ok(Number(await state())>0);
  await shot('reserve-online');
  await closePrismi();
  await ev(`localStorage.removeItem('${lockKey}');true`);
  await openPrismi();await tap(await wait(()=>center(piece),'special key with Central online'));await wait(()=>ev(`document.querySelector('${piece}').getAttribute('aria-pressed')==='true'`),'online selected');
  await tap(await wait(()=>center(seat),'online seat'));
  await wait(()=>ev(`JSON.parse(localStorage.getItem('${lockKey}')||'{}').quarta==='speciale'`),'special still works online');
  assert.ok(Number(await state())>0);
  await shot('special-online');
  await closePrismi();
  assert.equal(exceptions.length,0,JSON.stringify(exceptions));
  console.log('R194 real collected fragment: missing denied, reserve blocked offline, tap+drag offline, preview only, persistent lock, Central restore and reserve online, special online PASS '+w+'x'+h);
 }
}finally{socket?.close();proc.kill();server.close()}
