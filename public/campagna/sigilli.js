(() => {
'use strict';
const labels={
 "it": {
  "max": "LV max",
  "reached": "Livello massimo",
  "unavailable": "Potenziamento non disponibile per questo edificio.",
  "noInterior": "Questo edificio non ha un interno visitabile.",
  "restore": "Ripristina prima l’edificio.",
  "command": "Consulta le carte della tua collezione.",
  "hangar": "Gestisci le postazioni e le riparazioni delle Madri.",
  "shop": "Consulta il mercato e i pacchetti disponibili.",
  "challenges": "Consulta le missioni giornaliere.",
  "museum": "Esplora la Cripta e le sue postazioni."
 },
 "en": {
  "max": "LV max",
  "reached": "Maximum level",
  "unavailable": "No upgrade is available for this building.",
  "noInterior": "This building has no interior to enter.",
  "restore": "Restore the building first.",
  "command": "Browse your card collection.",
  "hangar": "Manage bays and Mother repairs.",
  "shop": "View the market and available packs.",
  "challenges": "View daily missions.",
  "museum": "Explore the Crypt and its stations."
 },
 "de": {
  "max": "LV max",
  "reached": "Höchststufe",
  "unavailable": "Für dieses Gebäude ist kein Ausbau verfügbar.",
  "noInterior": "Dieses Gebäude hat keinen begehbaren Innenraum.",
  "restore": "Repariere zuerst das Gebäude.",
  "command": "Sieh dir deine Kartensammlung an.",
  "hangar": "Verwalte Stellplätze und Reparaturen der Muttermaschinen.",
  "shop": "Öffne den Markt und die verfügbaren Pakete.",
  "challenges": "Sieh dir die täglichen Missionen an.",
  "museum": "Erkunde die Krypta und ihre Stationen."
 },
 "es": {
  "max": "NV máx",
  "reached": "Nivel máximo",
  "unavailable": "No hay mejoras disponibles para este edificio.",
  "noInterior": "Este edificio no tiene un interior accesible.",
  "restore": "Restaura primero el edificio.",
  "command": "Consulta tu colección de cartas.",
  "hangar": "Gestiona puestos y reparaciones de las Madres.",
  "shop": "Consulta el mercado y los paquetes disponibles.",
  "challenges": "Consulta las misiones diarias.",
  "museum": "Explora la cripta y sus estaciones."
 },
 "fr": {
  "max": "Niv. max",
  "reached": "Niveau maximum",
  "unavailable": "Aucune amélioration disponible pour ce bâtiment.",
  "noInterior": "Ce bâtiment ne possède pas d’intérieur accessible.",
  "restore": "Restaurez d’abord le bâtiment.",
  "command": "Consultez votre collection de cartes.",
  "hangar": "Gérez les emplacements et les réparations des Mères.",
  "shop": "Consultez le marché et les paquets disponibles.",
  "challenges": "Consultez les missions quotidiennes.",
  "museum": "Explorez la crypte et ses stations."
 },
 "zh": {
  "max": "满级",
  "reached": "已达最高等级",
  "unavailable": "此建筑暂无升级选项。",
  "noInterior": "此建筑没有可进入的内部区域。",
  "restore": "请先修复建筑。",
  "command": "查看收藏的卡牌。",
  "hangar": "管理机位和母机维修。",
  "shop": "查看市场和可用卡包。",
  "challenges": "查看每日任务。",
  "museum": "探索地穴及其站点。"
 }
};
const words=lang=>Object.hasOwn(labels,lang)?labels[lang]:labels.it;
const timers=new WeakMap();
function notice(root,message=''){
 const out=root.querySelector('.feedback');
 clearTimeout(timers.get(root));
 out.textContent=message;
 if(message)timers.set(root,setTimeout(()=>out.textContent='',3500));
}
function create(host,activate){
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`
 <style>
 *{box-sizing:border-box}
 .bar{z-index:4;color:#fff4d7}
 .bar{position:absolute;bottom:0;width:100%;height:91px;display:flex;align-items:flex-end;justify-content:center;gap:7px;padding-bottom:10px;background:linear-gradient(transparent,#071726 18%,#091827 65%,#030d17)}
.bar:before{content:'';position:absolute;inset:0 0 auto;height:29px;background:radial-gradient(ellipse at 50% 70%,#273b48 5%,#0b1925 53%,transparent 73%);clip-path:polygon(0 60%,32% 45%,38% 0,62% 0,68% 45%,100% 60%,100% 100%,0 100%)}
h2{position:absolute;top:1px;left:0;width:100%;margin:0;text-align:center;font:700 clamp(16px,5vw,21px)/28px Lora,Georgia,serif;text-shadow:0 2px 2px #000;color:#ffe7ae}
h2:before,h2:after{content:'';display:inline-block;width:min(12vw,72px);height:9px;margin:0 10px 3px;background:linear-gradient(90deg,transparent,#e6b461 78%,#fff5c3);clip-path:polygon(0 45%,87% 38%,91% 0,95% 40%,100% 50%,95% 60%,91% 100%,87% 62%,0 55%)}
h2:after{transform:scaleX(-1)}
button{border:none;background:none;cursor:pointer;position:relative;padding:0;width:125px;height:49px;filter:drop-shadow(0 3px 2px #000a);color:#fff4d3;--rim:linear-gradient(160deg,#fff1bc,#a96d29 30%,#ffebac 54%,#9f6628 85%,#ffdf87);--face:linear-gradient(#577389,#284457 48%,#173043 51%,#0d202f);--shape:polygon(0 9px,9px 0,calc(100% - 9px) 0,100% 9px,100% calc(100% - 9px),calc(100% - 9px) 100%,9px 100%,0 calc(100% - 9px));touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button:before,em,span,span:before{position:absolute;inset:0;clip-path:var(--shape);border-radius:inherit}
button:before{content:'';background:linear-gradient(#06080b 60%,#7b542c 83%,#442611 96%,#bd9050)}
em{bottom:5px;background:var(--rim);transition:transform 55ms}
span{inset:2px;display:flex;align-items:center;justify-content:center;gap:6px;background:var(--face);font:700 15px 'DejaVu Sans';text-shadow:0 2px 1px #000;box-shadow:inset 0 0 0 1px #231909,inset 0 2px #fff8cc91,inset 0 -2px #0009}
span:before{content:'';inset:3px;border:1px solid #fff4bb42}
svg{width:23px;height:23px;filter:drop-shadow(0 1px 1px #0007);color:#ffde94}
.enter span{font-size:18px;text-shadow:0 1px #fff6}
.enter svg{color:#432207;width:27px;height:27px;filter:drop-shadow(0 1px #fff6)}
button:is(:active,.down) em{transform:translateY(5px)}
button:is(:active,.down) span{box-shadow:inset 0 5px 6px #000b,inset 0 -2px #fff9;background:linear-gradient(#09131a,#344553);color:white;text-shadow:0 1px #000}
button.enter:is(:active,.down) span{background:linear-gradient(#753910,#b56718 70%,#f2ab47)}
button:is(:active,.down) svg{color:white;filter:none}
.bar{background:linear-gradient(transparent,#081c23 18%,#10363c,#041416);gap:clamp(0px,calc(50vw - 163px),17px);padding-bottom:6px}
button{--shape:none;border-radius:50%;height:55px}
.enter{width:116px;margin:0;border-radius:30px;--face:radial-gradient(ellipse at 50% 0%,#4fe4d2,#008c87 47%,#064045 75%);color:white}
.enter span{flex-direction:column;gap:0;text-shadow:0 2px 1px #01272b;font:700 16px/17px Lora,Georgia,serif}
.enter svg{color:#fff2b0;height:24px}
button:not(.enter) span{background:radial-gradient(circle at 44% 15%,#4f7980,#112f3a 75%);padding-bottom:10px}
i{position:absolute;top:28px;width:86px;background:linear-gradient(#36545a,#0d252d);border:1px solid #d5ae69;line-height:20px;font-style:normal;clip-path:polygon(0 0,100% 0,93% 50%,100% 100%,0 100%,7% 50%);font-size:14px}
 i:lang(de),i:lang(fr){font-size:12px}
.down span,button:active span{background:linear-gradient(#03141c,#0d635d)!important}
.bar button:not(.enter,.close){width:86px;margin:0 clamp(0px,calc(25vw - 72px),7.5px)}
.bar button:not(.enter,.close):before,.bar button:not(.enter,.close) em{left:15.5px;right:15.5px}

 button:focus-visible{outline:2px solid white;outline-offset:2px}
 .close{position:absolute;top:0;right:0;width:44px;height:44px;color:#ffe3a6;font:24px/30px system-ui;padding-bottom:14px;filter:none}
 .close:before{content:none}
 @media(prefers-reduced-motion:reduce){em{transition:none}}

 [hidden]{display:none!important}
 .bar{z-index:40}
 .bar.city h2,.bar.long h2{padding:0 38px;white-space:normal;line-height:16px;font-size:clamp(13px,3.8vw,17px);display:grid;place-items:center;height:32px;top:-3px}
 .bar.city h2:before,.bar.city h2:after,.bar.long h2:before,.bar.long h2:after{content:none}
 .bar.city{position:fixed;left:0;bottom:0;z-index:1000}
 .bar.city:before{background:#081c23;clip-path:none;top:-4px}
 .note,.feedback{position:absolute;bottom:95px;left:0;width:100%;background:#081c23ec;text-align:center;padding:3px 6px;font:600 12px/15px system-ui;color:#ffe7ae;pointer-events:none}
 .note:empty,.feedback:empty{display:none}
 .feedback{z-index:2;background:#092732;color:#fff2c7}
 .note:not(:empty)+.feedback{bottom:116px}
 .feedback{font-size:14px;line-height:18px;padding:6px 10px}
 .bar.city .enter b{font-size:14px;line-height:1.1}
 .bar.city i{font-size:12px}
 .bar.city .up i{width:clamp(88px,28vw,106px);font:700 12px/20px system-ui}
 @media(max-width:360px){.bar.city .up i{font-size:11px}}
 .bar.city .enter b{max-width:100px;line-height:14px}
 .bar.city .enter:has(b) svg{flex-shrink:1;min-height:14px}
 .bar.city h2:focus{outline:none;text-decoration:underline;text-underline-offset:3px}
 .bar.city .up:disabled{filter:grayscale(1)}
 .bar.city button:disabled{opacity:.72;cursor:default}
 @media(max-width:340px){.bar.city .enter{width:106px}.bar.city i{font-size:11px}}
 </style>
 <div class="bar"><div class="note" role="status"></div><div class="feedback" role="status" aria-atomic="true"></div><h2 aria-live="polite"></h2>
  <button type="button" class="info"><em><span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 11h2v6m-2 0h4M12 7v.5" stroke-width="2.5"/></svg><i>Info</i></span></em></button>
  <button type="button" class="enter"><em><span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10a8 8 0 1 1 16 0v10h-4V10a4 4 0 0 0-8 0v10z" fill="currentColor" stroke="none"/><path d="M2 21h7m6 0h7M3 11h6m6 0h6M12 12v8m-3-3 3 3 3-3"/></svg><b>Entra</b></span></em></button>
  <button type="button" class="up"><em><span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m3 13 9-9 9 9-9-5zM3 21l9-9 9 9-9-5z" fill="currentColor"/></svg><i>Migliora</i></span></em></button>
  <button class="close" type="button" aria-label="Vista villaggio" title="Vista villaggio">×</button>
 </div>`;
 for(const button of root.querySelectorAll('button:not(.close)')){
  let timer,started;
  function press(){
   clearTimeout(timer);
   started=performance.now();
   button.classList.add('down');
  }
  function release(){
   clearTimeout(timer);
   timer=setTimeout(()=>button.classList.remove('down'),Math.max(0,170-(performance.now()-started)));
  }
  button.onpointerdown=event=>{
   if(event.button!==0)return;
   press();
   button.setPointerCapture(event.pointerId);
  };
  button.onpointercancel=button.onlostpointercapture=button.onpointerup=button.onblur=release;
  button.onkeydown=event=>{
   if(event.key!==' '&&event.key!=='Enter')return;
   if(event.repeat){event.preventDefault();return;}
   press();
  };
  button.onkeyup=release;
  button.onclick=event=>{
   if(!button.classList.contains('down'))press();
   release();
   const bounds=button.getBoundingClientRect();
   if(event.detail&&(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom))return;
   const version=host.actionVersion;
   setTimeout(()=>{
    if(host.hidden||button.hidden||button.disabled||version!==host.actionVersion)return;
    activate(button);
   },Math.max(0,140-(performance.now()-started)));
  };
 }
 return root;
}
window.Jade={create,notice,words};
})();
