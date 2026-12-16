/*
 * Motion atlas for the two Fulmine plates, in the coordinates of the painted
 * landscape, not of a particular display. All visible colour comes from the
 * source artwork. There are no drawn waves, particles, dashes or new leaves.
 *
 * Each pixel stores a local transport vector, material class and a soft
 * coverage value. We sample two staggered versions of moving water / clouds:
 * when either flow field wraps its contribution is zero. This preserves the
 * direction through the bends without sliding the rocks along with the water.
 */
(() => {
 'use strict';
 const TAU=Math.PI*2;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 const WATER=1, CLOUD=2, TREE=3, PETAL=4;
 const BASE=[550,979], WIDE=[980,551];
 function atlas(wide){
  const [w,h]=wide?WIDE:BASE;
  const plate=document.createElement('canvas'); plate.width=w;plate.height=h;
  const c=plate.getContext('2d',{willReadFrequently:true});
  // R,G: motion range [-32,+31.75]; B: material; A: transport depth.
  const data=new Uint8Array(w*h*4);
  function put(x,y,m,u,v,k){
    const p=(y*w+x)*4;
    data[p]=Math.round(128+4*u);data[p+1]=Math.round(128+4*v);
    data[p+2]=m;data[p+3]=Math.round(255*clamp(k));
  }
  // Stroke is never rendered: this is an invisible, feathered stencil.
  function region(m,path,amount,soft,dx,dy){
    c.clearRect(0,0,w,h);c.fillStyle='#fff';c.fill(new Path2D(path));
    const mask=c.getImageData(0,0,w,h).data;
    const tmp=new Uint8Array(w*h), r=soft, size=2*r+1;
    for(let y=0;y<h;y++){
      let total=0;const offset=y*w;
      for(let x=-r;x<=r;x++)total+=mask[4*(offset+Math.max(0,x))+3];
      for(let x=0;x<w;x++){
        tmp[offset+x]=Math.round(total/size);
        total+=mask[4*(offset+Math.min(w-1,x+r+1))+3]-mask[4*(offset+Math.max(0,x-r))+3];
      }
    }
    for(let x=0;x<w;x++){
      let total=0;for(let y=-r;y<=r;y++)total+=tmp[x+Math.max(0,y)*w];
      for(let y=0;y<h;y++){
        const s=total/(size*255);
        if(s>.08){
          const k=smooth((s-.08)/.88)*amount;
          put(x,y,m,dx,dy,k);
        }
        total+=tmp[x+Math.min(h-1,y+r+1)*w]-tmp[x+Math.max(0,y-r)*w];
      }
    }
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
    region(CLOUD,'M27 0H550V88L498 111L478 91L465 49L451 97L422 110L405 81L391 125L371 131L355 78L344 124L295 112L269 132L246 94L235 82L218 107L178 111L160 81L146 115L74 96Z',.90,7,30,1);
    region(CLOUD,'M104 116Q151 122 199 140T320 143L401 124L454 129L494 130L460 157L430 176L349 172L309 187L234 166L187 166Z',.75,7,20,-1);
    // Foliage and flowers are separate materials: branches carry a broad wind
    // wave; blossom heads follow it with a much faster, lower-amplitude flutter.
    region(TREE,'M0 0H25L32 32L45 62L69 92L66 104L94 128L72 133L100 168L70 159L57 198L14 181L0 219Z M85 137L107 141L112 113L129 161L145 135L157 159L183 143L204 170L214 149L241 182L263 168L270 193L209 198L162 183L115 175Z M550 111L525 131L511 155L503 148L489 169L470 163L446 188L468 183L444 205L494 211L500 234L517 243L537 282L550 277Z',1,3,3.8,1.05);
    region(TREE,'M0 214L28 238L38 266L49 279L11 301L33 325L54 349L43 365L6 357L0 381Z M550 310L521 316L525 361L505 391L531 403L550 469Z M0 691L38 699L66 722L81 756L39 753L58 787L28 782L62 822L46 835L58 875L83 907L47 910L46 941L85 946L44 979H0Z M550 556L533 576L544 619L519 666L546 671L550 672Z M550 722L535 739L543 768L524 780L550 792Z M300 727L349 695L372 711L351 733L309 749Z',.98,3,3.4,1.05);
    region(PETAL,'M0 183L21 210L45 218L65 243L44 276L13 251L0 292Z M27 313L72 331L154 329L170 315L199 328L180 343L117 354L43 363L24 348Z M0 363L27 373L47 407L68 421L36 443L14 456L0 478Z M0 487L36 475L97 464L111 465L85 478L39 487L0 502Z M0 539L20 537L45 528L58 563L7 585L0 589Z M0 623L44 654L45 677L17 688L0 681Z M85 713L149 708L189 728L203 765L190 784L127 756L80 749Z M131 774L179 777L184 798L161 818L141 802Z M92 829L166 835L168 859L153 872L118 884L99 864Z M60 876L117 883L151 897L132 930L54 917Z M306 806L350 824L340 864L321 849Z M331 872L389 869L405 911L372 926L322 902Z M354 946L411 930L454 953L461 979H376Z M377 612L463 615L471 643L384 636Z M549 497L550 536L531 543L511 526Z M550 382L552 423L518 409L515 393Z M530 298L504 293L479 278L436 283L422 258L479 241L485 223L509 234Z M144 290L180 302L202 306L205 321L151 315Z M255 180L314 179L304 201L255 206Z',1,3,2.7,.8);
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
    region(CLOUD,'M0 0H979V61L936 26L910 54L888 45L850 69L828 66L785 82L765 62L731 86L679 85L616 48L593 56L500 48L397 55L304 52L195 66L144 61L63 75L0 71Z',.93,5,21,1);
    region(TREE,'M0 0H240L202 37L126 40L153 65L63 65L100 108L53 114L41 153L86 166L78 205L0 216Z M236 117L254 60L283 56L314 0L358 37L348 84L365 137L349 184L298 201L269 185Z M680 84L728 135L753 169L779 161L777 202L747 229L767 274L722 301L687 272L686 229L645 209Z M970 19L946 63L878 77L814 113L778 131L747 89L683 78L696 116L738 179L802 183L834 142L871 123L918 100L925 184L945 206L980 194Z M894 179L922 149L965 205L980 235L958 252L893 244L877 216Z M0 295L42 317L112 347L109 408L140 427L81 462L66 513L0 477Z M270 436L329 429L350 454L336 528L276 542L262 482Z M790 548L807 486L875 480L921 527L954 551Z',1,3,3.9,1.1);
    region(PETAL,'M10 217L158 253L110 308L18 287Z M125 342L260 389L275 421L225 412L184 383L112 388Z M108 414L229 436L285 472L257 515L161 481L96 456Z M235 257L329 302L348 338L280 339L246 316Z M751 472L784 415L827 420L860 399L929 383L961 325L980 338V537L934 513L874 477L845 487Z M826 328L888 317L955 301L944 341L862 384L817 373Z M751 278L793 279L812 303L780 323L755 305Z M740 368L764 368L787 401L724 437L713 423Z',1,3,3.1,.85);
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
