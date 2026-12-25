import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'.');
const types={'.html':'text/html','.js':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png'};
const server=createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');const p=resolve(dir,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!p.startsWith(dir+'/')||!existsSync(p)||!statSync(p).isFile()){res.writeHead(404).end();return;}res.setHeader('content-type',types[extname(p)]||'application/octet-stream');createReadStream(p).pipe(res);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome,'Chrome runner unavailable');
const wd=mkdtempSync(join(tmpdir(),'kit65-'));const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--remote-debugging-port=0','--user-data-dir='+wd,'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());
let socket;try{
 for(let i=0;i<100&&!output.includes('DevTools listening on');i++)await sleep(100);
 const browserUrl=output.match(/DevTools listening on (ws:\/\/[^\s]+)/)?.[1];assert.ok(browserUrl,output.slice(-800));const dbg=new URL(browserUrl);const tabs=await (await fetch('http://'+dbg.host+'/json/list')).json();const target=tabs.find(x=>x.type==='page');assert.ok(target);
 socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true});});let seq=0;const inflight=new Map(),errors=[];socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inflight.has(m.id)){const f=inflight.get(m.id);inflight.delete(m.id);m.error?f.reject(new Error(JSON.stringify(m.error))):f.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''));});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inflight.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 await send('Page.enable');await send('Runtime.enable');mkdirSync(join(dir,'qa'),{recursive:true});
 for(const [w,h] of [[393,852],[720,920]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});await send('Page.navigate',{url:'http://127.0.0.1:'+port+'/index.html'});
  let metrics;for(let i=0;i<180;i++){try{metrics=await ev('window.caseDemo?.metrics()');if(metrics?.models.mother==='ready'&&metrics?.models.support==='ready')break;}catch{}await sleep(150);}
  assert.ok(metrics,JSON.stringify(errors));assert.deepEqual(metrics.models,{mother:'ready',support:'ready'});const pivot=metrics.hingeWorld;
  for(const angle of [180,135,90,45,0]){await ev('caseDemo.setAngle('+angle+');new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');metrics=await ev('caseDemo.metrics()');assert.equal(metrics.angle,angle);assert.deepEqual(metrics.hingeWorld,pivot);assert.deepEqual(metrics.baseScale,[1,1,1]);assert.deepEqual(metrics.lidScale,[1,1,1]);assert.ok(metrics.triangles>0);if([180,90,0].includes(angle)){const s=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(dir,'qa',w+'-'+angle+'.png'),Buffer.from(s.data,'base64'));}}
  await ev('caseDemo.setAngle(180);new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');const rect=await ev(`(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+20,height:r.height}})()`);const dy=Math.max(180,rect.height*.49);const touch=async(type,y)=>send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:rect.x,y,id:1}]});await touch('touchStart',rect.y);await touch('touchMove',rect.y+dy*.5);await sleep(120);let mid=await ev('caseDemo.getAngle()');assert.ok(mid>70&&mid<110,'mid angle '+mid);await touch('touchMove',rect.y+dy);await touch('touchEnd',rect.y+dy);assert.ok((await ev('caseDemo.getAngle()'))<3);await touch('touchStart',rect.y+dy);await touch('touchMove',rect.y);await touch('touchEnd',rect.y);assert.ok((await ev('caseDemo.getAngle()'))>177);
  console.log('VALIGIA 3D QA',w,h,'5 angle checkpoints and continuous touch OK; exact models',metrics.models,'triangles',metrics.triangles,'drawCalls',metrics.drawCalls);
 }assert.deepEqual(errors,[]);
}finally{socket?.close();proc.kill();server.close();}
