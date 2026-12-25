(()=>{'use strict';
if(window.__eclissiStageStorage!==true || window.__r31Environment) return;
const base=new URL('.',document.currentScript.src),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const vertex=`attribute vec2 a; varying vec2 uv;void main(){gl_Position=vec4(a,0.,1.);uv=vec2((a.x+1.)*.5,(1.-a.y)*.5);}`;
const fragment=`precision highp float;varying vec2 uv;
uniform sampler2D art;uniform sampler2D masks;uniform vec2 size;uniform float sec;uniform float mode;
void main(){
 vec3 m=texture2D(masks,uv).rgb;vec3 c=texture2D(art,uv).rgb;
 float alpha=max(max(m.r,m.g),m.b);if(alpha<.012){gl_FragColor=vec4(0.);return;}
 vec3 result=c;
 if(mode<.5){
 // A small local refraction, moving across each open window pane,
 // bounded by the actual painted water mask at both ends.
 float x=uv.x*size.x,y=uv.y*size.y;
 vec2 water=vec2(sin(x*.037+y*.115-sec*2.7)*1.8+sin(x*.011-y*.048+sec*1.7)*1.0,
 sin(x*.027+y*.092-sec*2.2)*.7)/size;
 float w=min(m.r,texture2D(masks,uv+water).r);
 result=mix(result, texture2D(art,uv+water).rgb*(1.+.045*sin(x*.016+y*.13-sec*2.65)),w);
 // Wind only moves leaf textures; glazing/mullions and planters remain anchored.
 vec2 leaf=vec2(sin(sec*1.3+x*.007+y*.037)*2.5+sin(sec*.7+x*.033)*.8,
 cos(sec*1.15+x*.012+y*.036)*.55)/size;
 float l=min(m.g,texture2D(masks,uv+leaf).g);
 result=mix(result,texture2D(art,uv+leaf).rgb*(1.+.028*sin(sec*1.25+x*.01+y*.04)),l);
 // Slowly varying sun through the already-painted leaves onto the already-painted floor.
 result*=1.+m.b*(.05*sin(x*.009+y*.03+sec*.87)+.025*cos(x*.021-y*.018-sec*.6));
 }else{
 float x=uv.x*size.x,y=uv.y*size.y;
 float pulse=.14+.26*sin(sec*2.8+y*.22)+.09*sin(sec*1.15);
 // Only existing luminous coil and existing copper glints.
 result*=1.+m.r*pulse;
 result*=1.+m.g*(.05+.095*sin(sec*1.8-x*.024+y*.021));
 result*=1.+m.b*(.02+.11*sin(sec*2.8+y*.04));
 }
 // Premultiplication false; invert alpha-weight to avoid attenuation twice upon compositing.
 vec3 local=c+(result-c)/max(alpha,.012);
 gl_FragColor=vec4(clamp(local,0.,1.),alpha);
}`;
const specs=[{sel:'.market-world[data-home-bar-r34="true"]',img:':scope > img:first-of-type',key:'shop-bar',w:1983,h:793,mode:0,src:/shop-bar-r34/i},{sel:'.market-world[data-home-stock="true"]',img:':scope > img:first-of-type',key:'shop',w:1983,h:793,mode:0,src:/helios-counter/i},
{sel:'.fd-room .fd-world',img:':scope > img.fd-art',key:'decision',w:1024,h:1536,mode:1,src:/fulmine-room-(?:base|open)-r10/i}];
const states=new Map();let frame=0,last=0;
function load(u){return new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=no;a.src=u;});}
function shader(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
function tex(gl,u,unit){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,u);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
function remove(state){state.gone=true;state.canvas?.remove();if(state.gl){const gl=state.gl;state.textures?.forEach(t=>gl.deleteTexture(t));gl.deleteBuffer(state.buf);gl.deleteProgram(state.program);gl.getExtension('WEBGL_lose_context')?.loseContext();}states.delete(state.root);}
function visible(s){return !s.gone&&s.canvas?.isConnected&&!reduced.matches&&!document.hidden&&s.root.getBoundingClientRect().width>0&&s.root.getBoundingClientRect().height>0&&!s.root.closest('[inert], [hidden], .fd-room[data-cellar="open"]');}
function loop(t){frame=0;if(!document.hidden&&!reduced.matches){if(t-last>32){last=t;states.forEach(s=>{if(visible(s)&&s.gl&&!s.gl.isContextLost()){const gl=s.gl;gl.uniform1f(s.time,t*.001);gl.drawArrays(gl.TRIANGLES,0,6);s.canvas.dataset.frames=String(++s.n);}})}if([...states.values()].some(s=>s.gl&&visible(s)))frame=requestAnimationFrame(loop);}}
function wake(){if(!frame&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(loop);}
async function mount(root,spec,img){const s={root,img,spec,gone:false,n:0};states.set(root,s);
try{
 const mask=await load(new URL(spec.key+'-mask.png',base));await img.decode();
 if(s.gone||!img.isConnected||img.naturalWidth!==spec.w||img.naturalHeight!==spec.h||mask.naturalWidth!==spec.w||mask.naturalHeight!==spec.h){remove(s);return;}
 const cv=document.createElement('canvas');cv.className='r31-env';cv.setAttribute('aria-hidden','true');cv.dataset.r31=spec.key;cv.dataset.frames='0';cv.width=spec.w;cv.height=spec.h;
 const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'low-power'});if(!gl){s.gone=true;return;}
 s.gl=gl;s.canvas=cv;const p=gl.createProgram();s.program=p;gl.attachShader(p,shader(gl,gl.VERTEX_SHADER,vertex));gl.attachShader(p,shader(gl,gl.FRAGMENT_SHADER,fragment));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);const b=gl.createBuffer();s.buf=b;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const attr=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 s.textures=[tex(gl,img,0),tex(gl,mask,1)];gl.uniform1i(gl.getUniformLocation(p,'art'),0);gl.uniform1i(gl.getUniformLocation(p,'masks'),1);gl.uniform2f(gl.getUniformLocation(p,'size'),spec.w,spec.h);gl.uniform1f(gl.getUniformLocation(p,'mode'),spec.mode);s.time=gl.getUniformLocation(p,'sec');gl.viewport(0,0,spec.w,spec.h);
 img.after(cv);wake();
 }catch(e){console.warn('R31 environment disabled:',spec.key,e);remove(s);}
}
let pending=false;function scan(){pending=false;for(const [root,s] of states){if(!root.isConnected||!s.img.isConnected||(s.canvas&&!s.canvas.isConnected)||!s.spec.src.test(s.img.currentSrc||s.img.src))remove(s);}
 for(const spec of specs){document.querySelectorAll(spec.sel).forEach(root=>{const img=root.querySelector(spec.img);if(!img||!spec.src.test(img.currentSrc||img.src)||states.has(root)||reduced.matches)return;mount(root,spec,img);});}wake();}
const queue=()=>{if(!pending){pending=true;requestAnimationFrame(scan);}};
new MutationObserver(queue).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-cellar','inert','src','hidden']});
document.addEventListener('visibilitychange',queue);reduced.addEventListener('change',()=>{if(reduced.matches)[...states.values()].forEach(remove);queue();});window.__r31Environment=true;scan();
})();
