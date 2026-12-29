from pathlib import Path
import sys
R=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).parent/'base'
out=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parent/'candidate'
p=R/'campagna/dischi-rame/scene.js'; s=p.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a));s=s.replace(a,b)
lo=s.index('function r4Mechanism(');hi=s.index('\nfunction open(',lo)
s=s[:lo]+'''/* R182: original copper door, authentic recessed furnace, rigid tray along
 * the real floor recess. Only this building's presentation changes. */
const r182Chest=()=>import(new URL('../r156-fragment-rewards.mjs',base).href).then(async m=>({m,a:await m.fragmentChestAtlas('fuoco')}));
function r4Mechanism(el,frame,photo,track,seat,cart,i){
 const node=cls=>n('div',cls),pos=(obj,x,y,w,h)=>Object.assign(obj.style,{left:100*x+'%',top:100*y+'%',width:100*w+'%',height:100*h+'%'});
 const crop=(obj,x,y,w,h)=>{obj.style.backgroundImage='url("'+photo.src+'")';obj.style.backgroundSize=100/w+'% '+100/h+'%';obj.style.backgroundPosition=100*x/(1-w)+'% '+100*y/(1-h)+'%';};
 // The existing round copper plate is physically withdrawn into its arch.
 // Retain its exact original textures and leave the architectural rim fixed.
 const x=.238,y=.217,w=.524,h=.29475,cavity=node('fd-fire-cavity'), shutter=node('fd-fire-shutter'),leaf=node('fd-fire-leaf');
 pos(cavity,x,y,w,h);pos(shutter,x,y,w,h);crop(leaf,x,y,w,h);
 const furnace=im('fd-fire-core',art('r183-furnace-recess')),heat=node('fd-fire-heat');cavity.append(furnace,heat);
 const hub=im('fd-fire-hub',art('disco')),installed=im('fd-fire-installed',art(i===1?'frammento-speciale':'frammento-comune'));
 leaf.append(hub,installed);shutter.append(leaf);
 // A tray remains captive in the shaft; the visible lip is the authentic
 // foreground stone/copper strip of this very room, never a fake dark plane.
 const delivery=node('fd-fire-delivery'),lip=node('fd-fire-lip');
 pos(lip,.083,.632,.834,.015);crop(lip,.083,.632,.834,.015);
 delivery.append(cart);frame.append(cavity,delivery,shutter,lip);
 frame.dataset.r182FireMechanism='recessed-copper-furnace';
 return {furnace};
}
''' + s[hi:]
repl("const d=n('dialog','cc-scena fd-scena');", "const chestArtPromise=r182Chest();const d=n('dialog','cc-scena fd-scena');")
repl("s.cart.hidden=st[i]<2;s.cart.disabled=busy||st[i]<2;", "s.cart.hidden=st[i]===0;s.cart.disabled=busy||st[i]<2; if(s.chestVisual&&s.el.dataset.motion!=='open')s.chestVisual.m.paintFragmentChest(s.canvas,s.chestVisual.a,st[i]>=3?1:0);")
repl("function turn(i){if(dead||i!==index||busy||st[i]!==1||i===3&&!central())return;busy=true;refresh();const el=steps[i].el;el.dataset.motion='turn';window.__eclissiR82Local.play(d,\"copper\",reduced.matches?.12:3.6);timer=setTimeout(()=>{if(dead)return;st[i]=2;el.dataset.motion='arrive';save();refresh();timer=setTimeout(()=>{if(!reduced.matches)window.__eclissiR82Local.play(d,'brake',.35,.39);busy=false;delete el.dataset.motion;refresh();steps[i].cart.focus({preventScroll:true});},reduced.matches?30:2400)},reduced.matches?30:1200);}", """async function turn(i){
 if(dead||i!==index||busy||st[i]!==1||i===3&&!central())return;
 busy=true;refresh();const s=steps[i],el=s.el;
 // Do not uncover the actual cavity until the original shutter, furnace and
 // whole immutable atlas have decoded. Never substitute the legacy flat lid.
 try {const [a]=await Promise.all([chestArtPromise,s.furnace.decode(),s.platform.decode()]);if(dead)return;s.chestVisual=a;a.m.paintFragmentChest(s.canvas,a.a,0);}
 catch{if(!dead){busy=false;say('Meccanismo non disponibile. Riapri la camera per riprovare.');}return;}
 el.dataset.motion='turn';window.__eclissiR82Local.play(d,'flame',reduced.matches?.12:1.55,.29);
 window.__eclissiR82Local.play(d,'copper',reduced.matches?.12:4.15,.62);
 timer=setTimeout(()=>{if(dead)return;st[i]=2;el.dataset.motion='arrive';save();refresh();
 timer=setTimeout(()=>{if(!reduced.matches)window.__eclissiR82Local.play(d,'brake',.35,.39);busy=false;delete el.dataset.motion;refresh();s.cart.focus({preventScroll:true});},reduced.matches?30:2400)},reduced.matches?30:1750);
 }""")
a="busy=true;steps[i].el.dataset.motion='open';if(!window.EclissiRewardFx?.chestOpen('fuoco'))sound('apre');await new Promise(r=>setTimeout(r,reduced.matches?30:700));if(dead)return;"
b="""busy=true;const current=steps[i];refresh();current.el.dataset.motion='open';if(!window.EclissiRewardFx?.chestOpen('fuoco'))sound('apre');
 try{const a=current.chestVisual||await chestArtPromise;current.chestVisual=a;const ok=await a.m.animateFragmentChest(current.canvas,a.a,()=>!dead&&index===i);if(!ok||dead)return;}
 catch{if(!dead){delete current.el.dataset.motion;busy=false;refresh();say('Baule non disponibile. Riprova.');}return;}
 if(dead)return;"""
repl(a,b)
repl("cart.append(im('fd-cart-platform',art('pedana')),im('fd-cart-img',art('baule')),im('fd-cart-open',art('baule-aperto')));", "const platform=im('fd-cart-platform',art('pedana')),canvas=n('canvas','fd-fire-chest');canvas.setAttribute('aria-hidden','true');canvas.dataset.frame='0';cart.append(platform,canvas);")
repl("track.append(door);frame.append(photo,track,seat,key,cart,foil);r4Mechanism(el,frame,photo,track,seat,cart,i);el.append(frame);rail.append(el);const s={el,seat,key,cart,foil};steps.push(s);", "track.append(door);frame.append(photo,track,seat,key,cart,foil);const mechanism=r4Mechanism(el,frame,photo,track,seat,cart,i);el.append(frame);rail.append(el);const s={el,seat,key,cart,foil,platform,canvas,...mechanism,chestVisual:null};steps.push(s);chestArtPromise.then(a=>{s.chestVisual=a;a.m.paintFragmentChest(canvas,a.a,st[i]>=3?1:0);canvas.style.setProperty('--fd-fire-chest-ratio',a.a.W+'/'+a.a.H);cart.dataset.r182Atlas='ready';}).catch(()=>{});")
q=out/'campagna/dischi-rame/scene.js';q.parent.mkdir(parents=True,exist_ok=True);q.write_text(s)
css=(R/'campagna/dischi-rame/scene.css').read_text()
css+="""
/* R182 Camera dei Dischi di Rame: authentic copper furnace and physical delivery.
 * The photo and its fixed stone arch remain original. All visual phases are
 * tied to the existing native lock/reward state and authored rigid chest frames. */
.fd-fire-cavity,.fd-fire-shutter,.fd-fire-lip{position:absolute;pointer-events:none;visibility:hidden}
.fd-fire-cavity,.fd-fire-shutter{border-radius:50%;overflow:hidden;isolation:isolate}
.fd-fire-cavity{z-index:2;background:#39170c}
.fd-fire-core{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.fd-fire-heat{position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 14px 5px #f07b2785;opacity:.38;animation:fd-fire-heat 2.4s ease-in-out infinite alternate}
.fd-fire-shutter{z-index:5}
.fd-fire-leaf{position:absolute;inset:0;background-repeat:no-repeat;transform:none;transform-origin:50% 50%}
.fd-fire-hub,.fd-fire-installed{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);object-fit:contain}
.fd-fire-hub{width:32.44%;height:34%}
.fd-fire-installed{width:11.9%;height:12.5%;filter:drop-shadow(0 0 5px #ff8b38)}
.fd-fire-lip{z-index:4;background-repeat:no-repeat}
.fd-pane[data-motion=turn] :is(.fd-fire-cavity,.fd-fire-shutter,.fd-fire-lip),
.fd-pane:is([data-phase="2"],[data-phase="3"]) :is(.fd-fire-cavity,.fd-fire-shutter,.fd-fire-lip){visibility:visible}
.fd-pane[data-motion=turn] :is(.fd-door-track,.fd-seat),.fd-pane:is([data-phase="2"],[data-phase="3"]) :is(.fd-door-track,.fd-seat){visibility:hidden!important}
.fd-pane[data-motion=turn] .fd-fire-leaf{animation:fd-fire-unseat 1750ms cubic-bezier(.36,.03,.35,1) both}
.fd-pane:is([data-phase="2"],[data-phase="3"]) .fd-fire-leaf{transform:translateY(-131%) rotate(32deg)}
@keyframes fd-fire-unseat{0%{transform:none}35%{transform:rotate(32deg)}100%{transform:translateY(-131%) rotate(32deg)}}
@keyframes fd-fire-heat{0%{opacity:.30}100%{opacity:.76}}
.fd-fire-delivery{position:absolute;inset:0;pointer-events:none;z-index:3;clip-path:inset(0 0 36% 0)}
.fd-fire-delivery>button{pointer-events:auto}
.fd-fire-delivery>button[hidden]{display:none!important}
.fd-frame .fd-fire-delivery button.fd-cart{left:50%;top:64%;width:74%;height:auto;aspect-ratio:1.2;transform:translate(-50%,-100%);transform-origin:50% 100%;clip-path:none!important;isolation:isolate;filter:none;background:none!important;overflow:visible}
.fd-frame .fd-fire-delivery .fd-cart::before{display:block;position:absolute;inset:auto 10% 1% 10%;height:4%;background:#160904a6;filter:blur(2px);z-index:-1}
.fd-frame .fd-fire-delivery .fd-cart img.fd-cart-platform{position:absolute;inset:auto 0 0 0;width:100%;height:auto;aspect-ratio:750/213;object-fit:contain;opacity:1;z-index:0}
.fd-frame .fd-fire-delivery .fd-cart .fd-fire-chest{position:absolute;left:50%;bottom:14%;width:64%;height:auto;aspect-ratio:var(--fd-fire-chest-ratio,1);transform:translateX(-50%);display:block;z-index:1;pointer-events:none;filter:drop-shadow(0 2px 2px #160904)}
.fd-pane[data-phase="1"] .fd-fire-delivery button.fd-cart{top:46.8%;transform:translate(-50%,-100%) scale(.44);visibility:hidden}
.fd-pane[data-motion=turn] .fd-fire-delivery button.fd-cart{visibility:visible}
.fd-pane[data-motion=arrive] .fd-fire-delivery button.fd-cart{animation:fd-fire-tray 2400ms cubic-bezier(.36,.18,.32,1) both}
@keyframes fd-fire-tray{0%{top:46.8%;transform:translate(-50%,-100%) scale(.44)}100%{top:64%;transform:translate(-50%,-100%) scale(1)}}
.fd-pane[data-motion=arrive] .fd-fire-delivery .fd-cart-platform{animation:fd-fire-cool 2400ms ease-out both}
@keyframes fd-fire-cool{0%{filter:brightness(1.3) saturate(1.25) drop-shadow(0 2px 3px #ef793c)}100%{filter:none}}
.fd-frame .fd-fire-delivery button.fd-cart:not([data-r182-atlas=ready]){visibility:hidden!important}
.fd-frame .fd-fire-delivery button.fd-cart[disabled]{cursor:default;opacity:1!important}
.fd-scena .r134-custode{z-index:6!important}
@media(prefers-reduced-motion:reduce){.fd-pane[data-motion=turn] .fd-fire-leaf{animation:none;transform:translateY(-131%) rotate(32deg)}.fd-pane[data-motion=arrive] .fd-fire-delivery button.fd-cart,.fd-fire-heat,.fd-pane[data-motion=arrive] .fd-cart-platform{animation:none!important}}
"""
(out/'campagna/dischi-rame/scene.css').write_text(css)
