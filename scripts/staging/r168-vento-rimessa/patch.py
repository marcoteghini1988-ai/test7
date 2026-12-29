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
replace("lowerScene.append(lower,art('cabina','wr-parcheggiato'));", "lowerScene.append(lower);const parked=mk('div','wr-r168-parked');parked.setAttribute('aria-hidden','true');parked.append(art('route','wr-r168-parked-view'),art('r168-cabin-interior','wr-r168-parked-frame'));upperScene.append(parked);")
replace("d.dataset.boarding='true';fragmentRewards?.refresh();", "d.dataset.boarding='true';update();fragmentRewards?.refresh();")

# Preserve real 2.5D gameplay objects in the camera plate rather than making
# them disappear when the view changes from the DOM to its journey canvas.
replace("  const entrance=down?upper:lower,arrival=down?lower:upper;\n  await Promise.allSettled([route.decode(),tower.decode(),platform.decode(),entrance.decode(),arrival.decode()]);", """  const entrance=down?upper:lower,arrival=down?lower:upper,approach=art(down?'r168-approach-refuge':'r168-approach-rimessa');
  await Promise.allSettled([route.decode(),tower.decode(),platform.decode(),approach.decode(),entrance.decode(),arrival.decode(),gem.querySelector('img')?.decode()]);
  if(![route,tower,platform,approach,entrance,arrival].every(x=>x.naturalWidth)){delete d.dataset.boarding;update();message('La cabina non è ancora pronta. Riprova.');return;}""")
replace("  await EclissiTravelR7.cable({host:d,from:entrance,to:arrival,route,tower,cabin:platform,outbound:down", "  try{const arrived=await EclissiTravelR7.cable({host:d,from:stationSnapshot(entrance,from),to:stationSnapshot(arrival,target),route,tower,cabin:platform,approach,outbound:down")
replace("   (down&&!gem.hidden?gem:lift).focus({preventScroll:true});\n  }});","   (down&&!gem.hidden?gem:lift).focus({preventScroll:true});\n  }});if(!arrived&&d.isConnected){delete d.dataset.boarding;mode=from;update();message('Il viaggio non è riuscito. Riprova.');}}catch(e){if(d.isConnected){delete d.dataset.boarding;delete d.dataset.ridePhase;delete d.dataset.rideProgress;mode=from;update();message('Il viaggio non è riuscito. Riprova.');}console.warn('R168 cable route',e);}")
replace(" async function travel(target){", """ // Compose the actual fixed, already-open chests and found items into a
 // resolution-matched landing plate for the camera, so they remain in the
 // physical station as the player walks past them and reappear on return.
 function stationSnapshot(img,side){
  const rect=d.getBoundingClientRect(),c=document.createElement('canvas'),factor=Math.min(1.7,1200/Math.max(1,rect.width),1700/Math.max(1,rect.height));c.width=Math.max(1,Math.round(rect.width*factor));c.height=Math.max(1,Math.round(rect.height*factor));const W=c.width,H=c.height,baseCtx=c.getContext('2d'),foreground=document.createElement('canvas');foreground.width=W;foreground.height=H;const g=foreground.getContext('2d');baseCtx.drawImage(img,0,0,W,H);
  if(side==='upper'&&s.unlocked){const x=W*.34,y=H*.35,w=W*.32,h=H*.24,iw=shaft.naturalWidth,ih=shaft.naturalHeight,sc=Math.max(w/iw,h/ih);baseCtx.save();baseCtx.beginPath();baseCtx.rect(x,y,w,h);baseCtx.clip();baseCtx.drawImage(shaft,x+(w-iw*sc)*.5,y+(h-ih*sc)*.40,iw*sc,ih*sc);baseCtx.drawImage(platform,x,y,w,h);baseCtx.restore();}
  function overlay(canvas,x,y,width,letter=''){if(!canvas?.width||!canvas?.height)return;const w=W*width,h=w*canvas.height/canvas.width,dx=W*x-w/2,dy=H*y-h;g.save();g.shadowColor='#16110b77';g.shadowBlur=W*.006;g.shadowOffsetY=W*.005;g.drawImage(canvas,dx,dy,w,h);g.restore();if(letter){g.font='850 '+Math.max(14,W*.035)+'px Georgia';g.textAlign='center';g.fillStyle='#fff2c7';g.shadowColor='#24130b';g.shadowBlur=2;g.fillText(letter,W*x,dy+h*.69);g.shadowBlur=0;}}
  if(side==='upper'){for(const [i,b] of chests.entries())overlay(b.querySelector('.wr-r168-art'),[.183,.5,.817][i],.647,.185,s.count>=thresholds[i]?s.code[i]:'');}
  else{if(!isClaimed()){const a=gem.querySelector('img');if(a?.naturalWidth){const sw=W*.14,sh=H*.11,scale=Math.min(sw/a.naturalWidth,sh/a.naturalHeight),w=a.naturalWidth*scale,h=a.naturalHeight*scale;g.drawImage(a,W*.5-w/2,H*.53-h,w,h);}}const rewards=[...lowerScene.querySelectorAll('.r156-fragment-chest')];for(const [i,b] of rewards.entries())overlay(b.querySelector('canvas'),[.29,.71][i],.73,.18);}
  baseCtx.drawImage(foreground,0,0);c.r168Background=img;c.r168Foreground=foreground;return c;
 }
 async function travel(target){""")

for f,v in [('salvage.js',s),('salvage.css',css)]:
 out=R/'candidate/campagna/vento-interni'/f;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(v)
