(() => {
 'use strict';
 const ledger=globalThis.CampagnaEconomia;
 if(!ledger?.snapshots)return;
 const root=document.querySelector('#root');
 if(!root)return;
 const playerButton=document.createElement('button');
 playerButton.type='button';playerButton.id='helios-zaino';
 playerButton.setAttribute('aria-label','Zaino');
 playerButton.setAttribute('aria-haspopup','dialog');
 playerButton.title='Zaino';
 playerButton.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6V5a4 4 0 0 1 8 0v1M6 20v-9a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z"/><path d="M6 13h12M9 16h6v4H9zM3 14v4m18-4v4"/></svg>';
 const dialog=document.createElement('dialog');
 dialog.id='helios-zaino-risorse';
 dialog.setAttribute('aria-labelledby','zaino-titolo');
 const content=document.createElement('div');content.className='zaino-contenuto';
 const header=document.createElement('header');
 const titles=document.createElement('div');
 const label=document.createElement('p');label.textContent='Zaino';label.className='zaino-occhiello';
 const title=document.createElement('h2');title.id='zaino-titolo';title.textContent='Risorse';titles.append(label,title);
 const close=document.createElement('button');close.type='button';close.className='zaino-chiudi';close.textContent='Chiudi';
 close.addEventListener('click',()=>dialog.close());
 header.append(titles,close);
 const intro=document.createElement('p');intro.className='zaino-intro';
 intro.textContent='I saldi delle dieci città in questa prova. Ogni risorsa ha il suo limite; i valori sono provvisori.';
 const rows=document.createElement('ol');rows.className='zaino-tabella';
 const map=new Map();
 function rowFor(s) {
  if(map.has(s.element))return map.get(s.element);
  const el=document.createElement('li');el.dataset.elemento=s.element;
  const name=document.createElement('h3');name.textContent=s.element;
  const level=document.createElement('small');name.append(level);
  const meters=document.createElement('div');meters.className='zaino-misure';
  function measure(label,k) {
   const cell=document.createElement('span');cell.dataset.risorsaZaino=k;
   const title=document.createElement('small');title.textContent=label;
   const value=document.createElement('b');cell.append(title,value);meters.append(cell);return value;
  }
  const credits=measure('Crediti','crediti'),energy=measure('Energia','energia');
  el.append(name,meters);rows.append(el);
  const record={el,level,credits,energy};map.set(s.element,record);return record;
 }
 function text(node,value){if(node.textContent!==value)node.textContent=value;}
 function update(){
  for(const s of ledger.snapshots()){
   const r=rowFor(s);
   text(r.level,s.level?'Livello '+s.level:'In rovina');
   text(r.credits,s.credits+'/'+s.creditCapacity);text(r.energy,s.energy+'/'+s.capacity);
  }
 }
 content.append(header,intro,rows);dialog.append(content);document.body.append(dialog);
 let timer=0;
 playerButton.addEventListener('click',()=>{
  if(dialog.open)return;
  update();dialog.showModal();close.focus();
  timer=globalThis.setInterval(update,1000);
 });
 dialog.addEventListener('close',()=>{clearInterval(timer);timer=0;if(playerButton.isConnected)playerButton.focus({preventScroll:true});});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 function attach(){
  const nav=root.querySelector('.helios-actions');
  if(!nav)return;
  const settings=nav.querySelector('.helios-settings');
  if(settings&&playerButton.parentElement!==nav)nav.insertBefore(playerButton,settings);
 }
 new MutationObserver(attach).observe(root,{childList:true,subtree:true});
 attach();
})();
