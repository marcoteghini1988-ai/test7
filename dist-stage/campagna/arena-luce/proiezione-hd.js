// Luce: HD illustrated radial surfaces, projected using the established
// circular orbit camera. No rectangular sliding pano or fake screen frame.
const width=2048, mask=width-1, rows=1024, bits=11;
const lower=[
 [1,0,1],[1,.078,.82],[1.10,.078,.80],[1.52,.265,.61],
 [1.62,.265,.54],[2,.45,.42],[2.12,.45,.40],[2.12,.92,0]
];
const wrap=(i,n)=>(i%n+n)%n;
const surface=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d',{alpha:true});};
export function renderer(canvas,wall,track,gates,ornament,onPositions) {
 const ctx=canvas.getContext('2d',{alpha:true}),n=gates.length,arc=2*Math.PI/n;
 const baked=surface(width,rows);
 baked.imageSmoothingQuality='high';
 baked.drawImage(wall,0,0,width,rows);
 const colors=new Uint32Array(baked.getImageData(0,0,width,rows).data.buffer);
 // The real artwork is an orthographic elevation/floor texture. Keep a large
 // 2K atlas so masonry and joints survive the native perspective resampling.
 const floorSize=2048,half=floorSize/2;
 const plane=surface(floorSize,floorSize),source=surface(floorSize,floorSize);
 source.imageSmoothingQuality='high';source.drawImage(track,0,0,floorSize,floorSize);
 let projection,lastW,lastH;
 function prepare(w,h,eye,altitude,focal,horizon) {
  const base=Math.max(0,Math.floor(horizon-.155*focal));
  const end=Math.min(h,Math.ceil(horizon+altitude*focal/.72));
  const strip=surface(w,Math.max(1,end-base));
  const frame=strip.createImageData(w,strip.canvas.height);
  const pixels=new Uint32Array(frame.data.buffer),lookup=new Uint32Array(pixels.length);
  const columns=Array.from({length:w},(_,x)=>{
   const ray=(x-w*.5)/focal;
   const depth=r=>(eye+Math.sqrt(Math.max(0,r*r+ray*ray*(r*r-eye*eye))))/(1+ray*ray);
   const bend=.065*h*ray*ray/(1+.52*ray*ray);
   const point=([r,z,v])=>{const d=depth(r);return {
    y:horizon+(altitude-z)*focal/d+bend*Math.min(1,z/.96),
    angle:Math.atan2(ray*d,d-eye)/arc,d,v
   };};
   let a=point(lower[0]);
   for(const station of lower.slice(1)){
    const b=point(station);
    for(let y=Math.max(base,Math.ceil(b.y));y<Math.min(end,a.y);y++){
     const t=(a.y-y)/(a.y-b.y);
     const f=t*a.d/((1-t)*b.d+t*a.d);
     const u=a.angle+(b.angle-a.angle)*f;
     const v=a.v+(b.v-a.v)*f;
     const row=Math.min(rows-1,Math.max(0,Math.floor(v*(rows-1))));
     lookup[(y-base)*w+x]=1+(row<<bits)+(Math.floor((u+.5)*width)&mask);
    }
    a=b;
   }
   const front=point(lower[0]);
   return {bottom:front.y,entry:.5+front.angle,unit:focal/front.d/631};
  });
  return {columns,draw(position){
   const shift=Math.round(position*width);
   for(let i=0;i<pixels.length;i++){
    const address=lookup[i]-1;
    if(address>=0)pixels[i]=colors[(address&~mask)|((address+shift)&mask)];
   }
   strip.putImageData(frame,0,0);
   ctx.drawImage(strip.canvas,0,base);
  }};
 }
 return position=>{
  const w=canvas.width,h=canvas.height,mid=w/2;
  const eye=.84,altitude=.71,focal=Math.max(h*.59,w*.41),horizon=.215*h;
  if(w!==lastW||h!==lastH){lastW=w;lastH=h;projection=prepare(w,h,eye,altitude,focal,horizon);}
  ctx.clearRect(0,0,w,h);
  plane.setTransform(1,0,0,1,half,half);plane.clearRect(-half,-half,floorSize,floorSize);
  plane.rotate(-position*arc);plane.drawImage(source.canvas,-half,-half);
  // Real orthographic sun/stone mosaic is reprojected in camera depth.
  for(let y=Math.max(0,Math.floor(horizon+altitude*focal/(1+eye))-1);y<h;y++){
   const depth=altitude*focal/(y-horizon),span=half*depth*w/focal;
   const sy=Math.min(floorSize-1,Math.max(0,half*(1+eye-depth)));
   ctx.drawImage(plane.canvas,half-span/2,sy,span,1,0,y,w,1);
  }
  projection.draw(position);
  const doorBoxes=[],current=wrap(Math.round(position),n);
  function merge(target,x,top,bottom){
   if(!target.length)target.push(x,top,x+1,bottom);
   else{target[1]=Math.min(target[1],top);target[2]=x+1;target[3]=Math.max(target[3],bottom);}
  }
  for(let x=0;x<w;x++){
   const {bottom,entry,unit}=projection.columns[x];
   const u=position+entry,index=Math.floor(u),idx=wrap(index,n),gate=gates[idx];
   const sx=260+(u-index-.5)*810;
   if(sx>=0&&sx<520){
    const scale=gate.width/520;
    ctx.drawImage(gate,sx*scale,0,Math.max(1,scale),gate.height,x,bottom-458*unit,1,480*unit);
   }
   if(idx===current&&sx>=170&&sx<=350)merge(doorBoxes,x,bottom-250*unit,bottom+7*unit);
  }
  // Existing exterior's luminous armillary, placed on the circular floor.
  // The slightly oblique look towards the portals keeps this central feature
  // to the right of the accessible doorway in every direction.
  if(ornament?.width&&ornament?.height){
   const ow=Math.min(w*.235,h*.15),oh=ow*ornament.height/ornament.width;
   const cx=w*.865,groundY=h*.575;
   ctx.save();ctx.translate(cx,groundY);
   ctx.scale(ow*.26,Math.max(2,ow*.045));
   const shade=ctx.createRadialGradient(0,0,0,0,0,1);
   shade.addColorStop(0,'#2c20197b');shade.addColorStop(1,'#2c201900');
   ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
   ctx.drawImage(ornament,cx-ow*.5,groundY-oh,ow,oh);
  }
  onPositions?.({door:doorBoxes});
  canvas.parentElement.style.setProperty('--vista',String(wrap(position/n+.5,1)-.5));
 };
}
