from pathlib import Path
import sys
R=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).parent/'base'
out=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parent/'candidate'
p=R/'campagna/terra-interiors/other.js';s=p.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a));s=s.replace(a,b)
repl("'gallery1','gallery2','gallery3','gallery1-open'", "'gallery1','gallery2','gallery3','r184-gallery3-clear','r184-gallery-recess','r184-plinth','gallery1-open'")
a=""" const {d,frame,status,panel,show,hide,timeout,fx}=ui,K='eclissi.collaudo.terra.galleria.v1';
 const actorDimensions=[[390,870],[342,868],[357,868]];
 let cleared=Math.max(0,Math.min(3,Number(read(K,0))||0)),room=Math.min(cleared,2),busy=false;
 const pair=r170Pair({city:'terra',gemTitle:'Gemma Terra',clueTitle:'Indizio 9 · Gravità',media:base,dialog:d,status,visible:()=>true,ready:()=>room===2&&cleared===3&&!busy&&panel.hidden,fx:()=>fx('gem'),review:true});
 function render(){d.dataset.room=String(room+1);d.dataset.cleared=String(cleared);frame.replaceChildren(art('gallery'+(room+1)+(cleared>room&&room<2?'-open':''),'tr-bg'));let g=guards[room];"""
b=""" const {d,frame,status,panel,show,hide,lock,timeout,fx}=ui,K='eclissi.collaudo.terra.galleria.v1';
 const actorDimensions=[[390,870],[342,868],[357,868]];
 let cleared=Math.max(0,Math.min(3,Number(read(K,0))||0)),room=Math.min(cleared,2),busy=false,finalScene=null,finalMoving=false;
 const pair=r170Pair({city:'terra',gemTitle:'Gemma Terra',clueTitle:'Indizio 9 · Gravità',media:base,dialog:d,status,visible:()=>room===2&&(cleared===3||finalMoving),ready:()=>room===2&&cleared===3&&!busy&&panel.hidden,fx:()=>fx('gem'),review:true});
 // R184: the original vault door rolls aside within its actual circular rim;
 // the original plinth is a separate fixed-proportion piece and carries the
 // real reward buttons while moving along the authored rails.
 function buildFinal(bg){
  const recess=mk('div','tr-final-recess'),aperture=art('r184-gallery-recess','tr-final-aperture'),shutter=mk('div','tr-final-shutter'),leaf=mk('div','tr-final-door-leaf'),carriage=mk('div','tr-final-carriage'),plinth=art('r184-plinth','tr-final-plinth');
  const x=.257,y=.352,w=.486,h=.273375;
  const place=(el)=>Object.assign(el.style,{left:100*x+'%',top:100*y+'%',width:100*w+'%',height:100*h+'%'});
  place(recess);place(shutter);leaf.style.backgroundImage='url("'+bg.src+'")';leaf.style.backgroundSize=100/w+'% '+100/h+'%';leaf.style.backgroundPosition=100*x/(1-w)+'% '+100*y/(1-h)+'%';
  recess.append(aperture);shutter.append(leaf);carriage.append(plinth,pair.group);frame.append(recess,carriage,shutter);
  frame.dataset.r184Stage=cleared===3?'open':'locked';pair.group.hidden=cleared!==3;
  finalScene={bg,recess,aperture,shutter,leaf,carriage,plinth};
  if(cleared===3)pair.refresh();
 }
 function render(){d.dataset.room=String(room+1);d.dataset.cleared=String(cleared);status.hidden=false;delete frame.dataset.r184Stage;finalScene=null;
  const bg=art(room===2?'r184-gallery3-clear':'gallery'+(room+1)+(cleared>room&&room<2?'-open':''),'tr-bg');frame.replaceChildren(bg);let g=guards[room];if(room===2)buildFinal(bg);"""
repl(a,b)
repl("else {frame.append(pair.group);pair.refresh();}", "else {pair.refresh();}")
a=""" function story(g){if(busy)return;show(g.n,g.r);const portrait=mk('div','tr-portrait-hd');portrait.append(art('custode-'+(room+1),'tr-portrait-native'));panel.append(portrait,mk('p','',g.line),button('Sfida',()=>{hide();busy=true;d.dataset.motion='apertura';window.__eclissiR82Local.play(d,"rock",reduced.matches?.12:1.6);if(room<2){const open=art('gallery'+(room+1)+'-open','tr-bg tr-opened');frame.append(open);}status.textContent='Il custode libera il passaggio…';timeout(()=>{cleared=Math.max(cleared,room+1);save(K,cleared);delete d.dataset.motion;busy=false;render();if(cleared===3){pair.reveal();pair.focus();}},1450)},'jade-key tr-btn','Sfida senza duello nella prova'),button('Chiudi',hide));}"""
b=""" async function openFinal(){
  if(!finalScene||busy||room!==2||cleared>=3)return;
  busy=true;lock(true);status.textContent='Il custode libera il passaggio…';
  // Decode the exact empty room, real door recess, original pedestal and
  // both physical reward icons before uncovering anything.
  try{await Promise.all([finalScene.bg,finalScene.aperture,finalScene.plinth,...pair.group.querySelectorAll('img')].map(img=>img.decode()));}
  catch{busy=false;lock(false);status.textContent='Il passaggio non è pronto. Riprova.';return;}
  if(!d.isConnected)return;
  frame.querySelector('.tr-actor')?.remove();finalMoving=true;pair.refresh();status.hidden=false;status.textContent='La porta si apre…';
  frame.dataset.r184Stage='opening';window.__eclissiR82Local.play(d,'rock',reduced.matches?.12:1.8,.66);
  timeout(()=>{
   frame.dataset.r184Stage='advance';status.textContent='L’altare avanza lungo le rotaie…';window.__eclissiR82Local.play(d,'trolley',reduced.matches?.12:2.55,.57);
   timeout(()=>{
    cleared=3;save(K,cleared);d.dataset.cleared='3';frame.dataset.r184Stage='open';finalMoving=false;busy=false;lock(false);
    if(!reduced.matches)window.__eclissiR82Local.play(d,'brake',.40,.43);
    pair.refresh();window.EclissiRewardFx?.play('reveal');pair.focus();
   },2450);
  },1800);
 }
 function story(g){if(busy)return;show(g.n,g.r);const portrait=mk('div','tr-portrait-hd');portrait.append(art('custode-'+(room+1),'tr-portrait-native'));panel.append(portrait,mk('p','',g.line),button('Sfida',()=>{hide();if(room===2){void openFinal();return;}busy=true;d.dataset.motion='apertura';window.__eclissiR82Local.play(d,"rock",reduced.matches?.12:1.6);const open=art('gallery'+(room+1)+'-open','tr-bg tr-opened');frame.append(open);status.textContent='Il custode libera il passaggio…';timeout(()=>{cleared=Math.max(cleared,room+1);save(K,cleared);delete d.dataset.motion;busy=false;render();},1450)},'jade-key tr-btn','Sfida senza duello nella prova'),button('Chiudi',hide));}"""
repl(a,b)
q=out/'campagna/terra-interiors/other.js';q.parent.mkdir(parents=True,exist_ok=True);q.write_text(s)
css=(R/'campagna/terra-interiors/other.css').read_text()
css+="""
/* R184, only Gallerie della Vena Nera final. Original arch remains the fixed
 * architecture; independent authored recess and extracted exact bronze plinth.
 * The genuine loot icons travel as one rigid assembly, not via a second popup. */
#gallerie-vena-nera .tr-final-recess,#gallerie-vena-nera .tr-final-shutter{position:absolute;overflow:hidden;border-radius:50%;pointer-events:none;visibility:hidden}
#gallerie-vena-nera .tr-final-recess{z-index:1;background:#46301d}
#gallerie-vena-nera .tr-final-aperture{position:absolute;inset:0;width:100%;height:100%;object-fit:fill}
#gallerie-vena-nera .tr-final-shutter{z-index:5}
#gallerie-vena-nera .tr-final-door-leaf{position:absolute;inset:0;background-repeat:no-repeat;transform:none;transform-origin:50% 50%}
#gallerie-vena-nera .tr-final-carriage{position:absolute;inset:0;pointer-events:none;visibility:hidden;z-index:3;transform-origin:50% 69.41%;transform:translateY(-10.6%) scale(.44);isolation:isolate}
#gallerie-vena-nera .tr-final-plinth{position:absolute;left:30.818%;top:56.22%;width:38.26%;height:14.95%;object-fit:fill;pointer-events:none}
#gallerie-vena-nera .tr-final-carriage .r170-landmark-pair{z-index:2}
#gallerie-vena-nera .tr-final-carriage .r170-landmark-reward:disabled{opacity:1!important;pointer-events:none}
#gallerie-vena-nera .tr-final-carriage .r170-landmark-item{transform:none}
#gallerie-vena-nera .tr-frame:is([data-r184-stage=opening],[data-r184-stage=advance],[data-r184-stage=open]) :is(.tr-final-recess,.tr-final-shutter,.tr-final-carriage){visibility:visible}
#gallerie-vena-nera .tr-frame[data-r184-stage=opening] .tr-final-door-leaf{animation:tr-final-roll-aside 1800ms cubic-bezier(.36,.03,.35,1) both}
#gallerie-vena-nera .tr-frame:is([data-r184-stage=advance],[data-r184-stage=open]) .tr-final-door-leaf{transform:translateX(131%) rotate(35deg)}
@keyframes tr-final-roll-aside{0%{transform:none}32%{transform:rotate(28deg)}100%{transform:translateX(131%) rotate(35deg)}}
#gallerie-vena-nera .tr-frame[data-r184-stage=advance] .tr-final-carriage{animation:tr-final-rail-advance 2450ms cubic-bezier(.35,.15,.3,1) both}
#gallerie-vena-nera .tr-frame[data-r184-stage=open] .tr-final-carriage{transform:none}
@keyframes tr-final-rail-advance{from{transform:translateY(-10.6%) scale(.44)}to{transform:none}}
@media(prefers-reduced-motion:reduce){#gallerie-vena-nera .tr-frame[data-r184-stage=opening] .tr-final-door-leaf{animation:none;transform:translateX(131%) rotate(35deg)}#gallerie-vena-nera .tr-frame[data-r184-stage=advance] .tr-final-carriage{animation:none;transform:none}}
"""
(out/'campagna/terra-interiors/other.css').write_text(css)
