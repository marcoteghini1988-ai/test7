(() => {
 'use strict';
 if(window.__eclissiStageStorage!==true||window.__eclissiProgressionTrial===true)return;
 if(/\/campagna\/territorio\.html$/.test(location.pathname)&&window.__eclissiDefinitiveCities!==false)return;
 const labels={prima:'Boss presente',rovina:'Boss sconfitto',aperta:'Arena ricostruita',reale:'Stato della partita'};
 const style=document.createElement('style');
 style.textContent=`
 .arena-fasi-collaudo{position:absolute;z-index:14;right:max(12px,env(safe-area-inset-right));top:calc(var(--arena-hud-clear,0px) + 82px);width:max-content;max-width:calc(100% - 24px);text-align:right;pointer-events:auto;font:600 13px/1.35 system-ui;color:#fff4dc}
 #ispezione>.arena-fasi-collaudo{position:fixed;top:max(140px,calc(env(safe-area-inset-top) + 122px))}
 .arena-fasi-collaudo summary{list-style:none;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 12px;cursor:pointer;border:1px solid #e6c594;border-radius:7px;background:#161e27ed;color:#fff4dc;box-shadow:0 4px 12px #0007}
 .arena-fasi-collaudo summary::-webkit-details-marker{display:none}
 .arena-fasi-collaudo summary::before{content:'●';font-size:15px}
 .arena-fasi-collaudo .arena-fasi-panel{display:grid;gap:6px;padding:10px;margin-top:5px;width:min(270px,calc(100vw - 32px));border-radius:8px;border:1px solid #a68d6a;background:#111b24f7;box-shadow:0 6px 30px #0009;text-align:left}
 .arena-fasi-collaudo .arena-fasi-panel p{margin:0 0 3px;color:#cfd3d7;font-size:12px}
 .arena-fasi-collaudo .arena-fasi-panel button{display:block;width:100%;margin:0;min-height:44px;white-space:normal;text-align:center;border:1px solid #bca27b;border-radius:5px;background:#263743;color:#fff1d2;font:600 13px/1.2 system-ui}
 .arena-fasi-collaudo .arena-fasi-panel button[aria-pressed=true]{border:2px solid #f6d395;background:#354d51}
 .arena-fasi-collaudo[hidden]{display:none!important}
 `;
 document.head.append(style);
 function mount(parent,{get,set,note}){
  const old=parent.querySelector(':scope > .arena-fasi-collaudo');if(old)old.remove();
  const el=document.createElement('details');el.className='arena-fasi-collaudo';el.dataset.stageOnly='arena-phases';
  const summary=document.createElement('summary');summary.setAttribute('aria-label','Fasi arena');
  const panel=document.createElement('div');panel.className='arena-fasi-panel';
  const p=document.createElement('p');p.textContent=note||'Solo collaudo: cambia lo stato del boss e dell’Arena. Le sfide disponibili funzionano; il cambio di fase non assegna premi.';panel.append(p);
  const buttons={};
  function render(){const phase=get()||'reale';summary.textContent=phase==='reale'?'Fasi arena':labels[phase];for(const [id,b] of Object.entries(buttons))b.setAttribute('aria-pressed',String(id===phase));}
  for(const [id,title] of Object.entries(labels)){
   const b=document.createElement('button');b.type='button';b.className='jade-key';b.dataset.arenaPhase=id;b.textContent=title;
   b.onclick=()=>{set(id==='reale'?null:id);el.open=false;render();};buttons[id]=b;panel.append(b);
  }
  el.append(summary,panel);parent.append(el);render();return el;
 }
 window.ArenaCollaudo=Object.freeze({mount});
})();