  function cellar(){
   if(el._cellar)return el._cellar;
   const layer=node('div','fd-cellar');layer.hidden=true;
   layer.setAttribute('role','region');layer.setAttribute('aria-label','Sotterraneo della Sala delle Scelte');
   const view=node('div','fd-cellar-view'), picture=node('img','fd-cellar-picture');
   picture.alt='Stanza sotterranea con scalinata e piedistallo di pietra';picture.src=new URL('sotterraneo.webp',base).href;
   const [stairsX,stairsY]=[20,48], [pedestalX,pedestalY]=[52,53];
   const stairs=button('Risali',ascend,'fd-cellar-stairs');stairs.setAttribute('aria-label','Risali le scale verso la Sala delle Scelte');
   const fragment=button('',collectFragment,'fd-cellar-fragment');fragment.setAttribute('aria-label','Raccogli il frammento speciale di Luce');
   const art=node('img');art.alt='Frammento speciale di Luce';art.src=new URL('../prismi/prisma-speciale.svg',base).href;fragment.append(art);
   for(const [target,x,y] of [[stairs,stairsX,stairsY],[fragment,pedestalX,pedestalY]]){target.style.left=x+'%';target.style.top=y+'%';}
   view.append(picture,stairs,fragment);layer.append(view);el.insertBefore(layer,title);
   const resizeBelow=()=>{
    const w=el.clientWidth,h=el.clientHeight,aw=picture.naturalWidth||800,ah=picture.naturalHeight||1200;
    const scale=Math.max(w/aw,h/ah);view.style.width=aw*scale+'px';view.style.height=ah*scale+'px';
    const full=aw*scale,crop=Math.max(0,(full-w)/2);view.style.left=(w/2+Math.min(crop,Math.max(0,w*.13-(full*stairsX/100-crop))))+'px';
   };
   const observer=new ResizeObserver(resizeBelow);observer.observe(el);
   el.addEventListener('close',()=>observer.disconnect(),{once:true});
   return el._cellar={layer,picture,stairs,fragment,resizeBelow};
  }
  function fragmentCollected(){try{return localStorage.getItem('eclissi.collaudo.luce.frammento-quarto.v1')==='trovato';}catch{return false;}}
  function collectFragment(){
   if(mode!=='underground'||fragmentCollected())return;
   try{
    localStorage.setItem('eclissi.collaudo.luce.frammento-quarto.v1','trovato');
    const c=cellar();c.fragment.hidden=true;c.stairs.focus({preventScroll:true});ding('incastro');
    toast('Frammento speciale di Luce raccolto.');
   }catch{toast('Impossibile salvare il frammento. Riprova.');}
  }
  async function descend(){
   if(!s.unlocked||mode!=='owner'||closing)return;
   mode='descend';update();const c=cellar();
   try{await c.picture.decode();}catch{if(!closing){mode='owner';update();hatch.focus();toast('Non riesco ad aprire il sotterraneo. Riprova.');}return;}
   if(closing)return;
   const box=hatch.getBoundingClientRect(), wrap=world.getBoundingClientRect();
   world.style.transformOrigin=(box.left+box.width*.51-wrap.left)+'px '+(box.top+box.height*.60-wrap.top)+'px';
   el.dataset.cellarMotion='down';world.inert=true;footer.hidden=true;ding('pavimento');
   timer=setTimeout(()=>{
    if(closing)return;
    c.fragment.hidden=fragmentCollected();c.layer.hidden=false;c.resizeBelow();delete el.dataset.cellarMotion;
    el.dataset.cellar='open';title.querySelector('h2').textContent='Sotterraneo';mode='underground';c.stairs.focus({preventScroll:true});
   },matchMedia('(prefers-reduced-motion: reduce)').matches?20:420);
  }
  function ascend(){
   if(mode!=='underground'||closing)return;
   const c=cellar();mode='ascend';el.dataset.cellarMotion='up';
   timer=setTimeout(()=>{
    if(closing)return;
    delete el.dataset.cellar;delete el.dataset.cellarMotion;c.layer.hidden=true;world.inert=false;footer.hidden=false;
    world.style.transformOrigin='';title.querySelector('h2').textContent='Sala delle Scelte';clearPanel();hatch.focus({preventScroll:true});
   },matchMedia('(prefers-reduced-motion: reduce)').matches?20:280);
  }
