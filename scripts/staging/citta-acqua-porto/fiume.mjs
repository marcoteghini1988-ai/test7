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

export function mount({app,stage,baseURL,plane,getCentralLevel}){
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
  const current=[],rotations=[];
  const speed=36; // pixel al secondo sulla tavola 900x1200
  const period=1000*225/speed;
  function animate(group,node,frames,duration,delay=0){
    const animation=node.animate(frames,{duration,delay,iterations:Infinity});
    animation.pause();
    group.push(animation);
  }
  // Il bordo iniziale e finale della texture combaciano. La distanza
  // percorsa è sempre esattamente una ripetizione in pixel CSS interi.
  const stream=place(bed,'div',0,0,100,null,'corrente');
  stream.style.backgroundImage='url("'+url('corrente')+'")';
  animate(current,stream,[],period);
  const flow=current[0];
  function fitRiver(){
    if(!bed.offsetHeight)return;
    const tile=Math.round(bed.offsetHeight*225/1200);
    stream.style.height='calc(100% + '+tile+'px)';
    stream.style.backgroundSize='100% '+tile+'px';
    flow.effect.setKeyframes([
      {transform:'translate3d(0,-'+tile+'px,0)'},
      {transform:'translate3d(0,0,0)'}
    ]);
  }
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
    fitRiver();
    rotor.style.width=Math.round(bed.offsetWidth*.46)+'px';
  });
  resize.observe(bed);fitRiver();

  // Due scie a valle del punto d'immersione. Le creste scorrono entro
  // una maschera locale, indipendentemente dal restauro della macchina.
  for(const [x,y,w,delay] of [[45,433,58,-420],[76,435,62,0]]){
    const wake=place(above,'div',x/9,y/12,w/9,2.5,'laguna-scia');
    const foam=art(wake,'schiuma',0,0,100,80);
    animate(current,foam,[
      {transform:'translateY(-35%)',opacity:0},
      {transform:'translateY(-12%)',opacity:1,offset:.32},
      {transform:'translateY(50%)',opacity:0}
    ],900,delay);
  }
  const machine=stage.querySelector('[data-edificio="production"]');
  let paused=true;
  function sync(){
    const stop=paused || app.hasAttribute("data-mercato-aperto") || !!document.querySelector("dialog[open]");
    const powered=machine.dataset.stato==='restaurato' && getCentralLevel()>0;
    for(const a of current)stop?a.pause():a.play();
    for(const a of rotations)stop||!powered?a.pause():a.play();
  }
  const watch=new MutationObserver(sync);
  watch.observe(machine,{attributes:true,attributeFilter:['data-stato']});
  watch.observe(app,{attributes:true,attributeFilter:["data-livello","data-mercato-aperto"]});
  // Centrale e negozi possono aprirsi sopra la scena ancora visibile.
  const dialogs=new MutationObserver(records=>{
    if(records.some(r=>r.type==="attributes" || [...r.addedNodes,...r.removedNodes].some(n=>n.nodeName==="DIALOG")))sync();
  });
  dialogs.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["open"]});
  return {
    setPaused(stop){paused=stop;sync()},
    destroy(){
      dialogs.disconnect();watch.disconnect();resize.disconnect();
      for(const a of [...current,...rotations])a.cancel();
      under.remove();above.remove();
    }
  };
}
