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
const width=1024;
function surface(w,h){
 const el=document.createElement('canvas');
 el.width=w;el.height=h;
 return el.getContext('2d',{willReadFrequently:true});
}
function lights(truss){
 const c=surface(truss.width,truss.height);
 c.drawImage(truss,0,0);
 c.globalCompositeOperation='screen';
 for(const x of [.425,.5,.575]){
  const g=c.createRadialGradient(x*c.canvas.width,c.canvas.height*.72,0,x*c.canvas.width,c.canvas.height*.72,c.canvas.height*.51);
  g.addColorStop(0,'#fff9ed');g.addColorStop(.28,'#fff8dc7e');g.addColorStop(1,'#ffdfab00');
  c.fillStyle=g;c.fillRect(0,0,c.canvas.width,c.canvas.height);
 }
 return c.canvas;
}

export function arenaBowl([seats,roof,truss,box,upper],arc){
 const atlas=surface(width,1792);
 atlas.imageSmoothingQuality="high";
 atlas.drawImage(seats,0,0,width,1024);
 atlas.drawImage(roof,0,1024,width,448);
 if(upper)atlas.drawImage(upper,0,1472,width,320);
 const colors=new Uint32Array(atlas.getImageData(0,0,width,1792).data.buffer);
 const lamps=truss;
 // Reproject only on resize. Moving the camera then only changes longitude.
 return (w,h,eye,altitude,focal,horizon)=>{
  const base=Math.max(0,Math.floor(horizon-.155*focal));
  const end=Math.min(h,Math.ceil(horizon+altitude*focal/.72));
  const strip=surface(w,end-base);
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
      lookup[(y-base)*w+x]=1+(row<<10)+(Math.floor((u*4+.5)*width)&1023);
     }
     a=b;
    }
   }
   project(lower,0,1024);
   if(upper)project(balcony,1472,320);
   const lift=upper ? .021*h : 0;
   /* open-air territorial stands, no roof */
   const lip=point(lower[7]),front=point(lower[0]);
   const suite=point([1.8,.601]),under=point([1.8,.353]);
   return {bottom:front.y,entry:.5+front.angle,unit:focal/front.d/631,
    lamps:lip.angle*4,lip:lip.y-lift,scale:focal/lip.d,box:suite.angle,top:suite.y,high:under.y-suite.y};
  });
  return {columns,draw(ctx,position){
   const shift=Math.round(position*4*width);
   for(let i=0;i<pixels.length;i++){
    const address=lookup[i]-1;
    if(address>=0)pixels[i]=colors[(address&~1023)|((address+shift)&1023)];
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
