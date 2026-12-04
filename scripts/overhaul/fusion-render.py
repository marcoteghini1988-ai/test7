"""Standalone WebGL inspection of real 3D fusion geometry and transformation.
Not a replacement for battle integration tests. Output directory is argument."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import sys,os,json
root=Path(__file__).resolve().parents[2];out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
html='''<!doctype html><html><style>html,body{margin:0;background:#122134}canvas{display:block}</style><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">
import * as T from 'three';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';import {createSupportA} from '/src/fleet3dSupportsA.js';import {createSupportB} from '/src/fleet3dSupportsB.js';import {createRisanestroModel} from '/src/risanestro3dModelOptimized.js';import {createFusion3D} from '/src/overhaul/fusion3dModels.js';
const source=(T,id,rarity)=>id==='N00'?createRisanestroModel(T):createSupportA(T,id,rarity)||createSupportB(T,id,rarity);
const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(310,310);r.setClearColor(0,0);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;document.body.append(r.domElement);
const s=new T.Scene(),room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(r);s.environment=pmrem.fromScene(room,.05).texture;
s.add(new T.HemisphereLight(0xd3eaff,0x102533,1.25));const k=new T.DirectionalLight(0xe5f3ff,3);k.position.set(-3,4,5);s.add(k);const rim=new T.DirectionalLight(0x69ccff,2.4);rim.position.set(3,1,-4);s.add(rim);
let m,center,span;window.createPair=(a,b)=>{if(m){s.remove(m.group);m.dispose()}m=createFusion3D(T,a,b,source);s.add(m.group);m.update(.15,0);const bounds=new T.Box3().setFromObject(m.group),sz=bounds.getSize(new T.Vector3());center=bounds.getCenter(new T.Vector3());span=Math.max(sz.x,sz.y)*1.22+sz.z*.1;return m.fusionKey;};
window.frame=(progress,angle,active)=>{const c=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,.1,50);c.position.copy(center).add(new T.Vector3(Math.sin(angle)*6.8,.78,Math.cos(angle)*6.8));c.lookAt(center);m.setTransformation(progress);m.update(.74,active);r.render(s,c);return r.info.render;};window.ready=true;
</script></html>'''
def route(r):
 rel=r.request.url.split('http://fusion.local',1)[1].split('?')[0]
 if rel=='/':return r.fulfill(content_type='text/html',body=html)
 p=root/'node_modules'/rel[1:] if rel.startswith('/three/') else root/rel[1:]
 return r.fulfill(path=p,content_type='text/javascript')
pairs=[('N00','C01'),('C01','N00'),('C03','L03'),('L03','C03'),('C02','L02'),('L02','C02'),('E03','L04'),('L04','E03'),('C04','E01'),('R01','R01'),('R02','L01')]
views=[(0,0),(0.55,.20),(1,.18),(1,3.28)]
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 pg=br.new_page(viewport={'width':310,'height':310});pg.route('http://fusion.local/**',route);pg.goto('http://fusion.local/');pg.wait_for_function('window.ready===true',timeout=30000)
 canvas=Image.new('RGB',(1240,len(pairs)*330),'#122134');d=ImageDraw.Draw(canvas);rows={}
 for y,(a,b) in enumerate(pairs):
  pg.evaluate('p=>window.createPair(...p)',[a,b])
  for c,(progress,angle) in enumerate(views):
   stats=pg.evaluate('p=>window.frame(...p)',[progress,angle,{'primary':.1,'secondary':.10}]);name=f'{a}-{b}-{c}'
   fp=out/(name+'.png');pg.screenshot(path=fp);im=Image.open(fp);canvas.paste(im,(c*310,y*330+20));d.text((c*310+8,y*330+3),name);rows[name]=stats
  canvas.save(out/'contact.jpg',quality=92)
 br.close()
(out/'metrics.json').write_text(json.dumps(rows,indent=2))
