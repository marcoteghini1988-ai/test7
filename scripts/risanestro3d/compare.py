"""Visual/performance comparison of original and optionally optimized model.
Uses isolated WebGL and exact arena lights, no game state changes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,mimetypes,sys
root=Path(__file__).resolve().parents[2];out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
template='''<!doctype html><html><style>html,body{margin:0;background:#172438;overflow:hidden}canvas{width:280px;height:280px;display:block}</style>
<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
<script type="module">
import * as T from 'three';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const path=location.search.includes('optimized')?'/src/risanestro3dModelOptimized.js':'/src/risanestro3dModel.js';
const {createRisanestroModel}=await import(path);
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true});renderer.setClearColor(0,0);renderer.setSize(280,280);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;document.body.append(renderer.domElement);
const scene=new T.Scene(),room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(room,.05).texture;
scene.add(new T.HemisphereLight(0xc5deff,0x0c2035,1.25));let key=new T.DirectionalLight(0xe5f3ff,3.2);key.position.set(-3,4,5);scene.add(key);
let rim=new T.DirectionalLight(0x59d7ff,2.5);rim.position.set(3,1,-4);scene.add(rim);let fill=new T.DirectionalLight(0x35a2ed,.9);fill.position.set(-2,-2,3);scene.add(fill);
const m=createRisanestroModel(T);scene.add(m.group);const cam=new T.OrthographicCamera(-1.675,1.675,1.675,-1.675,.1,45);cam.position.set(.21,.42,5.2);cam.lookAt(0,-.16,0);
window.snap=(t,h,a=0.04)=>{cam.position.set(Math.sin(a)*5.2,.42,Math.cos(a)*5.2);cam.lookAt(0,-.16,0);m.update(t,h);renderer.render(scene,cam);return renderer.info.render};
window.measure=()=>new Promise(resolve=>{let ct=0,start=performance.now();function frame(now){window.snap(ct*.033,0);ct++;if(ct>=24){resolve({seconds:(performance.now()-start)/1000,fps:ct*1000/(performance.now()-start),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles});return;}requestAnimationFrame(frame)}requestAnimationFrame(frame)});
window.snap(0,0);window.ready=true;
</script></html>'''
def route(r):
 rel=r.request.url.split('http://model.local',1)[1].split('?')[0]
 if rel=='/':return r.fulfill(content_type='text/html',body=template)
 p=root/'node_modules'/rel[1:] if rel.startswith('/three/') else root/rel[1:]
 return r.fulfill(path=p,content_type='text/javascript')
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 rows={}
 for name in ['original','optimized']:
  p=br.new_page(viewport={'width':280,'height':280});p.route('http://model.local/**',route);p.goto('http://model.local/?'+name);p.wait_for_function('window.ready===true',timeout=30000)
  p.evaluate('window.snap(0,0)');p.screenshot(path=out/(name+'-front.png'));p.evaluate('window.snap(.7,1,.25)');p.screenshot(path=out/(name+'-heal.png'));p.evaluate('window.snap(.7,0,Math.PI)');p.screenshot(path=out/(name+'-rear.png'))
  rows[name]=p.evaluate('window.measure()');p.close()
 br.close()
print(json.dumps(rows));(out/'comparison.json').write_text(json.dumps(rows,indent=2))
