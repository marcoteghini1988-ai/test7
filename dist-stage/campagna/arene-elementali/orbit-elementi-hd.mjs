/* Native, continuously rotating panorama. Artwork is a single environment;
   ray projection is perspective-correct, not flat sliding cards. */
const TAU=Math.PI*2;
const CONFIGS={"ghiaccio":{"gates":[0.1395,0.5005,0.861],"doorRegion":{"top":0.54,"bottom":0.815,"width":0.083},"feet":[0.46,0.665],"height":0.095,"focal":0.37},"vento":{"gates":[0.1814,0.5,0.8214],"doorRegion":{"top":0.52,"bottom":0.759,"width":0.073},"feet":[0.46,0.705],"height":0.095,"focal":0.37},"gravita":{"gates":[0.168,0.5005,0.834],"doorRegion":{"top":0.53,"bottom":0.818,"width":0.085},"feet":[0.46,0.69],"height":0.095,"focal":0.37},"fuoco":{"gates":[0.1777,0.5005,0.822],"doorRegion":{"top":0.55,"bottom":0.734,"width":0.09},"feet":[0.46,0.665],"height":0.095,"focal":0.37},"terra":{"gates":[0.2076603599446239,0.501153668666359,0.7937240424550069],"doorRegion":{"top":0.52,"bottom":0.793,"width":0.062},"feet":[0.46,0.705],"height":0.095,"focal":0.37}};

const wrap=(n,len)=>((n%len)+len)%len;
function align(u,gates){
 const q=u*3, i=Math.floor(q), t=q-i;
 const a=gates[wrap(i,3)]+Math.floor(i/3), b=gates[wrap(i+1,3)]+Math.floor((i+1)/3);
 return a+(b-a)*t;
}
const VS=`attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}`;
const FS=gates=>`precision highp float;
uniform sampler2D art;uniform vec2 size;uniform float pos;uniform float focal;uniform float pitch;
const float TAU=6.28318530718;
float align(float u){
 float q=u*3.,i=floor(q),t=q-i;
 float a=mod(i,3.),b=mod(i+1.,3.);
 vec3 gates=vec3(${gates[0]},${gates[1]},${gates[2]});
 float g0=(a<.5?gates.x:(a<1.5?gates.y:gates.z))+floor(i/3.);
 float g1=(b<.5?gates.x:(b<1.5?gates.y:gates.z))+floor((i+1.)/3.);
 return mix(g0,g1,t);
}
void main(){
 vec2 ray=(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)-size*.5)/focal;
 float cp=cos(pitch),sp=sin(pitch);
 vec3 d=normalize(vec3(ray.x,ray.y*cp+sp,cp-ray.y*sp));
 float az=atan(ray.x);
 vec2 uv=vec2(fract(align(pos/3.+az/TAU)),clamp(.0+1.0*(size.y-gl_FragCoord.y)/size.y,0.,1.));
 vec4 texel=texture2D(art,uv);
 // Seam feather only at the two wrap edges: the architectural alignment stays fixed.
 float edge=min(uv.x,1.-uv.x);
 if(edge<.020){
  vec4 other=texture2D(art,vec2(1.-uv.x,uv.y));
  texel=mix(other,texel,.5+.5*smoothstep(0.,.020,edge));
 }
 gl_FragColor=texel;
}`;
function initGL(canvas,img,gates){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!gl) return null;
 const shaders=[];
 const compile=(kind,src)=>{const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));shaders.push(s);return s;};
 const p=gl.createProgram();for(const s of [compile(gl.VERTEX_SHADER,VS),compile(gl.FRAGMENT_SHADER,FS(gates))])gl.attachShader(p,s);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.uniform1i(gl.getUniformLocation(p,'art'),0);
 const size=gl.getUniformLocation(p,'size'),pos=gl.getUniformLocation(p,'pos'),f=gl.getUniformLocation(p,'focal'),pi=gl.getUniformLocation(p,'pitch');
 const draw=(w,h,position,focal,pitch)=>{if(gl.isContextLost())return;gl.viewport(0,0,w,h);gl.uniform2f(size,w,h);gl.uniform1f(pos,wrap(position,3));gl.uniform1f(f,focal);gl.uniform1f(pi,pitch);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
 draw.dispose=()=>{gl.deleteTexture(tex);gl.deleteBuffer(buf);for(const s of shaders)gl.deleteShader(s);gl.deleteProgram(p);};return draw;
}
function fallback(canvas,img,gates){
 // The browser may disable WebGL. Use cylindrical strip projection of the SAME art.
 const ctx=canvas.getContext('2d',{alpha:false});
 return (w,h,position,f,pitch)=>{
  const iw=img.naturalWidth,ih=img.naturalHeight,step=Math.max(1,Math.floor(w/500));ctx.imageSmoothingQuality='high';
  for(let x=0;x<w;x+=step){const ray=(x+.5-w/2)/f,angle=Math.atan(ray),center=wrap(align(position/3+angle/TAU,gates),1)*iw;const v0=0,v1=1;
   ctx.drawImage(img,Math.min(iw-1,Math.max(0,center)),Math.max(0,v0*ih),1,Math.min(1,v1)*ih-Math.max(0,v0*ih),x,0,step,h);
  }
 };
}
export async function elementOrbit(canvas,sky,base,slug,hit){
 const artBase=new URL('./hd-elementi/'+slug+'/',base);const config=CONFIGS[slug];if(!config)throw Error('Missing arena config');
 const {gates,doorRegion}=config;const img=new Image();img.src=new URL('panorama.webp',artBase).href;await img.decode();
 const render=initGL(canvas,img,gates)||fallback(canvas,img,gates);
 const draw=(position,snapped)=>{
  const w=canvas.width,h=canvas.height;if(!w||!h)return;
  // Portrait stays immersive and tablet retains natural rectilinear perspective.
  const focal=Math.max(h*(config.focal||.37),w*.48),pitch=0;
  render(w,h,position,focal,pitch);
  if(!snapped){hit(null);return;}
  const center=wrap(Math.round(position),3),left=gates[center],span=(gates[wrap(center+1,3)]+(center===2?1:0)-left),delta=doorRegion.width*.5/span*TAU/3;
  const y=v=>v;
  const top=Math.max(.08,y(doorRegion.top)),bottom=Math.min(.91,y(doorRegion.bottom)),width=Math.min(.96,2*focal*Math.tan(delta)/w);
  hit([.5-width/2,top,width,bottom-top]);
 };
 draw.dispose=()=>render.dispose?.();return draw;
}
