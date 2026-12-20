(()=>{const skins=[[".f1-room .f1-return,.fc-room .fc-return,.tf-room .tf-exit,.fa-room .fa-exit","<svg width=\"29\" height=\"29\" viewBox=\"0 0 32 32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">\n      <path d=\"M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4\"/>\n     </svg>"],[".f1-room .f1-nav-sin,.fc-room .fc-way-0,.f1-room .f1-nav-des,.fc-room .fc-way-1","<svg aria-hidden=\"true\" width=\"16\" height=\"24\" viewBox=\"0 0 16 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <path d=\"M4 3L12 12 4 21\"/>\n   </svg>"]];
function apply(root){for(const [query,svg] of skins){
 for(const el of root.querySelectorAll(query))if(el.dataset.comandoHome!=='1'){
   el.dataset.comandoHome='1';el.innerHTML=svg;
 }
}}
apply(document);
new MutationObserver((changes)=>{for(const change of changes)for(const e of change.addedNodes)if(e instanceof HTMLDialogElement)apply(e);})
.observe(document.body,{childList:true});
})();

(()=>{const selector="#apri-home,.f1-room .f1-return,.fc-room .fc-return,.tf-room .tf-exit,.fa-room .fa-exit,.fd-room .fd-exit", icon="<svg width=\"29\" height=\"29\" viewBox=\"0 0 32 32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4\"/></svg>";
 const style=el=>{if(el.classList.contains('eclissi-room-return'))return;
 el.classList.add('eclissi-room-return'); if(!el.getAttribute('aria-label'))el.setAttribute('aria-label','Torna alla città');
 if(!el.title)el.title=el.getAttribute('aria-label'); el.innerHTML=icon;};
 const visit=root=>{if(root.matches?.(selector))style(root);root.querySelectorAll?.(selector).forEach(style);};
 visit(document); new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)visit(n);}).observe(document.body,{childList:true,subtree:true});
 })();
