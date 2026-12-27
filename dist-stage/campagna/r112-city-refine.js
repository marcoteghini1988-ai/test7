(()=>{'use strict';if(window.__eclissiStageStorage!==true)return;
const css=document.createElement('style');css.id='r112-cities-refine';css.textContent=`
/* Keep figures decorative for hit-testing. A distinct shield is the genuine interaction target. */
#personaggi button.persona{pointer-events:none!important;overflow:visible!important}
#personaggi button.persona :is(img,.area-figura,.persona-immagine){pointer-events:none!important}
#personaggi button.persona :is(.stemma,.stemma-sfida){pointer-events:auto!important;font-weight:700!important;min-width:28px!important;min-height:23px!important;transform:translate(var(--r112-marker-x,0px),var(--r112-marker-y,0px)) translateX(-50%)!important;left:50%!important;right:auto!important;box-shadow:0 2px 6px #000b;text-shadow:0 1px 3px #000!important;opacity:1!important;visibility:visible!important;background:#152733d9!important;border:1px solid #e8c38b!important;border-radius:6px!important;padding:2px 4px!important;box-sizing:border-box!important;white-space:nowrap;touch-action:manipulation}
#personaggi button.persona .numero-sfida{display:inline!important;font-size:10px!important;color:#ffe1a7!important}
#personaggi button.persona[data-vinto="true"] :is(.stemma,.stemma-sfida){background:#173f32eb!important;border-color:#a1c9a8!important}
#personaggi button.persona[data-r112-displaced] :is(.stemma,.stemma-sfida){box-shadow:0 2px 5px #000d,0 0 0 1px #132026!important}
/* Preserve physical depth and keep custodian silhouettes within floor bounds. */
#belvedere-arpe-eolie .wl-resident{visibility:visible!important;opacity:1!important}
#belvedere-arpe-eolie .wl-altar{scale:.68;transform-origin:50% 100%}
#castello-della-soglia .castello-custode{scale:.80;transform-origin:50% 100%;max-height:48dvh!important}
#braciere-della-soglia .braciere-custode[data-i="1"]{max-height:42%;transform-origin:50% 100%;scale:.88;}
#braciere-della-soglia .braciere-custode[data-active="true"] img{filter:drop-shadow(0 2px 3px #000a) drop-shadow(0 0 4px #ffbd77a0)}
#braciere-della-soglia .braciere-fiamma-r11[data-active="false"]{opacity:0!important;animation:none!important}
#braciere-della-soglia .braciere-custode[data-active="true"]:after{content:'Sfida';position:absolute;bottom:95%;left:50%;transform:translateX(-50%);white-space:nowrap;font:bold clamp(.7rem,2vw,.9rem) Georgia;color:#ffe7bd;background:#301b15d9;border:1px solid #ad794c;padding:.2rem .55rem;border-radius:.4rem}
@media (min-aspect-ratio:9/10){.tf-room .tf-floor[data-piano="0"] .tf-presenza{max-height:29dvh!important}#braciere-della-soglia .braciere-custode{max-height:39dvh!important}#belvedere-arpe-eolie .wl-altar{scale:.60}}
@media (min-aspect-ratio:6/5){
 .tf-room .tf-world::before{content:'';position:absolute;inset:-1.5%;background:center / cover no-repeat var(--r112-tower-art,none);filter:blur(16px) brightness(.53);pointer-events:none}
 .tf-room .tf-plate{width:min(100vw,66.66667dvh)!important;height:100dvh!important}
 .tf-room .tf-floor .tf-backdrop{object-fit:fill!important}
}
@media (prefers-reduced-motion:reduce){#personaggi .stemma,#personaggi .stemma-sfida{transition:none!important}}
`;
document.head.append(css);
// Keep complete floor, staircase aperture and feet in landscape; original artwork fills the peripheral area without moving geometry.
const fitTower=()=>{const dialog=document.querySelector('dialog.tf-room[open]'),img=dialog?.querySelector('.tf-floor:not([hidden]) .tf-backdrop');if(img?.src&&dialog.dataset.r112Backdrop!==img.src){dialog.dataset.r112Backdrop=img.src;dialog.style.setProperty('--r112-tower-art',`url(${JSON.stringify(img.src)})`)}};
new MutationObserver(fitTower).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','src']});fitTower();
let pending=0;const stage=document.getElementById('stage'),people=document.getElementById('personaggi'),structures=document.getElementById('strutture');if(!stage||!people||!structures)return;
// Pure layout, never changes battle identities or progression. The hidden-ID bug came from intersecting giant image bounds and hiding the entire guard. Instead test the actual shield, nudge that shield only, leaving the NPC and his dialogue identity intact.
const overlaps=(a,b,pad=2)=>a.left<b.right+pad&&a.right>b.left-pad&&a.top<b.bottom+pad&&a.bottom>b.top-pad;
const travel=[[0,0],[0,24],[0,48],[-32,0],[32,0],[-32,24],[32,24],[0,-24],[-32,-24],[32,-24],[-64,0],[64,0],[-64,24],[64,24],[0,72],[-32,48],[32,48],[-64,48],[64,48],[0,-48],[-32,-48],[32,-48],[-64,-24],[64,-24],[-96,0],[96,0],[0,96],[-96,48],[96,48],[0,-72],[-96,-48],[96,-48]];
function layout(){pending=0;if(stage.hidden||stage.getBoundingClientRect().width<2)return;const rect=stage.getBoundingClientRect(),placed=[];
 const doors=[...structures.querySelectorAll('button.edificio[data-edificio],img.edificio[data-edificio]')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
 const markers=[...people.querySelectorAll('button.persona')];for(const n of markers){n.removeAttribute('data-blocca-passaggio');n.inert=false;const badge=n.querySelector('.stemma,.stemma-sfida');if(!badge)continue;
 const prevX=Number(n.dataset.r112X||0),prevY=Number(n.dataset.r112Y||0),b=badge.getBoundingClientRect(),a={left:b.left-prevX,right:b.right-prevX,top:b.top-prevY,bottom:b.bottom-prevY};
 const within=q=>q.left>=rect.left+3&&q.right<=rect.right-3&&q.top>=rect.top+5&&q.bottom<=rect.bottom-3;
 let best=null,score=Infinity;for(const [x,y] of travel){const q={left:a.left+x,right:a.right+x,top:a.top+y,bottom:a.bottom+y};if(!within(q))continue;const obstacle=doors.filter(d=>overlaps(q,d)).length;const other=placed.filter(d=>overlaps(q,d,5)).length;const cost=obstacle*400+other*800+Math.hypot(x,y);if(cost<score){score=cost;best={x,y,q}}}
 if(!best)continue;const {x,y,q}=best;placed.push(q);if(prevX!==x||prevY!==y){badge.style.setProperty('--r112-marker-x',x+'px');badge.style.setProperty('--r112-marker-y',y+'px');n.dataset.r112X=x;n.dataset.r112Y=y;}n.toggleAttribute('data-r112-displaced',x!==0||y!==0);}}
const schedule=()=>{if(!pending)pending=requestAnimationFrame(layout)};
new MutationObserver(schedule).observe(people,{childList:true,subtree:true});new MutationObserver(schedule).observe(structures,{childList:true,subtree:true});new ResizeObserver(schedule).observe(stage);new MutationObserver(schedule).observe(stage,{attributes:true,attributeFilter:['hidden']});stage.addEventListener('load',schedule,true);window.addEventListener('resize',schedule);schedule();
})();
