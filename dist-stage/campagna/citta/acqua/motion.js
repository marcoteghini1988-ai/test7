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
  const speed=54;
  const canvas=place(bed,'canvas',0,0,100,100,'corrente');
  const run=rapids(canvas,url('rapide'));
  function animate(group,node,frames,duration,delay=0){
    const animation=node.animate(frames,{duration,delay,iterations:Infinity});
    animation.pause();
    group.push(animation);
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
    rotor.style.width=Math.round(bed.offsetWidth*.46)+'px';
  });
  resize.observe(bed);

  // Due scie a valle del punto d'immersione. Le creste scorrono entro
  // una maschera locale, indipendentemente dal restauro della macchina.
  for(const [x,y,w,delay] of [[45,433,58,-420],[76,435,62,0]]){
    const wake=place(above,'div',x/9,y/12,w/9,2.5,'laguna-scia');
    const foam=art(wake,'schiuma',0,0,100,80);
    animate(current,foam,[
      {transform:'translate(12%,-35%)',opacity:0},
      {transform:'translate(4%,-12%)',opacity:1,offset:.32},
      {transform:'translate(-18%,50%)',opacity:0}
    ],900,delay);
  }
  const machine=stage.querySelector('[data-edificio="production"]');
  let paused=true;
  function sync(){
    const stop=paused || app.hasAttribute("data-mercato-aperto") || !!document.querySelector("dialog[open]");
    const powered=machine.dataset.stato==='restaurato' && getCentralLevel()>0;
    run(!stop);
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
      run(false);dialogs.disconnect();watch.disconnect();resize.disconnect();
      for(const a of [...current,...rotations])a.cancel();
      under.remove();above.remove();
    }
  };
}

// [x, y, semilarghezza, velocità] sul letto immobile 900x1200.
// Il canale si divide fra le pile e attorno agli scogli dello scalo.
const main=[
  [71,239,5,22],[26,254,12,29],[26,267,10,31],[66,282,11,39],
  [126,300,14,43],[147,321,12,44],[86,348,15,48],[54,380,14,54],
  [31,411,14,51],[41,444,14,50],[86,466,16,57],[118,487,28,58],
  [92,516,26,48],[54,554,36,45],[42,587,40,55],[60,633,42,67],
  [100,680,24,47],[126,709,24,48],[123,741,20,64],[88,781,42,58],
  [59,820,49,43],[45,863,42,71],[32,910,29,52],[23,955,19,46],
  [32,992,18,50],[62,1033,44,44],[74,1081,54,49],[85,1125,25,73],
  [94,1161,45,56],[56,1226,60,57]
];
const race=[[123,320,6,39],[95,365,7,49],[100,398,8,59],[103,430,5,61],
  [97,447,12,69],[78,459,13,62],[119,486,21,52]];
// Catmull-Rom: precalcolo delle traiettorie con campioni equidistanti nel
// tempo, non in y. La velocità scende ai margini ed aumenta alle rapide.
function trajectory(path,lane,rate){
  const points=[];
  for(let i=0;i<path.length-1;i++){
    const a=path[Math.max(i-1,0)],b=path[i],c=path[i+1],d=path[Math.min(i+2,path.length-1)];
    for(let j=0;j<24;j++){
      const t=j/24;
      const [x,y,r,v]=b.map((n,k)=>n+.5*t*((c[k]-a[k])+t*((2*a[k]-5*n+4*c[k]-d[k])+t*(3*(n-c[k])+d[k]-a[k]))));
      const prev=points.at(-1),px=x+lane*r;
      const time=prev?prev.time+Math.hypot(px-prev.x,y-prev.y)/(v*rate*(1-.51*lane*lane)):0;
      points.push({x:px,y,time});
    }
  }
  const samples=[];
  for(let t=0,i=1;t<points.at(-1).time;t+=1/90){
    while(points[i].time<t)i++;
    const p=points[i-1],q=points[i],u=(t-p.time)/(q.time-p.time);
    samples.push({x:p.x+u*(q.x-p.x),y:p.y+u*(q.y-p.y),angle:Math.atan2(p.x-q.x,q.y-p.y)});
  }
  return samples;
}

function rapids(canvas,src){
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  canvas.width=210;canvas.height=840;
  const sheet=new Image();
  // Ogni cresta ha un fianco in ombra. Lo componiamo una sola volta
  // nell'atlante, per mantenerlo solidale con la tangente anche sui salti.
  const atlas=document.createElement('canvas');
  atlas.width=atlas.height=320;
  const paint=atlas.getContext('2d');
  sheet.onload=()=>{
    paint.drawImage(sheet,9,9);
    paint.globalCompositeOperation='source-in';
    paint.fillStyle='#102c3be6';
    paint.fillRect(0,0,320,320);
    paint.globalCompositeOperation='source-over';
    paint.drawImage(sheet,-5,-5);
  };
  sheet.src=src;
  const jets=[];
  function stream(path,count,lanes,scale=1){
    for(const lane of lanes){
      const track=trajectory(path,lane,1);
      for(let i=0;i<count;i++){
        const lead=lane===0 && i%5===0;
        const size=scale*(lead?30:16+13*Math.sin(i*7.7+lane)**2);
        jets.push({track,size,alpha:lead ? .94 : .52+Math.cos(i*4)*.18,
          sprite:lead?0:1+i%2,phase:Math.round(track.length*(i+.45+lane*.37)/count)});
      }
    }
  }
  stream(main,31,[-.81,-.43,0,.41,.84]);
  stream(race,7,[-.55,0,.66],.95);
  stream([[114,461,9,50],[179,491,13,39],[219,490,9,28],[187,509,10,30],[136,529,13,35],[94,556,15,40]],7,[0,.76]);
  stream([[93,675,9,44],[153,700,12,36],[201,708,7,28],[211,733,6,31],[168,756,14,36],[107,791,18,42]],8,[0,.74]);
  stream([[44,904,5,37],[84,943,6,27],[84,981,4,29],[61,997,7,40],[80,1030,17,42]],5,[0,.6]);
  stream([[163,975,4,27],[155,1006,11,29],[117,1034,17,32],[85,1082,16,45]],5,[0,.68]);
  let request=0,previous=0,time=0;
  function draw(frame){
    request=requestAnimationFrame(draw);
    if(!sheet.naturalWidth||frame-previous<1000/65)return;
    if(previous)time+=Math.min(.075,(frame-previous)/1000);
    previous=frame;
    ctx.setTransform(.7,0,0,.7,0,0);
    ctx.clearRect(0,0,300,1200);
    function crest(sprite,x,y,angle,w,h,alpha){
      const a=.7*Math.cos(angle),b=.7*Math.sin(angle);
      ctx.setTransform(a,b,-b,a,x*.7,y*.7);
      ctx.globalAlpha=alpha;
      ctx.drawImage(atlas,(sprite%2)*160,(sprite>>1)*160,160,160,-w/2,-h/2,w,h);
    }
    for(const {track,phase,size,alpha,sprite} of jets){
      const i=(Math.floor(time*90)+phase)%track.length;
      const {x,y,angle}=track[i];
      const perspective=Math.min(1.3,.51+y/1250);
      crest(sprite,x,y,angle,size*perspective,size*(1.14+.2*Math.cos(i*.07))*perspective,alpha*(.85+.15*Math.cos(i*.085+phase))*Math.min(1,i/44,(track.length-i)/44));
    }
    // Ricircoli confinati a valle dei massi. Nessun trascinamento del fondale.
    for(const [x,y,r,spin] of [[104,458,18,-1],[55,455,13,1],[166,512,21,-1],[76,501,14,1],
        [90,652,16,-1],[108,730,18,1],[49,870,23,-1],[49,983,13,1],[111,1024,25,1],[87,1148,25,-1]]){
      crest(3,x,y,spin*time*2.3,r*1.7,r*2,.54);
    }
  }
  return running=>{
    if(running&&!request)request=requestAnimationFrame(draw);
    if(!running){cancelAnimationFrame(request);request=previous=0;}
    canvas.dataset.attiva=String(running);
  };
}
