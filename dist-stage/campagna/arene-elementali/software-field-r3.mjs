// CPU rasterizer for the same textured arena mesh when hardware WebGL is unavailable.
// No panoramic stickers. Perspective-correct UV and a true per-pixel z-buffer.
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const near=.04;
function texture(image){
 const q=document.createElement('canvas'),s=Math.min(1,768/Math.max(image.width,image.height));
 q.width=Math.max(1,Math.round(image.width*s));q.height=Math.max(1,Math.round(image.height*s));
 const c=q.getContext('2d',{alpha:true,willReadFrequently:true});c.drawImage(image,0,0,q.width,q.height);
 return {width:q.width,height:q.height,data:c.getImageData(0,0,q.width,q.height).data};
}
function clipped(a,b,c){
 const inP=[a,b,c],out=[];
 for(let i=0;i<3;i++){const p=inP[i],q=inP[(i+1)%3];if(p[2]>=near)out.push(p);if((p[2]>=near)!==(q[2]>=near)){const t=(near-p[2])/(q[2]-p[2]);out.push(p.map((x,j)=>x+(q[j]-x)*t));}}
 return out;
}
export function softwareGL(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw Error('Canvas 2D arena non disponibile');
 const back=document.createElement('canvas'),bc=back.getContext('2d',{alpha:false}),u={};
 let w=0,h=0,frame,pixel,depth,buf,tex,clear=[42,56,70,255];
 function viewport(_x,_y,width,height){
  // ~300k visible pixels is enough for crisp phone viewing and keeps rotation
  // smooth on software-only devices. Never enlarge the software render target.
  const k=Math.min(1,Math.sqrt(330000/(width*height)),650/width);
  const W=Math.max(1,Math.round(width*k)),H=Math.max(1,Math.round(height*k));
  if(W===w&&H===h)return;w=W;h=H;back.width=w;back.height=h;frame=bc.createImageData(w,h);pixel=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h);
 }
 function reset(){const [r,g,b,a]=clear;pixel.fill((a<<24)|(b<<16)|(g<<8)|r);depth.fill(0);}
 function packed(r,g,b){return (255<<24)|(lim(b,0,255)<<16)|(lim(g,0,255)<<8)|lim(r,0,255);}
 function raster(p,q,r){
  const area=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);if(Math.abs(area)<.001)return;
  const x0=Math.max(0,Math.floor(Math.min(p[0],q[0],r[0]))),x1=Math.min(w-1,Math.ceil(Math.max(p[0],q[0],r[0]))),y0=Math.max(0,Math.floor(Math.min(p[1],q[1],r[1]))),y1=Math.min(h-1,Math.ceil(Math.max(p[1],q[1],r[1])));if(x0>x1||y0>y1)return;
  const ax=(q[1]-r[1])/area,ay=(r[0]-q[0])/area,bx=(r[1]-p[1])/area,by=(p[0]-r[0])/area;
  const ab=((q[0]*r[1]-r[0]*q[1])/area),bb=((r[0]*p[1]-p[0]*r[1])/area);
  const [tw,th,d]=[tex.width,tex.height,tex.data],cl=(a,b,c)=>[a,b,c];
  const phase=u.uPhase??1,gray=.68+.32*phase,light=.77+.23*phase;
  // Face lighting follows the same vertex colors as the WebGL scene. Interpolate
  // tint once per triangle; UV and depth remain perspective-correct per pixel.
  const sr=(p[5]+q[5]+r[5])/3,sg=(p[6]+q[6]+r[6])/3,sb=(p[7]+q[7]+r[7])/3;
  const iz0=p[2],iz1=q[2],iz2=r[2],a0=p[3],a1=q[3],a2=r[3],b0=p[4],b1=q[4],b2=r[4];
  for(let y=y0;y<=y1;y++){
   let A=ax*(x0+.5)+ay*(y+.5)+ab,B=bx*(x0+.5)+by*(y+.5)+bb;let idx=y*w+x0;
   for(let x=x0;x<=x1;x++,A+=ax,B+=bx,idx++){
    const C=1-A-B;if(A<-.00001||B<-.00001||C<-.00001)continue;
    const z=A*iz0+B*iz1+C*iz2;if(z<=depth[idx])continue;
    const tx=lim(((A*a0+B*a1+C*a2)/z*tw)|0,0,tw-1),ty=lim(((A*b0+B*b1+C*b2)/z*th)|0,0,th-1),i=(ty*tw+tx)*4;
    if(d[i+3]<82)continue;
    let R=d[i]*sr,G=d[i+1]*sg,Bb=d[i+2]*sb,Y=.30*R+.59*G+.11*Bb;
    R=(Y+(R-Y)*gray)*light;G=(Y+(G-Y)*gray)*light;Bb=(Y+(Bb-Y)*gray)*light;
    if((u.uSky??0)<.5){const fog=lim((1/z-2)*.022,0,.1);R=R*(1-fog)+81.6*fog;G=G*(1-fog)+84.15*fog;Bb=Bb*(1-fog)+81.6*fog;}
    depth[idx]=z;pixel[idx]=packed(R,G,Bb);
   }
  }
 }
 function paint(){
  if(!buf?.data||!tex?.value||!pixel)return;tex=tex;const a=buf.data,[sx,sy]=u.uScale||[1,1],eye=u.uEye,right=u.uRight,up=u.uUp,forward=u.uForward;
  function view(i){const rel=[a[i]-eye[0],a[i+1]-eye[1],a[i+2]-eye[2]];return [dot(rel,right),dot(rel,up),dot(rel,forward),a[i+3],a[i+4],a[i+5],a[i+6],a[i+7]];}
  function project(p){const z=1/p[2];return [(p[0]*sx*z*.5+.5)*w,(.55-p[1]*sy*z*.5)*h,z,p[3]*z,p[4]*z,p[5],p[6],p[7]];}
  const real=tex.value,holder=tex;tex=real;
  for(let i=0;i<a.length;i+=24){const A=view(i),B=view(i+8),C=view(i+16);if(A[2]<near&&B[2]<near&&C[2]<near)continue;if(A[2]>=near&&B[2]>=near&&C[2]>=near){raster(project(A),project(B),project(C));continue;}const ps=clipped(A,B,C).map(project);for(let j=1;j<ps.length-1;j++)raster(ps[0],ps[j],ps[j+1]);}
  tex=holder;
 }
 const noop=()=>{},gl={VERTEX_SHADER:1,FRAGMENT_SHADER:2,COMPILE_STATUS:3,LINK_STATUS:4,TEXTURE_2D:5,RGBA:6,UNSIGNED_BYTE:7,ARRAY_BUFFER:8,STATIC_DRAW:9,FLOAT:10,TRIANGLES:11,COLOR_BUFFER_BIT:16,DEPTH_BUFFER_BIT:32,
 createShader:()=>({}),shaderSource:noop,compileShader:noop,getShaderParameter:()=>true,getShaderInfoLog:()=>'',createProgram:()=>({}),attachShader:noop,linkProgram:noop,getProgramParameter:()=>true,getProgramInfoLog:()=>'',useProgram:noop,deleteShader:noop,getUniformLocation:(_p,n)=>n,getAttribLocation:()=>0,createTexture:()=>({}),bindTexture:(_t,x)=>{tex=x;},texImage2D:(_t,_l,_f,_i,_ty,img)=>{tex.value=texture(img);},texParameteri:noop,createBuffer:()=>({}),bindBuffer:(_t,x)=>{buf=x;},bufferData:(_t,data)=>{buf.data=data;},enable:noop,disable:noop,clearColor:(r,g,b,a)=>{clear=[r*255|0,g*255|0,b*255|0,a*255|0];},uniform1i:noop,uniform1f:(n,x)=>{u[n]=x;},uniform3fv:(n,x)=>{u[n]=x;},uniform2f:(n,x,y)=>{u[n]=[x,y];},enableVertexAttribArray:noop,vertexAttribPointer:noop,viewport,clear:reset,drawArrays:paint,deleteBuffer:noop,deleteTexture:noop,deleteProgram:noop,flush:()=>{bc.putImageData(frame,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(back,0,0,canvas.width,canvas.height);}};
 return gl;
}

