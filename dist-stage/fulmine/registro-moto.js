/* Transport atlas for water only. Plants and clouds have their own physical
 * layers; the accepted current and foam transport are intentionally unchanged. */
(() => {
 'use strict';
 const TAU=Math.PI*2;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 const WATER=1, CLOUD=2, TREE=3, PETAL=4;
 const BASE=[550,979], WIDE=[980,551];
 function atlas(wide){
  const [w,h]=wide?WIDE:BASE;
  // R,G: motion range [-32,+31.75]; B: material; A: transport depth.
  const data=new Uint8Array(w*h*4);
  function put(x,y,m,u,v,k){
    const p=(y*w+x)*4;
    data[p]=Math.round(128+4*u);data[p+1]=Math.round(128+4*v);
    data[p+2]=m;data[p+3]=Math.round(255*clamp(k));
  }
  // Variable-width channels, composed as a continuous, spatially varying
  // velocity field. Radius is measured from the local centre of the current.
  const vx=new Float32Array(w*h),vy=new Float32Array(w*h),weights=new Float32Array(w*h),depth=new Float32Array(w*h);
  function stream(speed,points){
    for(let j=1;j<points.length;j++){
      const [x0,y0,r0]=points[j-1],[x1,y1,r1]=points[j];
      const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy),r=Math.max(r0,r1);
      const left=Math.max(0,Math.floor(Math.min(x0,x1)-r)),right=Math.min(w-1,Math.ceil(Math.max(x0,x1)+r));
      const top=Math.max(0,Math.floor(Math.min(y0,y1)-r)),bot=Math.min(h-1,Math.ceil(Math.max(y0,y1)+r));
      for(let y=top;y<=bot;y++)for(let x=left;x<=right;x++){
        const f=clamp(((x-x0)*dx+(y-y0)*dy)/(d*d));
        const radius=r0+(r1-r0)*f;
        const dist=Math.hypot(x-x0-f*dx,y-y0-f*dy)/radius;
        if(dist>=1)continue;
        const cov=smooth((1-dist)*2.65),i=y*w+x;
        const gain=(.82+.18*f)*Math.min(speed,.95*radius+3);
        weights[i]+=cov;depth[i]=Math.max(depth[i],cov);
        vx[i]+=cov*dx/d*gain;vy[i]+=cov*dy/d*gain;
      }
    }
  }
  if(!wide){
    // The bridge itself is not in this map: both sections stop at its abutments.
    stream(7,[[465,212,3],[459,225,5],[451,236,4],[425,240,4],[422,254,5],[418,266,5]]);
    stream(8,[[550,296,6],[526,306,5],[520,321,7],[512,334,6],[494,337,5],[487,351,7]]);
    stream(9,[[472,344,4],[486,348,6],[482,361,12],[477,376,9],[455,380,5]]);
    stream(8,[[497,350,4],[491,361,5],[488,375,5]]);
    stream(7,[[549,453,6],[532,464,8],[528,480,7],[512,486,6],[505,493,9],[503,507,8],[495,515,5],[474,519,5]]);
    stream(7,[[526,699,5],[518,714,7],[513,725,4]]);
    stream(8,[[456,787,5],[456,798,8],[443,806,9],[427,811,9],[406,809,7]]);
    stream(10,[[408,811,5],[397,820,11],[388,833,8],[411,835,9],[435,831,7],[455,833,7],[474,841,9],[480,853,9]]);
    stream(11,[[423,808,7],[432,814,8],[454,819,8],[470,828,9],[482,835,5]]);
    stream(10,[[456,843,6],[467,851,8],[485,861,8],[508,868,7],[503,883,10],[506,896,9]]);
    stream(11,[[450,851,5],[463,860,7],[468,874,9],[469,885,9],[480,894,10],[499,900,10],[517,906,11],[538,912,9],[549,919,9]]);
    stream(9,[[458,886,5],[452,895,8],[465,900,6],[479,900,8],[506,911,8],[527,915,7]]);
    stream(11,[[537,933,7],[543,948,9],[540,961,12],[551,974,13]]);
  }else{
    stream(9,[[875,131,8],[865,148,10],[858,166,11],[843,177,6],[826,184,6],[814,187,4]]);
    stream(10,[[814,187,6],[803,196,10],[801,214,11],[793,230,12],[784,239,8],[806,246,7],[829,248,5]]);
    stream(10,[[824,247,5],[838,259,10],[838,280,14],[833,299,11],[813,304,6],[791,309,8],[776,321,6]]);
    stream(10,[[746,328,5],[774,330,6],[794,342,8],[766,346,5],[784,351,6],[801,356,6],[794,365,7]]);
    stream(9,[[763,374,6],[742,380,5],[722,385,6],[708,394,10],[696,408,9],[689,417,8],[672,421,5],[661,436,8]]);
    stream(7,[[149,109,4],[177,119,5],[197,129,6],[202,143,6],[228,150,4]]);
    stream(7,[[171,230,5],[187,240,4],[190,253,5],[207,260,5],[184,270,5],[206,285,7],[206,299,5],[228,311,5]]);
  }
  for(let i=0;i<depth.length;i++)if(depth[i]>.015){
    put(i%w,Math.floor(i/w),WATER,vx[i]/weights[i],vy[i]/weights[i],depth[i]);
  }
  return {w,h,data};
 }
 const vertex=`
 attribute vec2 position;
 varying vec2 uv;
 void main(){ uv=vec2(position.x*.5+.5,.5-position.y*.5); gl_Position=vec4(position,0.,1.); }
 `;
 const fragment=`
 precision highp float;
 uniform sampler2D painting;
 uniform sampler2D field;
 uniform float t;
 uniform vec2 size;
 varying vec2 uv;
 void main(){
   vec4 motion=texture2D(field,uv);
   vec3 base=texture2D(painting,uv).rgb;
   if(motion.a<.004){gl_FragColor=vec4(base,1.);return;}
   vec2 range=(motion.rg*255.-128.)*.25;
   vec2 p=uv*size;
   float m=floor(motion.b*255.+.5), cover=motion.a;
   vec3 live=base;
   if(m<2.5){
     bool water=m<1.5;
     float f=water ? t*2.00+.075*sin(p.x*.22+p.y*.09)+.031*sin(p.y*.35-p.x*.17) : t*.103+sin(.02*p.y)*.13;
     float u=fract(f),v=fract(f+.5);
     float phase=1.-abs(1.-2.*u);
     phase=phase*phase*(3.-2.*phase);
     vec2 d=range*(.4+.6*cover);
     // A travelling, irregular transverse wave. Its phase follows the velocity.
     float q=water ? .84*sin(.46*p.x+.32*p.y-5.3*t)+.47*sin(.31*p.x-.43*p.y+7.3*t)
                   : 1.2*sin(.028*p.x+.037*p.y-.42*t);
     vec2 crossflow=normalize(vec2(-d.y,d.x)+vec2(.0001))*q*cover;
     vec2 a=uv-((u-.5)*d+crossflow)/size;
     vec2 b=uv-((v-.5)*d+crossflow)/size;
     vec3 ca=texture2D(painting,a).rgb,cb=texture2D(painting,b).rgb;
     live=mix(cb,ca,phase);
     if(water){
       // Refraction is limited to the river. Restore glints lost in cross-fades.
       vec3 foam=max(ca,cb);
       live+=min(phase,1.-phase)*.31*max(foam-live,vec3(0.));
       live*=1.+.085*sin(p.y*.51+p.x*.18-6.1*t)*cover;
     }else{
       live*=1.+.054*sin(p.x*.024+p.y*.012-.51*t);
     }
   }else{
     float petals=step(3.5,m);
     float gust=.69+.31*sin(.82*t-p.x*.014+p.y*.007);
     float bend=sin(1.81*t+p.y*.029-p.x*.017)+.31*sin(3.2*t-p.x*.04+p.y*.026);
     float flick=sin((4.3+petals*1.6)*t+p.y*.134+p.x*.111);
     vec2 shift=vec2(gust*bend+(.22+petals*.12)*flick,cos(1.94*t-p.x*.052+p.y*.014)*.64+.29*flick);
     live=texture2D(painting,uv-range*cover*shift/size).rgb;
     live*=1.+.028*flick*cover;
   }
   gl_FragColor=vec4(mix(base,live,cover),1.);
 }
 `;
 function hardware(canvas,img,at){
   const g=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false,premultipliedAlpha:false,depth:false,stencil:false,powerPreference:'low-power'});
   if(!g)return null;
   const program=g.createProgram();
   for(const [type,src] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
     const sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh);
     if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));
     g.attachShader(program,sh);g.deleteShader(sh);
   }
   g.linkProgram(program);
   if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));
   g.useProgram(program);
   const vbo=g.createBuffer();
   g.bindBuffer(g.ARRAY_BUFFER,vbo);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
   const loc=g.getAttribLocation(program,'position');g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,2,g.FLOAT,false,0,0);
   const tex=[];
   for(let unit=0;unit<2;unit++){
     const target=g.TEXTURE_2D,format=g.RGBA,quality=unit?g.NEAREST:g.LINEAR;
     const texture=g.createTexture();tex.push(texture);g.activeTexture(g.TEXTURE0+unit);g.bindTexture(target,texture);
     g.texParameteri(target,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(target,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
     g.texParameteri(target,g.TEXTURE_MIN_FILTER,quality);g.texParameteri(target,g.TEXTURE_MAG_FILTER,quality);
     if(unit)g.texImage2D(target,0,format,at.w,at.h,0,format,g.UNSIGNED_BYTE,at.data);
     else g.texImage2D(target,0,format,format,g.UNSIGNED_BYTE,img);
     g.uniform1i(g.getUniformLocation(program,unit?'field':'painting'),unit);
   }
   g.uniform2f(g.getUniformLocation(program,'size'),at.w,at.h);
   const clock=g.getUniformLocation(program,'t');
   function resize(){
     const rect=canvas.getBoundingClientRect();
     const scale=Math.min(1.52,window.devicePixelRatio||1,Math.sqrt(1580000/(Math.max(1,rect.width)*Math.max(1,rect.height))));
     const w=Math.max(1,Math.round((rect.width||at.w)*scale)),h=Math.max(1,Math.round((rect.height||at.h)*scale));
     if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;}
     g.viewport(0,0,w,h);
   }
   function draw(t){if(!g.isContextLost()){g.uniform1f(clock,t);g.drawArrays(g.TRIANGLE_STRIP,0,4);}}
   resize();draw(0);
   return {draw,resize,backend:'webgl',destroy(){tex.forEach(x=>g.deleteTexture(x));g.deleteBuffer(vbo);g.deleteProgram(program);}};
 }
 // Unsupported GPUs (including some embedded Android WebViews): the same atlas
 // drives a sparse software sampler, not a decorative CSS approximation.
 function software(canvas,img,at){
   const {w,h,data}=at,ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
   canvas.width=w;canvas.height=h;ctx.drawImage(img,0,0,w,h);
   const frame=ctx.getImageData(0,0,w,h),src=new Uint32Array(frame.data.slice().buffer),dst=new Uint32Array(frame.data.buffer);
   const groups=[[],[],[],[],[]];
   for(let i=0;i<w*h;i++)if(data[i*4+3]>1)groups[data[i*4+2]].push(i);
   const fields=groups.map((ids,m)=>{
     const n=ids.length, list=new Float32Array(n*7);
     for(let j=0;j<n;j++){
       const i=ids[j],k=j*7,x=i%w,y=Math.floor(i/w),f=data[i*4+3]/255;
       list[k]=i;list[k+1]=x;list[k+2]=y;
       list[k+3]=(data[i*4]-128)*.25;list[k+4]=(data[i*4+1]-128)*.25;list[k+5]=f;
       list[k+6]=m===WATER?.075*Math.sin(x*.22+y*.09)+.031*Math.sin(y*.35-x*.17):m===CLOUD?.13*Math.sin(y*.02):0;
     }
     return list;
   });
   // Two pairs of integer channels are interpolated in parallel.
   function mix(a,b,f){
     const k=(f*256)|0,n=256-k;
     const rb=(((a&0xff00ff)*n+(b&0xff00ff)*k)>>>8)&0xff00ff;
     const g=(((a&0xff00)*n+(b&0xff00)*k)>>>8)&0xff00;
     return (0xff000000|rb|g)>>>0;
   }
   function sample(x,y){
     x=Math.max(0,Math.min(w-1.001,x));y=Math.max(0,Math.min(h-1.001,y));
     const ix=x|0,iy=y|0,a=iy*w+ix,b=a+w;
     return mix(mix(src[a],src[a+1],x-ix),mix(src[b],src[b+1],x-ix),y-iy);
   }
   const sine=new Float32Array(4096);
   for(let i=0;i<4096;i++)sine[i]=Math.sin(i*TAU/4096);
   function sin(x){return sine[(x*651.899)&4095];}
   let last=-1;
   function draw(t){
     if(t>=last&&t-last<.038)return;
     last=t;
     for(let m=1;m<=4;m++){
       const a=fields[m],water=m===WATER,petal=m===PETAL,phase=t*(water?2:.103);
       for(let j=0;j<a.length;j+=7){
         const i=a[j],x=a[j+1],y=a[j+2],dx=a[j+3],dy=a[j+4],f=a[j+5];
         let value;
         if(m<3){
          const q=phase+a[j+6],u=q-Math.floor(q),v=u<.5?u+.5:u-.5;
          const k=1-Math.abs(1-2*u),wgt=k*k*(3-2*k),power=.4+.6*f;
          const cross=water?(.72*sin(.46*x+.32*y-5.3*t)+.39*sin(.31*x-.43*y+7.3*t))*f:1.2*sin(.028*x+.037*y-.42*t);
          const x0=x+dy*.14*cross,y0=y-(water?dx*.115:1)*cross;
          const b=sample(x0-dx*(u-.5)*power,y0-dy*(u-.5)*power);
          const c=sample(x0-dx*(v-.5)*power,y0-dy*(v-.5)*power);
          value=mix(c,b,wgt);
         }else{
          const gust=.69+.31*sin(.82*t-x*.014+y*.007);
          const bend=sin(1.81*t+y*.029-x*.017)+.31*sin(3.2*t-x*.04+y*.026);
          const flick=sin((petal?5.9:4.3)*t+y*.134+x*.111);
          value=sample(x-dx*f*(gust*bend+(petal?.34:.22)*flick),y-dy*f*(.64*sin(1.94*t-x*.052+y*.014+1.57)+.29*flick));
         }
         dst[i]=f>=.995?value:mix(src[i],value,f);
       }
     }
     ctx.putImageData(frame,0,0);
   }
   draw(0);
   return {draw,resize(){},backend:'canvas2d',destroy(){fields.length=0;}};
 }
 function create(canvas,img,wide=false){
   const field=atlas(wide);
   let engine;
   try{engine=hardware(canvas,img,field);}catch(err){
     // A failed GL context cannot be switched to 2D; leave the real plate visible.
     canvas.style.opacity='0';console.warn('Fulmine: rendering hardware non disponibile',err);return null;
   }
   if(!engine)engine=software(canvas,img,field);
   canvas.dataset.render=engine.backend;
   canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();canvas.style.opacity='0';});
   canvas.addEventListener('webglcontextrestored',()=>{
     engine=hardware(canvas,img,field);canvas.style.opacity='';
   });
   return {draw(t){engine?.draw(t);},resize(){engine?.resize();},destroy(){engine?.destroy();},backend:engine.backend};
 }
 globalThis.FulminePaesaggio={create};
})();
