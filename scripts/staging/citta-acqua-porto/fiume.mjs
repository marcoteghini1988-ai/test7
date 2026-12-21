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
  // La maschera resta ancorata alle rocce. Si muovono solo le increspature
  // della corrente sotto i massi e le fondazioni, senza ridisegno JS.
  const bed=place(under,'div',0,0,30,100,'alveo');
  bed.style.maskImage='url("'+url('alveo')+'")';
  const current=[],rotations=[];
  const speed=30; // pixel al secondo sulla tavola 900x1200
  const period=1000*225/speed;
  function animate(group,node,frames,duration,delay=0){
    const animation=node.animate(frames,{duration,delay,iterations:Infinity});
    animation.pause();
    group.push(animation);
  }
  // Il bordo iniziale e finale della texture combaciano. La distanza
  // percorsa è sempre esattamente una ripetizione in pixel CSS interi.
  const sheets=[.72,.16].map((opacity,i)=>{
    const node=place(bed,'div',0,0,100,null,'corrente');
    node.style.backgroundImage='url("'+url('corrente')+'")';
    node.style.opacity=opacity;
    node.style.backgroundPosition=i?'right top':'left top';
    animate(current,node,[{transform:'translateY(-1px)'},{transform:'translateY(0px)'}],period*(1+i*.38));
    return node;
  });
  function fitRiver(){
    if(!bed.offsetHeight)return;
    sheets.forEach((node,i)=>{
      const tile=Math.round(bed.offsetHeight*225/1200*(1+i*.21));
      node.style.height='calc(100% + '+tile+'px)';
      node.style.backgroundSize=(i?145:100)+'% '+tile+'px';
      current[i].effect.setKeyframes([{transform:'translate3d(0,-'+tile+'px,0)'},{transform:'translate3d(0,0,0)'}]);
    });
  }
  art(under,'fondazioni',0,0,100,100);
  // Centro asse (88,389), battente a quota 431. La proiezione
  // avviene sul genitore: le pale ruotano in un quadrato anche sul Fold.
  const rotor=place(above,'div',3,26.75,14,9.17,'laguna-rotore');
  const disks=[];
  for(const offset of [12,0]){
    const face=place(rotor,'div',0,0,84,null,'laguna-disco');
    face.style.aspectRatio='1';
    const wheel=art(face,'ruota',0,0,100,100,'laguna-ruota'+(offset?' posteriore':''));
    disks.push({face,offset});
    animate(rotations,wheel,[{transform:'rotate(0turn)'},{transform:'rotate(-1turn)'}],1000*2*Math.PI*53/speed);
  }
  function project(){
    const k=rotor.offsetHeight/110;
    for(const {face,offset} of disks){
      const scale=k*106/face.offsetWidth;
      if(!Number.isFinite(scale))continue;
      face.style.transform='matrix(.64,'+(.39*scale)+',0,'+scale+','+
        ((27+offset)*rotor.offsetWidth/126)+','+(-5.67*k)+')';
    }
  }
  const resize=new ResizeObserver(()=>{project();fitRiver()});
  resize.observe(rotor);project();fitRiver();
  const foam=art(above,'schiuma',4.3,34.65,12.4,2.35);
  animate(current,foam,[{transform:'scale(.94,.8)'},{transform:'scale(1.06,1.13)'},{transform:'scale(.94,.8)'}],1400);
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
