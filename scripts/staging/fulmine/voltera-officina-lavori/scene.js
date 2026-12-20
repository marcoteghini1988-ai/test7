(() => {
 const base = new URL('./workers/', document.currentScript.src);
 const par = new URLSearchParams(location.search);
 if (par.get('c') !== 'fulmine') return;
 for (const [side,label,copy] of [
  ['support','Sira','Sul banco diagnostico controllo i connettori dei Supporti.'],
  ['mother','Dario','Regolo il cavo di alimentazione per la piattaforma delle Madri.']
 ]) {
  const cell=document.getElementById(side+'Cell'); if(!cell) continue;
  const root=document.createElement('div');root.className='vt-off-worker '+side;
  const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-label','Parla con '+label);btn.setAttribute('aria-expanded','false');
  const art=new Image();art.src=new URL(side+(matchMedia('(prefers-reduced-motion: reduce)').matches?'-idle':'')+'.webp',base);art.alt='';art.draggable=false;btn.append(art);
  const speech=document.createElement('section');speech.className='vt-off-speech';speech.hidden=true;speech.setAttribute('aria-label','Dialogo con '+label);
  const portrait=document.createElement('img');portrait.src=new URL(side+'-idle.webp',base);portrait.alt='';
  const body=document.createElement('div'), title=document.createElement('b'), words=document.createElement('p'), close=document.createElement('button');
  title.textContent=label;words.textContent=copy;close.type='button';close.className='jade-key';close.textContent='Continua';
  close.onclick=()=>{speech.hidden=true;btn.setAttribute('aria-expanded','false');btn.focus();};
  body.append(title,words,close);speech.append(portrait,body);cell.append(speech);
  btn.onclick=()=>{speech.hidden=!speech.hidden;btn.setAttribute('aria-expanded',String(!speech.hidden));};
  new MutationObserver(()=>{if(cell.getAttribute('aria-hidden')==='true'){speech.hidden=true;btn.setAttribute('aria-expanded','false');}}).observe(cell,{attributes:true,attributeFilter:['aria-hidden']});
  root.append(btn);cell.append(root);
 }
})();
