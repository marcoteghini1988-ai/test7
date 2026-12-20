// Cross section of the Home arena. Units are fractions of the track radius.
// Each station gives radius, height and the corresponding course in the bake.
const lower=[
 [1,0,1],[1,.076,.888],[1.1,.076,.86],
 [1.52,.22,.554],[1.62,.22,.504],[2,.347,.229],
 [2.12,.347,.216],[2.12,.88,0]
];
const canopy=[
 [1.62,.669,.956],[1.62,.715,.866],[2.11,.877,.349],
 [2.11,.971,.155],[2.045,.98,.104],[2.18,1.018,.04]
];
// Set back from the lower seats, with an overhanging front rail.
const balcony=[
 [1.81,.366,.958],[1.81,.445,.58],[2.14,.561,.058]
];
const width=256;
function bowlSurface(w,h){
 const el=document.createElement('canvas');
 el.width=w;el.height=h;
 return el.getContext('2d',{willReadFrequently:true});
}
export function arenaBowl([seats,roof,truss,box,upper],arc){
 const atlas=bowlSurface(width,448);
 atlas.imageSmoothingQuality="high";
 atlas.drawImage(seats,0,0,width,256);
 atlas.drawImage(roof,0,256,width,112);
 if(upper)atlas.drawImage(upper,0,368,width,80);
 const colors=new Uint32Array(atlas.getImageData(0,0,width,448).data.buffer);
 const lamps=truss;
 // Reproject only on resize. Moving the camera then only changes longitude.
 return (w,h,eye,altitude,focal,horizon)=>{
  const base=Math.max(0,Math.floor(horizon-.155*focal));
  const end=Math.min(h,Math.ceil(horizon+altitude*focal/.72));
  const strip=bowlSurface(w,end-base);
  const frame=strip.createImageData(w,end-base);
  const pixels=new Uint32Array(frame.data.buffer);
  const lookup=new Uint32Array(pixels.length);
  const columns=Array.from({length:w},(_,x)=>{
   const ray=(x-w*.5)/focal;
   const depth=r=>(eye+Math.sqrt(r*r+ray*ray*(r*r-eye*eye)))/(1+ray*ray);
   const bend=.085*h*ray*ray/(1+.52*ray*ray);
   const point=([radius,z,v])=>{
    const d=depth(radius);
    return {y:horizon+(altitude-z)*focal/d+bend*Math.min(1,z/.77),
     angle:Math.atan2(ray*d,d-eye)/arc,d,v};
   };
   // Each ray crosses the nosing, landing, upper bank, recessed back and
   // cantilever at different depths. Preserve the vanishing lines between them.
   function project(profile,start,rows,lift=0){
    let a=point(profile[0]);
    a.y-=lift;
    for(const station of profile.slice(1)){
     const b=point(station);
     b.y-=lift;
     for(let y=Math.max(base,Math.ceil(b.y));y<Math.min(end,a.y);y++){
      const t=(a.y-y)/(a.y-b.y);
      const f=t*a.d/((1-t)*b.d+t*a.d);
      const u=a.angle+(b.angle-a.angle)*f;
      const v=a.v+(b.v-a.v)*f;
      const row=start+Math.floor(v*(rows-1));
      lookup[(y-base)*w+x]=1+(row<<8)+(Math.floor((u*4+.5)*width)&255);
     }
     a=b;
    }
   }
   project(lower,0,256);
   if(upper)project(balcony,368,80);
   const lift=upper ? .021*h : 0;
   project(canopy,256,112,lift);
   const lip=point(canopy[0]),front=point(lower[0]);
   const suite=point([1.8,.601]),under=point([1.8,.353]);
   return {bottom:front.y,entry:.5+front.angle,unit:focal/front.d/631,
    lamps:lip.angle*4,lip:lip.y-lift,scale:focal/lip.d,box:suite.angle,top:suite.y,high:under.y-suite.y};
  });
  return {columns,draw(ctx,position){
   const shift=Math.round(position*4*width);
   for(let i=0;i<pixels.length;i++){
    const address=lookup[i]-1;
    if(address>=0)pixels[i]=colors[(address&~255)|((address+shift)&255)];
   }
   strip.putImageData(frame,0,0);
   ctx.drawImage(strip.canvas,0,base);
   for(let x=0;x<w;x++){
    const col=columns[x];
    if(box){
     const u=position+col.box;
     const slot=.5+(u-Math.round(u/5)*5)/.385;
     if(slot>=0&&slot<1)ctx.drawImage(box,slot*(box.width-1),0,1,box.height,x,col.top,1,col.high);
    }
    const s=col.lamps+position*4+.5;
    const length=col.scale*.131;
    ctx.drawImage(lamps,(s-Math.floor(s))*(lamps.width-1),0,1,lamps.height,x,col.lip-length*.24,1,length);
   }
  }};
 };
}

const wrap=(i,n)=>(i%n+n)%n;

function surface(w,h){
 const a=document.createElement('canvas');
 a.width=w;a.height=h;
 return a.getContext('2d');
}

// The architectural renders share a datum at the lip of the track.
// Keep the recess behind the masonry and the contact shadow below its steps.
function renderer(canvas,stands,track,modes,crests,images,workers,onPositions){
 const ctx=canvas.getContext('2d');
 const n=modes.length,arc=2*Math.PI/n;
 const gates=images;
 const plane=surface(1200,1200);
 const source=surface(1200,1200);
 source.drawImage(track,0,0,1200,1200);
 source.translate(600,600);

 const project=arenaBowl(stands,arc);
 let bowl,previousWidth,previousHeight;
 return position=>{
  const w=canvas.width,h=canvas.height,mid=w/2;
  // Unit-radius bowl. The eye travels on a smaller concentric circle.
  const eye=.84,altitude=.71,focal=Math.max(h*.59,w*.41),horizon=.215*h;
  if(w!==previousWidth||h!==previousHeight){
   previousWidth=w;previousHeight=h;
   bowl=project(w,h,eye,altitude,focal,horizon);
  }
  ctx.clearRect(0,0,w,h);
  plane.setTransform(1,0,0,1,600,600);plane.rotate(-position*arc);
  plane.drawImage(source.canvas,-600,-600);
  // Inverse perspective on the flat playing surface, one scan line per depth.
  for(let y=Math.floor(horizon+altitude*focal/(1+eye))-1;y<h;y++){
   const depth=altitude*focal/(y-horizon);
   const span=600*depth*w/focal;
   ctx.drawImage(plane.canvas,600-span/2,Math.min(1199,600*(1+eye-depth)),span,1,0,y,w,1);
  }
  bowl.draw(ctx,position);
  const actorBoxes=[],doorBoxes=[],current=wrap(Math.round(position),n);
  function merge(target,x,top,bottom){
   if(!target.length)target.push(x,top,x+1,bottom);
   else{target[1]=Math.min(target[1],top);target[2]=x+1;target[3]=Math.max(target[3],bottom);}
  }
  for(let x=0;x<w;x++){
   const {bottom,entry,unit}=bowl.columns[x];
   const u=position+entry,index=Math.floor(u);
   const gateIndex=wrap(index,n),gate=gates[gateIndex];
   const sourceX=gate.width/2+(u-index-.5)*810;

   if(sourceX>=0&&sourceX<gate.width)ctx.drawImage(gate,sourceX,0,1,gate.height,x,bottom-429*unit,1,gate.height*unit);
   if(gateIndex===current&&sourceX>=232&&sourceX<=365)merge(doorBoxes,x,bottom-165*unit,bottom+7*unit);
  }

  // Put the attendants on a smaller ring than the portals. Feet and contact
  // shadows project onto the arena floor and move with the orbit.
  const candidates=modes.flatMap((id,i)=>{
   const person=workers?.[i];if(!person)return [];
   const theta=(i-position)*arc, distance=Math.abs(Math.atan2(Math.sin(theta),Math.cos(theta))/arc);
   if(distance>.72)return [];
   const opacity=Math.min(1,(.72-distance)/.20);
   const lane=.24*(attendantSide[id]??1),radius=.47;
   const depth=eye+radius*Math.cos(theta)-lane*Math.sin(theta);
   if(depth<.83)return [];
   const groundX=mid+focal*(radius*Math.sin(theta)+lane*Math.cos(theta))/depth;
   const groundY=horizon+altitude*focal/depth;
   const height=.226*focal/depth;
   const width=height*(person.width/person.height),left=groundX-width/2,top=groundY-height;
   if(left+width<0||left>w||top>h)return [];
   return [{i,person,depth,groundX,groundY,height,width,left,top,opacity}];
  }).sort((a,b)=>b.depth-a.depth);
  for(const a of candidates){
   ctx.save();ctx.globalAlpha=a.opacity;ctx.save();ctx.translate(a.groundX,a.groundY);
   ctx.scale(a.width*.43,a.height*.055);
   const shade=ctx.createRadialGradient(0,0,0,0,0,1);
   shade.addColorStop(0,'#08070cab');shade.addColorStop(1,'#08070c00');
   ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
   ctx.drawImage(a.person,a.left,a.top,a.width,a.height);ctx.restore();
   if(a.i===current)actorBoxes.push(Math.max(0,a.left+a.width*.15),a.top,Math.min(w,a.left+a.width*.9),a.groundY);
  }
  onPositions?.({actor:actorBoxes,door:doorBoxes});
  canvas.parentElement.style.setProperty('--vista',String(wrap(position/n+.5,1)-.5));
 };
}


export async function nativeOrbit(canvas,base){
 const pull=async file=>{const im=new Image();im.src=new URL(file,base).href;await im.decode();return im;};
 const [seats,edge,rail,floor,...gates]=await Promise.all(
  ['gradinate.webp','anello.webp','traliccio.webp','pista.webp','arena-boss.webp','arena-interceptors.webp','arena-bastions.webp','arena-aerie.webp'].map(pull)
 );
 return renderer(canvas,[seats,edge,rail,null,null],floor,['boss','facile','media','difficile'],{},gates);
}
