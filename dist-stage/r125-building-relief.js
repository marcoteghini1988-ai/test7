/* R125 — visual response only. Native selection/panels stay in their own handlers. */
(()=>{"use strict";
 if(window.__eclissiR125Relief)return;
 const active=new WeakMap();
 const reduce=matchMedia("(prefers-reduced-motion: reduce)");
 const idMatch=(node,id)=>node.dataset.edificioHome===id||node.dataset.edificio===id;
 function targetsFor(id){
  const home=[...document.querySelectorAll("button[data-edificio-home]")].find(node=>idMatch(node,id)&&node.getClientRects().length);
  if(home){const visual=home.querySelector(".arena-corpo.pronto,.volume-edificio")||home.querySelector(":scope>img");return [visual,home.querySelector(":scope>.r9-mission-screen")].filter(Boolean);}
  const app=document.getElementById("app"),stage=document.getElementById("strutture");
  if(!stage||app?.dataset.scena!=="citta")return [];
  if(app.dataset.citta==="luce"&&app.dataset.arenaNelTerreno==="true"&&id==="arena")return [stage.querySelector(".arena-luce-facciata")].filter(Boolean);
  const plot=[...stage.querySelectorAll(".edificio-unita[data-edificio],button.edificio[data-edificio]")].find(node=>idMatch(node,id)&&node.getClientRects().length);
  if(!plot)return [];
  if(plot.classList.contains("edificio-unita")){
   const art=plot.querySelector(".corpo-fulmine")||plot.querySelector("img.edificio");
   return [art,...[...plot.querySelectorAll(":scope>.arena-varco,:scope>.impianto")].filter(node=>getComputedStyle(node).display!=="none"&&!node.hidden)].filter(Boolean);
  }
  return [plot.querySelector(".volume-corpo")||plot.querySelector(".edificio-foto")].filter(Boolean);
 }
 function pulse(target,id,distance){
  const prev=active.get(target),computed=getComputedStyle(target);
  const from=prev?{translate:computed.translate,scale:computed.scale,filter:computed.filter}:null;
  if(prev)prev.cancel();
  const base=getComputedStyle(target);
  const filter=base.filter==="none"?"":base.filter+" ";
  const neutral={translate:base.translate==="none"?"0px 0px":base.translate,scale:base.scale==="none"?"1":base.scale,filter:base.filter};
  const rect=target.getBoundingClientRect();
  const dy=distance;
  const small=reduce.matches;
  const peak={translate:small?neutral.translate:"0px "+(-dy)+"px",scale:neutral.scale,filter:filter+"brightness(1.055)"};
  target.dataset.r125Relief="true";
  target.dataset.r125Building=id;
  const animation=target.animate([{...(from||neutral),offset:0,easing:"cubic-bezier(.16,.7,.25,1)"},{...peak,offset:.34,easing:"cubic-bezier(.3,0,.4,1)"},{...neutral,offset:1}],{duration:500,fill:"none"});
  active.set(target,animation);
  const finish=()=>{if(active.get(target)!==animation)return;active.delete(target);delete target.dataset.r125Relief;delete target.dataset.r125Building;};
  animation.addEventListener("finish",finish,{once:true});animation.addEventListener("cancel",finish,{once:true});
 }
 // Native event occurs before the actual handler toggles selection. It is an
 // observational hook: no prevented default, no synth clicks, no state writes.
 window.addEventListener("eclissi:r92-building",e=>{const id=e.detail?.id;if(typeof id!=="string")return;const targets=targetsFor(id);if(!targets.length)return;const main=targets[0].getBoundingClientRect(),distance=Math.max(3,Math.min(6,main.height*.035));for(const target of targets)pulse(target,id,distance);});
 Object.defineProperty(window,"__eclissiR125Relief",{value:true});
})();
