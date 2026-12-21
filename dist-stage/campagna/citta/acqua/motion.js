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
  [105,144,159,.6],[133,192,210,.3],[148,166,217,-1],[167,121,195,-1],
  [187,108,163,-.6],[203,124,148,-.4],[228,91,163,-.5],[249,61,131,-.4],
  [275,67,98,0],[296,57,90,.1],[320,57,94,.6],[339,85,178,1.2],
  [359,98,236,.6],[380,98,221,-.7],[400,80,158,-1],[436,45,103,-.8],
  [464,23,90,-.2],[485,18,59,0],[514,33,60,.6],[535,50,151,1],
  [557,63,203,.6],[577,55,216,-.7],[601,66,151,-1],[625,46,139,-.8],
  [647,30,93,-.5],[674,12,82,-.3],[693,9,52,0],[736,23,52,.7],
  [756,40,129,.9],[787,59,212,.6],[810,59,231,-.7],[833,48,185,-1],
  [871,31,95,-1],[905,0,46,-.8],[942,0,22,-.6],[960,0,15,0]
];
function river(layer,photo){
  const canvas=place(layer,'canvas',0,0,100,100);
  const ctx=canvas.getContext('2d');
  const w=canvas.width=720,h=canvas.height=960;
  const src=document.createElement('canvas');
  src.width=w;src.height=h;
  src.getContext('2d').drawImage(photo,0,0,w,h);
  const mask=document.createElement('canvas');
  mask.width=w;mask.height=h;
  const m=mask.getContext('2d'),rows=[];
  for(let y=105,i=1;y<h;y+=2){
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
      const phase=(distance/16+pass*.5)%1;
      ctx.globalAlpha=pass?Math.sin(Math.PI*phase)**2:1;
      for(const [y,slope] of rows){
        const d=(phase-.5)*16;
        const ripple=.9*Math.sin(distance*.12-y*.12);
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
  const rotor=place(above,'div',9.4,null,15.7,null,'laguna-rotore');
  function disk(x,style){
    const face=place(rotor,'div',x,0,88,null,'laguna-disco');
    face.style.aspectRatio='1';
    return art(face,'ruota',0,0,100,100,style);
  }
  const rear=disk(12,'laguna-ruota posteriore');
  const front=disk(0,'laguna-ruota');
  art(rotor,'palo',37,59,14,45,'laguna-appoggio');
  disk(0,'laguna-mozzo');
  const wheelFoam=art(above,'schiuma',10,33.2,14,2);
  const stream=[0,1,2].map(()=>art(above,'schiuma',13,34,8,1));
  const current=art(above,'scia',10,33.8,16,2.4);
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
      wave.style.transform='translate('+(95*Math.sin(u*2.7))+'%,'+(610*u)+'%)';
      wave.style.opacity=.68*Math.sin(u*Math.PI)**2;
    });
    // Rotazione antioraria: la pala immersa avanza verso destra e
    // verso valle come la schiuma. Raggio del disco in pixel di tavola.
    if(getCentralLevel()>0 && machinery.dataset.stato==='restaurato'){
      angle=(angle-advance/49.74*.9)%tau;
    }
    rear.style.transform=front.style.transform='rotate('+angle+'rad)';
    wheelFoam.style.transform='translateX('+(3*Math.sin(4*time))+'%) scaleY('+flow+')';
    current.style.transform='translateX('+(7*Math.sin(time*2))+'%)';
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
