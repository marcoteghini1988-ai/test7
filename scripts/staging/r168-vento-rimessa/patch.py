from pathlib import Path
R=Path(__file__).parent
p=R/'base/campagna/vento-interni/salvage.js';s=p.read_text()
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a));s=s.replace(a,b)
replace("const isClaimed=()=>['trovato','usato'].includes(gemState());\n\nfunction open", "const isClaimed=()=>['trovato','usato'].includes(gemState());\n// The same physical, predecoded 36-frame model used in the approved lower room.\nlet r168Warm=null,r168Opening=false,r168Art=null;\nconst r168Load=()=>r168Warm??=(import(new URL('../../r156-fragment-rewards.mjs',base).href).then(async m=>({m,a:await m.fragmentChestAtlas('vento')})).then(v=>(r168Art=v,v)).catch(e=>{r168Warm=null;throw e}));\nif(new URLSearchParams(location.search).get('c')==='vento')void r168Load().catch(()=>{});\n\nfunction open")
replace("if(opened||window.__eclissiStageStorage!==true)return false;\n opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null,fragmentRewards=null;", "if(opened||r168Opening||window.__eclissiStageStorage!==true)return false;\n if(!r168Art){r168Opening=true;r168Load().then(()=>{r168Opening=false;if(!document.hidden&&window.frameElement?.isConnected!==false)open({onClose,onUpdate})}).catch(e=>{r168Opening=false;console.warn('R168 upper chest atlas',e);onClose?.()});return true;}\n opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null,fragmentRewards=null,chestAnimating=false;")
replace("b.dataset.chest=i;b.append(art('baule','wr-closed'),art('baule-aperto','wr-open'),mk('strong','wr-letter'));return b", "b.dataset.chest=i;const canvas=mk('canvas','wr-r168-art');canvas.setAttribute('aria-hidden','true');b.style.setProperty('--wr-r168-ratio',r168Art.a.W+'/'+r168Art.a.H);r168Art.m.paintFragmentChest(canvas,r168Art.a,s.count>=t?1:0);b.append(canvas,mk('strong','wr-letter'));return b")
replace("let upstairs=mode==='upper',can=!panelMode&&mode!=='moving';", "let upstairs=mode==='upper',can=!panelMode&&!chestAnimating&&!d.dataset.boarding&&mode!=='moving';")
replace("exit.disabled=!upstairs;footer.hidden=!upstairs||s.count>=5||!!panelMode;", "exit.disabled=!upstairs||chestAnimating||!!d.dataset.boarding;footer.hidden=!upstairs||s.count>=5||!!panelMode||chestAnimating||!!d.dataset.boarding;")
replace("window.EclissiRigidChests.attach(b,'vento',b.querySelector('.wr-closed').src,b.querySelector('.wr-open').src,yes,b.querySelector('.wr-letter'));b.querySelector('.wr-letter').textContent=yes?s.code[i]:'';", "if(!chestAnimating){r168Art.m.paintFragmentChest(b.querySelector('canvas'),r168Art.a,yes?1:0);b.querySelector('.wr-letter').textContent=yes?s.code[i]:'';}")
replace("if(mode!=='upper'||panelMode||s.count>=5)return;", "if(mode!=='upper'||panelMode||chestAnimating||s.count>=5)return;")
replace("panel.append(btn('Simula un amico · metti una moneta',()=>{", "panel.append(btn('Simula un amico · metti una moneta',async()=>{")
replace("const i=thresholds.indexOf(s.count);if(i>=0)window.EclissiRewardFx?.chestOpen('vento');", "const i=thresholds.indexOf(s.count);if(i>=0){chestAnimating=true;panelClose();message('Il baule si apre…');const b=chests[i];b.querySelector('.wr-letter').textContent='';window.EclissiRewardFx?.chestOpen('vento-letter-'+i);try{await r168Art.m.animateFragmentChest(b.querySelector('canvas'),r168Art.a,()=>d.isConnected&&chestAnimating);if(!d.isConnected)return;}finally{chestAnimating=false;}update();}")
replace("if(panelMode||mode!=='upper')return;if(s.count<thresholds[i])", "if(panelMode||chestAnimating||mode!=='upper')return;if(s.count<thresholds[i])")
replace("if(panelMode||mode!=='upper'||s.unlocked)return;", "if(panelMode||chestAnimating||mode!=='upper'||s.unlocked)return;")
replace("if(fragmentRewards?.busy()||mode==='moving'||panelMode||d.dataset.boarding||!s.unlocked||mode===target)return;", "if(fragmentRewards?.busy()||chestAnimating||mode==='moving'||panelMode||d.dataset.boarding||!s.unlocked||mode===target)return;")
replace("if(mode!=='upper'||panelMode||d.dataset.boarding)return;", "if(mode!=='upper'||panelMode||chestAnimating||d.dataset.boarding)return;")
# Base landing photo is untouched. Chest/pedestal projections remain the same at every frame.
css=(R/'base/campagna/vento-interni/salvage.css').read_text()+'''\n/* R168: upper letters use the real 36-frame R156 atlas with the base planted on its plinth. */\n.vento-rimessa .wr-chest[data-chest]{top:64.7%!important;height:auto!important;min-height:0;aspect-ratio:var(--wr-r168-ratio,1/1);transform:translate(-50%,-100%);width:18.5%;isolation:isolate;overflow:visible}\n.vento-rimessa .wr-chest[data-chest="0"]{left:18.3%}.vento-rimessa .wr-chest[data-chest="1"]{left:50%}.vento-rimessa .wr-chest[data-chest="2"]{left:81.7%}\n.vento-rimessa .wr-chest .wr-r168-art{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;position:absolute;inset:0}\n.vento-rimessa .wr-chest::before{left:5%;right:5%;height:10%;bottom:-1%;background:radial-gradient(ellipse,#15110cc4,transparent 72%);filter:blur(1.5px)}\n.vento-rimessa .wr-chest .wr-letter{left:50%;bottom:32%;top:auto;transform:translateX(-50%);color:#fff2c7;text-shadow:0 2px 3px #24130b;font-weight:850;font-size:clamp(.85rem,3vmin,1.3rem)}
.wr-r168-parked{position:absolute;left:34%;top:35%;width:32%;height:24%;z-index:1;overflow:hidden;pointer-events:none;visibility:hidden}
.vento-rimessa[data-unlocked=true] .wr-r168-parked{visibility:visible}
.wr-r168-parked img{position:absolute;width:100%;height:100%;inset:0;pointer-events:none;object-fit:fill}
.wr-r168-parked .wr-r168-parked-view{object-fit:cover;object-position:50% 40%}
/* Keep the actual departure station present until the first canvas frame. */
.vento-rimessa[data-mode=moving][data-direction=up] .wr-lower-scene{opacity:1}.vento-rimessa[data-mode=moving][data-direction=up] .wr-upper-scene{opacity:0}\n'''
# New camera route injected separately from authored atlas and existing shared reward logic.
original=s.index(' async function cable(');end=s.index(' return Object.freeze({stairs,cable,',original)
s=s[:original]+(R/'ride.mjs').read_text()+s[end:]
replace("platform=art('cabina','wr-cabina'),shaftView", "platform=art('r168-cabin-interior','wr-cabina'),shaftView")
replace("lowerScene.append(lower,art('cabina','wr-parcheggiato'));", "lowerScene.append(lower);const parked=mk('div','wr-r168-parked');parked.setAttribute('aria-hidden','true');parked.append(art('route-return','wr-r168-parked-view'),art('r168-cabin-interior','wr-r168-parked-frame'));upperScene.append(parked);")
replace("d.dataset.boarding='true';fragmentRewards?.refresh();", "d.dataset.boarding='true';update();fragmentRewards?.refresh();")
for f,v in [('salvage.js',s),('salvage.css',css)]:
 out=R/'candidate/campagna/vento-interni'/f;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(v)
