(()=>{'use strict';
 if(window.__r164UniformUI)return; window.__r164UniformUI=true;
 const href=new URL('r164-unified-ui.css',document.currentScript.src).href;
 const roots=new WeakSet,frames=new WeakSet;
 const panel='.r109-home-upgrade,.stage-prism-compact,.market-prism-confirm,.regional-market-resident-dialog,.mother-card-dialog,.r112-owned-catalog,.kit40-detail,dialog.r7-arena-desk,dialog[data-r130-info=true],.arena-room dialog[data-r126-guide=true],.arena-room dialog:has(header.arena-attendant-dialog),.fa-rules,.fa-speech,.tf-speech,.tf-baule-vignetta,.cgc-confirm,.cc-overlay,.ib-dialogue,.ib-prize,.term-speech,.term-prize,.wl-prize,.wl-vignetta,.loggia-vignetta,.specchi-vignetta,.braciere-vignetta,.braciere-premio,.pendolo-vignetta,.pendolo-premio,.castello-vignetta,.castello-premio,.mc-panel,.fc-panel,.gvcs-panel,.wr-panel,.tr-panel,.rai-panel,.oc-panel,.iturb-panel,.fd-vignetta,.vt-resident-speech,.shg-residents .shg-bubble,.r127-crypt-gate[data-r127-guide=true],.r128-iva-inside,.r130-mother-panel,.f3d-escort-overlay,.live-choice-panel';
 const textControls='button:is(.jade-key,.fc-command,.tf-way,.tf-avanti,.fd-action,.fd-quiet,.fd-reset,.lsc-action,.lsc-quiet,.lsc-reset,.mc-action,.fc-action,.gvcs-action,.wr-action,.tr-btn,.rai-action,.oc-action,.iturb-action,.term-btn,.pendolo-btn,.castello-btn,.braciere-btn,.loggia-btn,.cc-action,.cgc-button,.vt-resident-next,.mother-card-close,.live-choice-confirm,.live-choice-cancel)';
 const excluded='.r130-mother-card,button.r127-door-socket,button.kit40-info-top,button.kit40-repair-action,.arena-room .arena-actions button:not(dialog *),[data-citta-room-back],.eclissi-room-return,.f1-return,.fa-exit,.fc-return,.tf-exit,.cgc-exit,.tf-listen,.tf-zoom,.fd-wheel-step,.lsc-wheel-step,[role=slider],.r163-lock-view *,.r163-lock-panel *';
 const actionText=/[\p{L}]{2,}/u, secondary=/^(?:annulla|cancel|indietro|back|chiudi|close|no|rifiuta|decline|rinuncia|non ora|not now|salta|skip)\b/i;
 function button(b){
   if(b.matches(excluded)||b.querySelector('img,canvas,video'))return;
   const t=(b.textContent||'').trim();
   if(!actionText.test(t))return; // preserve pictograms and invisible physical hotspots
   const c=b.className?.toString()||'';
   b.dataset.r164Action=(secondary.test(t)||/live-choice-cancel|shg-skip/.test(c))?'secondary':'primary';
 }
 function walk(node){
   if(!node||!node.querySelectorAll)return;
   if(node.matches?.(textControls)||node.matches?.('button')&&node.closest(panel))button(node);
   for(const b of node.querySelectorAll(textControls))button(b);
   if(node.matches?.(panel))for(const b of node.querySelectorAll('button'))button(b);
   for(const p of node.querySelectorAll(panel))for(const b of p.querySelectorAll('button'))button(b);
   if(node.matches?.('iframe'))frame(node);
   for(const f of node.querySelectorAll('iframe'))frame(f);
 }
 function frame(f){
   const ready=()=>{try{if(f.contentDocument?.documentElement)install(f.contentDocument)}catch{}};
   if(!frames.has(f)){frames.add(f);f.addEventListener('load',ready)}ready();
 }
 function install(d){
   if(roots.has(d)||!d.documentElement)return; roots.add(d);
   const css=d.createElement('link');css.rel='stylesheet';css.href=href;css.dataset.r164Ui='native';(d.head||d.documentElement).append(css);
   walk(d);
   const Observer=d.defaultView?.MutationObserver||MutationObserver;
   new Observer(records=>{for(const r of records){
     if(r.type==='characterData'){const b=r.target.parentElement?.closest('button');if(b&&(b.matches(textControls)||b.closest(panel)))button(b);continue}
     for(const n of r.addedNodes)if(n.nodeType===1)walk(n);else if(n.nodeType===3){const b=n.parentElement?.closest('button');if(b&&(b.matches(textControls)||b.closest(panel)))button(b)}
   }}).observe(d.documentElement,{subtree:true,childList:true,characterData:true});
 }
 install(document);
})();
