from pathlib import Path
import sys
root=Path(sys.argv[1]);p=root/'campagna/r156-fragment-rewards.mjs';s=p.read_text()
# Export identical approved lower atlas and exact clock, without changing its existing receipt path.
a="function paint(c,a,p){";assert s.count(a)==1
# Existing private atlas reader and renderer are the single source of truth.
anchor="function packArt(city)";assert s.count(anchor)==1
s=s.replace(anchor,"""/* R164: reuse the same approved fragment chest art and animation for letter chests.
   This does not claim or transfer letter rewards, and the lower scene is unchanged. */
export function fragmentChestAtlas(city,i=0){return manifest().then(m=>{const e=m?.cities?.[city];return atlas(key(city,i),e?{fw:e.frame[0],fh:e.frame[1],url0:new URL('r156-chest-art/'+e.files[0],base).href,url1:new URL('r156-chest-art/'+e.files[1],base).href}:null);});}
export function paintFragmentChest(canvas,a,p){paint(canvas,a,p)}
export function animateFragmentChest(canvas,a,active=()=>canvas.isConnected){
 return new Promise(resolve=>{let elapsed=0,last=null;function tick(now){if(!active()||!canvas.isConnected){resolve(false);return;}if(last!==null)elapsed+=Math.min(34,Math.max(0,now-last));last=now;let t=motion.matches?1:Math.min(1,elapsed/1080);paint(canvas,a,t*t*(3-2*t));if(t<1)requestAnimationFrame(tick);else resolve(true);}requestAnimationFrame(tick);});
}
"""+anchor);p.write_text(s)
q=root/'campagna/ghiaccio-interni/salvage/scene.js';s=q.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a));s=s.replace(a,b)
repl("function open({onClose}={}){\n if(opened||window.__eclissiStageStorage!==true)return false;","""// The three upper chests use the predecoded, approved R156 lower-room model.
let r164Warm=null,r164Opening=false,r164Art=null;
const r164Load=()=>r164Warm??=(import(new URL('../../../r156-fragment-rewards.mjs',base).href).then(async m=>({m,a:await m.fragmentChestAtlas('ghiaccio')})).then(v=>(r164Art=v,v)).catch(e=>{r164Warm=null;throw e}));
if(new URLSearchParams(location.search).get('c')==='ghiaccio')void r164Load().catch(()=>{});
function open({onClose}={}){
 if(opened||r164Opening||window.__eclissiStageStorage!==true)return false;
 if(!r164Art){r164Opening=true;r164Load().then(()=>{r164Opening=false;if(!document.hidden&&window.frameElement?.isConnected!==false)open({onClose})}).catch(e=>{r164Opening=false;console.warn('R164 upper chest atlas',e);onClose?.()});return true;}""")
repl("fragmentRewards=null;","fragmentRewards=null,chestAnimating=false;")
repl("b.append(art('baule-chiuso','iturb-closed'),art('baule-aperto','iturb-open'),mk('strong','iturb-letter'));","const canvas=mk('canvas','iturb-r164-art');canvas.setAttribute('aria-hidden','true');b.style.setProperty('--iturb-r164-ratio',r164Art.a.W+'/'+r164Art.a.H);r164Art.m.paintFragmentChest(canvas,r164Art.a,s.count>=t?1:0);b.append(canvas,mk('strong','iturb-letter'));")
repl("can=!panelMode&&mode!=='moving';","can=!panelMode&&!chestAnimating&&mode!=='moving';")
repl("footer.hidden=!upstairs||s.count>=5||!!panelMode;","footer.hidden=!upstairs||s.count>=5||!!panelMode||chestAnimating;")
repl("exit.disabled=!upstairs;","exit.disabled=!upstairs||chestAnimating;")
repl("window.EclissiRigidChests.attach(b,'ghiaccio',b.querySelector('.iturb-closed').src,b.querySelector('.iturb-open').src,yes,b.querySelector('.iturb-letter'));b.querySelector('.iturb-letter').textContent=yes?s.code[i]:'';","if(!chestAnimating){r164Art.m.paintFragmentChest(b.querySelector('canvas'),r164Art.a,yes?1:0);b.querySelector('.iturb-letter').textContent=yes?s.code[i]:'';}")
repl("if(mode!=='upper'||panelMode||s.count>=5)return;","if(mode!=='upper'||panelMode||chestAnimating||s.count>=5)return;")
repl("btn('Simula un amico · metti una moneta',()=>{","btn('Simula un amico · metti una moneta',async()=>{")
repl("const i=thresholds.indexOf(s.count);if(i>=0)window.EclissiRewardFx?.chestOpen('ghiaccio');\n    panelOpen", """const i=thresholds.indexOf(s.count);
    if(i>=0){chestAnimating=true;panelClose();message('Il baule si apre…');
     const b=chests[i];b.querySelector('.iturb-letter').textContent='';window.EclissiRewardFx?.chestOpen('ghiaccio-letter-'+i);
     try{await r164Art.m.animateFragmentChest(b.querySelector('canvas'),r164Art.a,()=>d.isConnected&&chestAnimating);if(!d.isConnected)return;}finally{chestAnimating=false;}
     update();
    }
    panelOpen""")
repl("if(panelMode||mode!=='upper')return;","if(panelMode||chestAnimating||mode!=='upper')return;")
repl("if(panelMode||mode!=='upper'||s.unlocked)return;","if(panelMode||chestAnimating||mode!=='upper'||s.unlocked)return;")
repl("if(fragmentRewards?.busy()||panelMode||!s.unlocked","if(fragmentRewards?.busy()||panelMode||chestAnimating||!s.unlocked")
repl("if(mode!=='upper'||panelMode||d.dataset.boarding)return;","if(mode!=='upper'||panelMode||chestAnimating||d.dataset.boarding)return;")
q.write_text(s)
css=root/'campagna/ghiaccio-interni/salvage/scene.css';css.write_text(css.read_text()+"""
/* R164: calibrated to the actual painted tabletop surface, not the sprite center.
   Bottom of the physical feet is fixed through the same 36 R156 poses. */
.ghiaccio-turbine .iturb-chest{height:auto;min-height:0;aspect-ratio:var(--iturb-r164-ratio,1/1);transform:translate(-50%,-100%);isolation:isolate;overflow:visible}
.ghiaccio-turbine .iturb-chest[data-chest="0"]{left:14%;top:64.2%;width:16%}
.ghiaccio-turbine .iturb-chest[data-chest="1"]{left:54.5%;top:64.2%;width:18%}
.ghiaccio-turbine .iturb-chest[data-chest="2"]{left:92.2%;top:64.2%;width:14.5%}
.ghiaccio-turbine .iturb-r164-art{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
.ghiaccio-turbine .iturb-chest::before{content:"";position:absolute;z-index:-1;left:4%;right:4%;height:10%;bottom:-1%;border-radius:50%;background:radial-gradient(ellipse,#0b0b0dd4 0%,#11172266 45%,transparent 73%);filter:blur(1px);pointer-events:none}
.ghiaccio-turbine .iturb-letter{top:54%;pointer-events:none}
""")
