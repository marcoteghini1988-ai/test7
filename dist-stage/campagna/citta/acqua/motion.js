// Coordinate sul bacino in percentuale. Tutti i piani sono decorativi:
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

// Moto continuo sul lago originale. La corrente non viene ritagliata
// attorno a rocce o edifici: sono i pontili soprastanti a interromperla.
function lake(layer,photo){
  const canvas=place(layer,'canvas',0,0,100,100);
  const ctx=canvas.getContext('2d');
  const w=canvas.width=720,h=canvas.height=960;
  const src=document.createElement('canvas');
  src.width=w;src.height=h;
  src.getContext('2d').drawImage(photo,0,0,w,h);
  return t=>{
    for(let y=114;y<884;y+=3){
      const depth=Math.min(1,(y-114)/48,(884-y)/72);
      const dx=depth*(2*Math.sin(y*.27-t*2.4)+Math.sin(y*.11+t*1.6));
      const dy=depth*(.9*Math.sin(y*.18-t*2.1)+.6*Math.cos(y*.4-t*1.3));
      ctx.drawImage(src,4+dx,y+dy,w-8,3,4,y,w-8,3);
    }
  };
}

export function mount({app,stage,backdrop,baseURL,plane,getCentralLevel}){
  const under=plane('ambiente'),above=plane('scena');
  const drawWater=lake(under,backdrop);
  function art(layer,name,x,y,w,h,style=''){
    const el=place(layer,'img',x,y,w,h,style);
    el.alt='';el.draggable=false;
    el.src=new URL('raccordi/porto/'+name+'.webp',baseURL).href;
    return el;
  }
  // Gli attracchi ricevono la stessa increspatura, con fasi sfalsate.
  const rings=[];
  function dock(name,x,y,w,h){
    rings.push(art(under,'scia',x-1,y+h-1.6,w+2,3.1));
    return art(under,name,x,y,w,h,'laguna-appoggio');
  }
  // Collegamenti con la via pedonale, dal fondo verso lo spettatore.
  dock('ponte',30,22.4,23,4.4);
  dock('arco',53,25.4,22,5.1);
  dock('ponte',29,38.7,23,4);
  dock('ponte',48,47.6,28,4.6);
  dock('ponte',30,56.4,18,4.3);
  dock('ponte',48,64.2,20,5.9);
  dock('ponte',17,70.1,34,5.1);
  dock('pontile',35.8,16.7,28.3,6);
  dock('via',36,18.5,27.7,78);
  dock('molo',4.6,20.6,39.1,6.8);
  dock('pontile',66.1,24.5,30,7.2);
  dock('approdo',84,29.2,12.8,4.7);
  dock('approdo',55.7,28.5,11.5,5.1);
  // La fondazione della centrale termina a destra del canale della ruota.
  dock('ponte',15.6,38.5,24.7,5.2);
  dock('pontile',59.8,45.1,38,7.6);
  dock('molo',4.3,54.3,34.8,7.4);
  dock('approdo',20,58.2,14.8,4.7);
  dock('molo',59,62.4,38.7,8.2);
  dock('approdo',79,67.4,17.2,6.5);
  dock('approdo',55.2,81.2,13,5.5);
  dock('pontile',35,92.1,30,6.3);

  // Due file di pale sullo stesso asse. Il pelo libero copre il
  // 18% inferiore della ruota. Il mozzo è fissato al supporto.
  const rotor=place(above,'div',3.2,null,15.7,null,'laguna-rotore');
  const rear=art(rotor,'ruota',8,0,92,null,'laguna-ruota posteriore');
  const front=art(rotor,'ruota',0,0,92,null,'laguna-ruota');
  art(rotor,'palo',38,59,16,45,'laguna-appoggio');
  // Testa dell'asse fissa davanti alla palificazione, ritagliata dallo stesso mozzo.
  art(rotor,'ruota',0,0,92,null,'laguna-mozzo');
  const wheelFoam=art(above,'schiuma',2.4,41.7,19,2.25);
  const stream=[0,1,2].map(()=>art(above,'schiuma',0,42.7,10,1.1));
  const current=art(above,'scia',1.8,42.2,23,2.9);
  const chamber=art(under,'scia',68,31,26,4.8);
  const tide=art(under,'schiuma',70,31.3,15,1.35);
  const machinery=stage.querySelector('[data-edificio="production"]');

  function ferry(name,a,b,width,height,seconds,phase){
    const shuttle=name==='traghetto';
    const trail=art(under,'scia',0,0,width*1.45,1.65);
    const hull=art(under,name,0,0,width,height,'laguna-battello');
    const back=shuttle?null:art(under,name,0,0,width,height,'laguna-battello');
    return time=>{
      const progress=(time/seconds+phase)%2;
      const returning=progress>=1;
      // Sosta in banchina, accelerazione e frenata graduali.
      const u=Math.min(1,Math.max(0,((progress%1)-.12)/.76));
      const pct=u*u*(3-2*u),v=returning?1-pct:pct;
      const x=a[0]+(b[0]-a[0])*v,y=a[1]+(b[1]-a[1])*v;
      const speed=4*u*(1-u);
      const dir=returning?-1:1;
      const roll=.65*Math.sin(time*2+phase);
      hull.style.left=(x-width/2)+'%';hull.style.top=(y-height+.09*roll)+'%';
      // La navetta a doppia prua inverte la marcia senza voltarsi.
      hull.style.transform='rotate('+roll+'deg)';
      if(back){
        // Il motoscafo cambia orientamento soltanto quando è fermo in banchina.
        const turn=Math.min(1,(progress%1)/.08);
        const blend=returning?turn:1-turn;
        back.style.left=hull.style.left;back.style.top=hull.style.top;
        back.style.transform='rotate('+roll+'deg) scaleX(-1)';
        back.style.opacity=blend;hull.style.opacity=1-blend;
      }
      trail.style.left=(x-width*(.725+.29*dir*speed))+'%';
      trail.style.top=(y-(shuttle?1.9:.9))+'%';
      trail.style.transform=shuttle?'rotate(-25deg)':'none';
      trail.style.opacity=.22+speed*.48;
    };
  }
  const north=ferry('barca',[62.8,35],[89,35.6],14.2,3.9,12,.29);
  const south=ferry('traghetto',[68.2,89],[83.4,79.8],15.5,7.8,12,1.52);
  const tau=Math.PI*2;
  let frame=0,previous=0,time=0,angle=0,distance=0,paused=true;
  function draw(dt){
    time+=dt;
    drawWater(time);
    rings.forEach((el,i)=>{
      el.style.opacity=.23+.15*Math.sin(2*time+i);
      el.style.transform='scaleX('+(1+.045*Math.sin(time*1.7+i))+')';
    });
    // Flusso da sinistra a destra. Sul punto inferiore la velocità
    // tangenziale è positiva verso destra (rotazione antioraria).
    const flow=1+.12*Math.sin(time*1.9);
    // La corrente trascina la schiuma e determina la velocità delle pale.
    distance+=dt*flow*6.4;
    stream.forEach((wave,i)=>{
      const u=(distance/21+i/stream.length)%1;
      wave.style.transform='translate('+(210*u)+'%,'+(20*Math.sin(u*tau+i))+'%)';
      wave.style.opacity=.72*Math.sin(u*Math.PI)**2;
    });
    if(getCentralLevel()>0 && machinery.dataset.stato==='restaurato'){
      angle=(angle-dt*flow*6.4/7.22*.89)%tau;
    }
    rear.style.transform=front.style.transform='rotate('+angle+'rad)';
    wheelFoam.style.transform='translateX('+(3*Math.sin(4*time))+'%) scaleY('+flow+')';
    current.style.transform='translateX('+(7*Math.sin(time*2))+'%)';
    chamber.style.opacity=.24+.1*Math.sin(time*2);
    chamber.style.transform='scale('+(1+.11*Math.sin(time*1.5))+')';
    tide.style.transform='translateX('+(10*Math.sin(time*1.5))+'%) scaleY('+flow+')';
    tide.style.opacity=.4+.17*Math.cos(time*2);
    north(time);south(time);
  }
  function step(now){
    if(paused)return;
    if(!previous||now-previous>=40){
      draw(previous?Math.min(.2,(now-previous)/1000):0);
      previous=now;
    }
    frame=requestAnimationFrame(step);
  }
  function setPaused(stop){
    if(stop===paused)return;
    paused=stop;previous=0;
    if(stop)cancelAnimationFrame(frame);
    else frame=requestAnimationFrame(step);
  }
  draw(0);
  return {setPaused,destroy(){setPaused(true);under.remove();above.remove()}};
}
