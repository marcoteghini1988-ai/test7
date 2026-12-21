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
// Limiti interni dell'alveo sulla tavola 720×960, esclusi scogli e pali.
// Ogni campione contiene quota, sponda sinistra e destra e deriva laterale.
const banks=[
  [186,10,28,.2],[203,29,54,1],[225,20,73,1],[245,62,143,.8],
  [260,79,152,-.6],[279,49,137,-1],[300,18,108,-.8],[326,4,106,.3],
  [346,10,133,.6],[362,80,148,.9],[379,61,205,.3],[397,65,159,-1],
  [419,21,131,-.8],[454,0,90,-.6],[480,0,81,.1],[504,8,88,.8],
  [530,37,127,.9],[558,65,143,.9],[587,82,197,-.1],[612,28,154,-1],
  [650,0,104,-.7],[680,0,73,-.3],[718,0,84,.4],[750,0,99,.6],
  [780,0,129,.6],[805,0,168,.5],[834,0,140,-.5],[854,0,96,-.6],
  [883,0,55,.2],[912,33,95,.7],[942,46,129,.7],[960,36,80,.2]
];
function river(layer,photo){
  const canvas=place(layer,'canvas',0,0,100,100);
  const ctx=canvas.getContext('2d');
  const w=canvas.width=252,h=canvas.height=960;
  canvas.style.width=(100*w/720)+"%";
  const src=document.createElement('canvas');
  src.width=w;src.height=h;
  src.getContext('2d').drawImage(photo,0,0,720,h);
  const mask=document.createElement('canvas');
  mask.width=w;mask.height=h;
  const m=mask.getContext('2d'),rows=[];
  for(let y=186,i=1;y<h;y+=2){
    while(banks[i][0]<y)i++;
    const a=banks[i-1],b=banks[i],u=(y-a[0])/(b[0]-a[0]);
    const mix=k=>a[k]+u*(b[k]-a[k]);
    const x=mix(1),end=mix(2);
    const gradient=m.createLinearGradient(x,0,end,0);
    gradient.addColorStop(0,'transparent');
    gradient.addColorStop(.2,'black');
    gradient.addColorStop(.8,'black');
    gradient.addColorStop(1,'transparent');
    m.fillStyle=gradient;
    m.fillRect(x,y,end-x,2);
    rows.push([y,mix(3)]);
  }
  return distance=>{
    ctx.globalCompositeOperation='source-over';
    // Due copie dello stesso letto scorrono sempre verso valle.
    // Ogni copia riparte quando è invisibile, senza inversioni di corrente.
    for(let pass=0;pass<2;pass++){
      const phase=(distance/12+pass*.5)%1;
      ctx.globalAlpha=pass?Math.sin(Math.PI*phase)**2:1;
      for(const [y,slope] of rows){
        const d=(phase-.5)*12;
        const ripple=.62*Math.sin(distance*.12-y*.12);
        ctx.drawImage(src,11-d*slope+ripple,y-d,234,2,11,y,234,2);
      }
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='destination-in';
    ctx.drawImage(mask,0,0);
  };
}

export function mount({stage,backdrop,baseURL,plane,getCentralLevel}){
  const under=plane('ambiente'),above=plane('scena');
  const drawWater=river(under,backdrop);
  function art(layer,name,x,y,w,h,style=''){
    const el=place(layer,'img',x,y,w,h,style);
    el.alt='';el.draggable=false;
    el.src=new URL('raccordi/porto/'+name+'.webp',baseURL).href;
    return el;
  }
  const rotor=place(above,'div',7.05,null,14,null,'laguna-rotore');
  function disk(x,style){
    const face=place(rotor,'div',x,20,88,null,'laguna-disco');
    face.style.aspectRatio='1';
    return art(face,'ruota',0,0,100,100,style);
  }
  const rear=disk(12,'laguna-ruota posteriore');
  const front=disk(0,'laguna-ruota');
  art(under,'scivolo',5,72.55,23.5,6.9);
  disk(0,'laguna-mozzo');
  const wheelFoam=art(above,'schiuma',7.4,34.6,12,3.2);
  const stream=[0,1,2].map(()=>art(above,'schiuma',9,36,9,2));

  const machinery=stage.querySelector('[data-edificio="production"]');
  const tau=Math.PI*2;
  let frame=0,previous=0,time=0,angle=0,distance=0,paused=true;
  function draw(dt){
    time+=dt;
    const flow=1+.12*Math.sin(time*1.9);
    const advance=dt*flow*22;
    distance+=advance;
    drawWater(distance);
    stream.forEach((wave,i)=>{
      const u=(distance/60+i/stream.length)%1;
      wave.style.transform='translate('+(95*Math.sin(u*2.7))+'%,'+(285*u)+'%)';
      wave.style.opacity=.68*Math.sin(u*Math.PI)**2;
    });
    // Rotazione antioraria: la pala immersa avanza verso destra e
    // verso valle come la schiuma. Raggio del disco in pixel di tavola.
    if(getCentralLevel()>0 && machinery.dataset.stato==='restaurato'){
      angle=(angle-advance/44.35*.9)%tau;
    }
    rear.style.transform=front.style.transform='rotate('+angle+'rad)';
    wheelFoam.style.transform='translateX('+(3*Math.sin(4*time))+'%) scaleY('+flow+')';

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
