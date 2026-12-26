// Coordinate sulla valle in percentuale. Tutti i piani sono decorativi:
// i comandi e lo stato di restauro restano quelli di territorio.js.
function place(parent,tag,x,y,w,h,style=''){
  const node=document.createElement(tag);
  node.className='laguna-parte '+style;
  Object.assign(node.style,{left:x+'%',width:w+'%'});
  if(y!=null)node.style.top=y+'%';
  if(h!=null)node.style.height=h+'%';
  parent.append(node);
  return node;
}

export function mount({app,stage,baseURL,plane,weather}){
  const under=plane('ambiente'),above=plane('scena');
  const url=name=>new URL('raccordi/porto/'+name+'.webp',baseURL).href;
  function art(layer,name,x,y,w,h,style=''){
    const el=place(layer,'img',x,y,w,h,style);
    el.alt='';el.draggable=false;el.src=url(name);
    return el;
  }
  art(under,'fondazioni',0,0,100,100);
  // La maschera segue entrambe le rive ed esclude massi, piloni e scalo.
  const bed=place(under,'div',0,0,100/3,100,'alveo');
  bed.style.setProperty('--letto','url("'+url('alveo')+'")');
  const rotations=[];
  const speed=54;
  // Passaggio già calcolato nel sistema di coordinate dell'alveo.
  // Solo i 240×778 pixel della gola, nessun disegno JS per fotogramma.
  const film=place(bed,'video',0,19,100,81,'corrente');
  film.muted=true;
  film.loop=film.playsInline=true;
  film.disablePictureInPicture=true;
  film.setAttribute('aria-hidden','true');
  film.style.objectFit='fill';
  film.style.visibility='hidden';
  let alive=true,blob;
  const abort=new AbortController();
  const run=running=>{
    film.dataset.attiva=String(running);
    if(!running)film.pause();
    else if(blob)film.play().catch(()=>{}); // La tavola resta disponibile offline.
  };
  // Il pacchetto remoto serve anche risposte octet-stream senza Range.
  fetch(new URL('raccordi/porto/sorgente.mp4',baseURL),{signal:abort.signal})
    .then(response=>{if(!response.ok)throw Error(response.status);return response.blob()})
    .then(bytes=>{
      if(!alive)return;
      blob=URL.createObjectURL(bytes.slice(0,bytes.size,'video/mp4'));
      film.onloadeddata=()=>film.style.visibility='visible';
      film.src=blob;
      sync();
    }).catch(()=>{});
  // Asse (84,405). La proiezione ortografica è calcolata sul modello 3D:
  // 36 campioni di un passo fra due pale identiche, dodici passi per giro.
  const rotor=place(above,'div',15/9,336/12,138/9,138/12,'laguna-rotore');
  art(rotor,'shaft',0,0,100,100);
  const wheel=art(rotor,'pale',0,0,3600,100,'laguna-ruota');
  art(rotor,'axle',0,0,100,100);
  // Il bordo inferiore avanza a valle insieme alla corrente.
  const pitch=1000*2*Math.PI*55/(12*speed);
  const turn=wheel.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(-100%,0,0)'}],
    {duration:pitch,easing:'steps(36,end)',iterations:Infinity});
  turn.pause();
  rotations.push(turn);
  // Ogni fotogramma della striscia occupa un numero intero di pixel CSS.
  const resize=new ResizeObserver(()=>{
    rotor.style.width=Math.round(bed.offsetWidth*.46)+'px';
  });
  resize.observe(bed);

  const machine=stage.querySelector('[data-edificio="production"]');
  let paused=true;
  function sync(){
    const stop=paused || app.hasAttribute("data-mercato-aperto") || !!document.querySelector("dialog[open]");
    const powered=machine.dataset.stato==='restaurato';
    const rate=weather.stable()?.70:1.28;film.playbackRate=rate;turn.playbackRate=rate;
    run(!stop);

    for(const a of rotations)stop||!powered?a.pause():a.play();
  }
  const watch=new MutationObserver(sync);
  watch.observe(machine,{attributes:true,attributeFilter:['data-stato']});
  watch.observe(app,{attributes:true,attributeFilter:["data-livello","data-mercato-aperto","data-r86-weather"]});
  // Centrale e negozi possono aprirsi sopra la scena ancora visibile.
  const dialogs=new MutationObserver(records=>{
    if(records.some(r=>r.type==="attributes" || [...r.addedNodes,...r.removedNodes].some(n=>n.nodeName==="DIALOG")))sync();
  });
  dialogs.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["open"]});
  return {
    setPaused(stop){paused=stop;sync()},
    destroy(){
      alive=false;abort.abort();run(false);
      film.removeAttribute("src");film.load();
      if(blob)URL.revokeObjectURL(blob);
      dialogs.disconnect();watch.disconnect();resize.disconnect();
      for(const a of rotations)a.cancel();
      under.remove();above.remove();
    }
  };
}
