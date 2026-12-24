import {newArenaPainter,loadPic} from './arena-art-r8.mjs';
const arenaArtR8={
  "home": {
    "size": [
      466,
      834
    ],
    "bounds": [
      0.242489,
      0.303357,
      0.798283,
      0.611511
    ],
    "bbox": [
      113,
      253,
      372,
      510
    ],
    "ratio": 0.5587529976019184,
    "maskArea": 0.15148
  },
  "fulmine": {
    "size": [
      467,
      834
    ],
    "bounds": [
      0.222698,
      0.305755,
      0.783726,
      0.615108
    ],
    "bbox": [
      104,
      255,
      366,
      513
    ],
    "ratio": 0.5599520383693045,
    "maskArea": 0.15414
  },
  "luce": {
    "size": [
      508,
      766
    ],
    "bounds": [
      0.26378,
      0.314621,
      0.748031,
      0.648825
    ],
    "bbox": [
      134,
      241,
      380,
      497
    ],
    "ratio": 0.6631853785900783,
    "maskArea": 0.14336
  },
  "acqua": {
    "size": [
      508,
      766
    ],
    "bounds": [
      0.248031,
      0.315927,
      0.742126,
      0.64752
    ],
    "bbox": [
      126,
      242,
      377,
      496
    ],
    "ratio": 0.6631853785900783,
    "maskArea": 0.14682
  },
  "ombra": {
    "size": [
      508,
      766
    ],
    "bounds": [
      0.261811,
      0.355091,
      0.738189,
      0.673629
    ],
    "bbox": [
      133,
      272,
      375,
      516
    ],
    "ratio": 0.6631853785900783,
    "maskArea": 0.13593
  },
  "metallo": {
    "size": [
      508,
      766
    ],
    "bounds": [
      0.261811,
      0.356397,
      0.738189,
      0.672324
    ],
    "bbox": [
      133,
      273,
      375,
      515
    ],
    "ratio": 0.6631853785900783,
    "maskArea": 0.13513
  },
  "fuoco": {
    "size": [
      508,
      766
    ],
    "bounds": [
      0.244094,
      0.265013,
      0.753937,
      0.634465
    ],
    "bbox": [
      124,
      203,
      383,
      486
    ],
    "ratio": 0.6631853785900783,
    "maskArea": 0.16914
  },
  "terra": {
    "size": [
      508,
      766
    ],
    "bounds": [
      0.228346,
      0.262402,
      0.757874,
      0.63577
    ],
    "bbox": [
      116,
      201,
      385,
      487
    ],
    "ratio": 0.6631853785900783,
    "maskArea": 0.17641
  },
  "gravita": {
    "size": [
      508,
      766
    ],
    "bounds": [
      0.259843,
      0.326371,
      0.783465,
      0.642298
    ],
    "bbox": [
      132,
      250,
      398,
      492
    ],
    "ratio": 0.6631853785900783,
    "maskArea": 0.14469
  },
  "ghiaccio": {
    "size": [
      508,
      766
    ],
    "bounds": [
      0.265748,
      0.339426,
      0.751969,
      0.660574
    ],
    "bbox": [
      135,
      260,
      382,
      506
    ],
    "ratio": 0.6631853785900783,
    "maskArea": 0.13626
  },
  "vento": {
    "size": [
      508,
      766
    ],
    "bounds": [
      0.265748,
      0.33812,
      0.753937,
      0.660574
    ],
    "bbox": [
      135,
      259,
      383,
      506
    ],
    "ratio": 0.6631853785900783,
    "maskArea": 0.13671
  }
};
// Stage-only, textured, solid 3D arena viewed from the seating ring.
import {softwareGL} from './software-field-r3.mjs';
import {makeTunnelGeo,makeTunnelDoors,moveDoorLeaf,arcadeFieldGeometry,tunnelCamera} from './tunnel-geometry-r7.mjs';
const T=Math.PI*2,N=144,wrap=(v,n)=>(v%n+n)%n,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ray=(r,a,y)=>[Math.sin(a)*r,y,Math.cos(a)*r],sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>a.map(x=>x/Math.hypot(...a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const schemes={fulmine:{rows:6,rise:.075,crest:'electric'},luce:{rows:5,rise:.08,crest:'arch'},acqua:{rows:5,rise:.065,crest:'fin',height:.86,count:9},ombra:{rows:6,rise:.075,crest:'fin',height:1.04,count:9},metallo:{rows:6,rise:.073,crest:'fin',height:1.14,count:9},ghiaccio:{rows:6,rise:.068,crest:'fin',height:1.10,count:9},vento:{rows:5,rise:.068,crest:'fin',height:1.22,count:6},fuoco:{rows:6,rise:.073,crest:'fin',height:1.05,count:9},terra:{rows:6,rise:.077,crest:'fin',height:.86,count:12},gravita:{rows:6,rise:.065,crest:'fin',height:1.15,count:9}};
const source=url=>new Promise((resolve,reject)=>{const a=new Image();a.crossOrigin='anonymous';a.onload=()=>resolve(a);a.onerror=()=>reject(Error('Asset arena: '+url));a.src=url;});
export function artPaths(slug){
 if(slug==='fulmine')return {wall:'../../fulmine/arena/gradinate.webp',floor:'../../fulmine/arena/pista.webp',rail:'../../fulmine/arena/traliccio.webp',sky:'../../fulmine/arena/home-r2-cielo.webp'};
 if(slug==='luce')return {wall:'../arena-luce/hd/parete.webp',floor:'../arena-luce/hd/pavimento.webp',rail:'../arena-luce/hd/parete.webp',sky:'../arena-luce/hd/cielo.webp',orb:'../arena-luce/hd/astrolabio.webp'};
 return Object.fromEntries(['wall','floor','rail','sky','fin'].map((key,i)=>[key,'home-r2/'+slug+'/'+['bowl','track','rail','sky','fin'][i]+'.webp']));
}
async function images(base,slug){return Object.fromEntries(await Promise.all(Object.entries(artPaths(slug)).map(async ([k,p])=>[k,await source(new URL(p,base).href)])));}
const vertices="attribute vec3 aP;attribute vec2 aUV;attribute vec3 aLight;uniform vec3 uEye,uRight,uUp,uForward;uniform vec2 uScale;varying vec2 vUV;varying vec3 vLight;varying float vDepth;void main(){vec3 q=aP-uEye;float z=dot(q,uForward);gl_Position=vec4(dot(q,uRight)*uScale.x,dot(q,uUp)*uScale.y-.10*z,1.005*z-.0501,z);vUV=aUV;vLight=aLight;vDepth=z;}";
const fragment="precision mediump float;uniform sampler2D uTex;uniform float uPhase,uSky;varying vec2 vUV;varying vec3 vLight;varying float vDepth;void main(){vec4 c=texture2D(uTex,vUV);if(c.a<.32)discard;vec3 col=c.rgb*vLight;float grey=dot(col,vec3(.30,.59,.11));col=mix(vec3(grey),col,mix(.68,1.,uPhase))*mix(.77,1.,uPhase);if(uSky<.5)col=mix(col,vec3(.32,.33,.32),clamp((vDepth-2.)*.022,0.,.10));gl_FragColor=vec4(col,1.);}";
const vec=(p,u,v,s=1,t=[1,1,1])=>[...p,u,v,s*t[0],s*t[1],s*t[2]];
export function makeGeo(slug){
 const profile=schemes[slug],all={},push=(m,...v)=>(all[m]??=[]).push(...v.flat()),quad=(m,p0,p1,p2,p3)=>push(m,p0,p1,p2,p0,p2,p3);
 const rad=(r,a,y)=>vec(ray(r,a,y),.5+Math.sin(a)*r/2.15,.5+Math.cos(a)*r/2.15,slug==='fulmine'?1.36:1.01);
 for(let i=0;i<N;i++){const a=i*T/N,b=(i+1)*T/N;push('floor',rad(0,a,0),rad(1.075,a,0),rad(1.075,b,0));}
 const angle=i=>i*T/N,along=(i,k)=>((i%(N/k))/(N/k)),isStair=i=>Math.abs(wrap((i+.5)*3/N+.5,1)-.5)<.084;
 function band(m,r1,y1,r2,y2,v1,v2,shade=1,repeat=6,filter=()=>true,tint=[1,1,1]){
  for(let i=0;i<N;i++){if(!filter(i))continue;const a=angle(i),b=angle(i+1),u=along(i,repeat),v=u+repeat/N;quad(m,vec(ray(r1,a,y1),u,v1,shade,tint),vec(ray(r1,b,y1),v,v1,shade,tint),vec(ray(r2,b,y2),v,v2,shade,tint),vec(ray(r2,a,y2),u,v2,shade,tint));}
 }
 band('sky',7,-1,7,5,1,0,1.08,3);
 band('wall',1.075,0,1.075,.07,.99,.86,.75,6,i=>!isStair(i));
 const steps=profile.rows,top=steps*profile.rise+.07,wi=.58/steps;
 for(let k=0;k<steps;k++){
  const a=1.075+k*wi,b=a+wi,y=.07+k*profile.rise,tex=.88-(k+.2)*.49/steps;
  band('wall',a,y,b,y,tex,tex-.04,1.08,6,i=>!isStair(i));band('wall',b,y,b,y+profile.rise,tex,tex-.08,.76,6,i=>!isStair(i));
  for(let d=0;d<2;d++){const ra=a+wi*d/2,rb=ra+wi/2,sy=y+profile.rise*d/2-.052;band('wall',ra,Math.max(0,sy),rb,Math.max(0,sy),.91,.86,1.20,6,isStair);band('wall',rb,Math.max(0,sy),rb,Math.max(0,sy+profile.rise/2),.92,.84,.68,6,isStair);}
  for(const s of [-1,1])for(let q=0;q<3;q++){const t=(q+s*.084)*T/3,low=Math.max(0,y-.052);quad('wall',vec(ray(a,t,low),.12,.91,.65),vec(ray(b,t,low),.16,.91,.65),vec(ray(b,t,y+profile.rise),.16,.86,.85),vec(ray(a,t,y),.12,.86,.82));}
 }
 band('wall',1.655,top,1.92,top,.91,.85,1.10,6);band('wall',1.92,top,1.92,top+.18,.98,.79,.92,6);band('wall',1.92,top+.18,2.02,top+.18,.83,.76,1.11,6);
 // Extrude each authored fin as a solid radial crest with its original material.
 const pts=[[0,.05,.69],[.09,.07,.61],[.20,.095,.57],[.36,.10,.53],[.50,.14,.53],[.64,.20,.60],[.78,.34,.72],[.88,.55,.84],[.97,.83,.98],[1,.99,1]];
 function fin(a){
  let p=pts;if(slug==='acqua')p=[[0,.02,.30],[.10,.035,.28],[.28,.05,.24],[.46,.06,.22],[.66,.20,.34],[.81,.38,.54],[.93,.62,.80],[1,.99,1]];if(slug==='metallo')p=[[0,.02,.77],[.18,.025,.67],[.42,.09,.58],[.62,.21,.56],[.78,.38,.64],[.9,.61,.8],[1,.98,1]];
  const H=profile.height,W=(slug==='acqua'?.58:.36),th=.065;
  const spot=(y,u,side,shade)=>{const r=1.99+(.32-u)*W,t=side*th/2,v=[Math.sin(a)*r+Math.cos(a)*t,top+.18+y*H,Math.cos(a)*r-Math.sin(a)*t];return vec(v,u,1-y,shade);};
  for(let k=0;k<p.length-1;k++){const [y,l,r]=p[k],[Y,L,R]=p[k+1];for(const d of [-1,1])quad('fin',spot(y,l,d,d>0?1.13:.77),spot(y,r,d,d>0?1.13:.77),spot(Y,R,d,d>0?1.13:.77),spot(Y,L,d,d>0?1.13:.77));for(const edge of [[l,L],[r,R]])quad('fin',spot(y,edge[0],-1,.57),spot(y,edge[0],1,.76),spot(Y,edge[1],1,.76),spot(Y,edge[1],-1,.57));}
 }
 if(profile.crest==='fin')for(let k=0;k<profile.count;k++)fin((k+.5)*T/profile.count);
 function box(m,cx,cy,cz,w,h,d,tint=[1,1,1],theta=0){const p=(x,y,z,u,v,sh)=>vec([cx+Math.cos(theta)*x+Math.sin(theta)*z,cy+y,cz-Math.sin(theta)*x+Math.cos(theta)*z],u,v,sh,tint),c=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4];quad(m,p(a[0],0,a[1],.13,.91,.66),p(b[0],0,b[1],.33,.91,.78),p(b[0],h,b[1],.33,.78,.9),p(a[0],h,a[1],.13,.78,.8));}quad(m,...c.map((a,i)=>p(a[0],h,a[1],i===0||i===3?.13:.33,i<2?.78:.90,1.1)));}
 if(profile.crest==='electric'){for(let i=0;i<12;i++){const a=i*T/12,p=ray(1.94,a,top+.18);box('wall',p[0],p[1],p[2],.068,.43,.09,[1.15,1.08,.94],a);box('wall',p[0],p[1]+.28,p[2],.09,.065,.11,[.35,1.32,1.5],a);}band('rail',1.94,top+.51,1.94,top+.64,1,0,1.3,12);}
 if(profile.crest==='arch'){for(let i=0;i<12;i++){const a=i*T/12,p=ray(1.94,a,top+.18);box('wall',p[0],p[1],p[2],.115,.39,.11,[1,1,.97],a);box('wall',p[0],p[1]+.35,p[2],.16,.045,.15,[1.1,1.08,1.03],a);}for(let i=0;i<N;i++){const a=angle(i),b=angle(i+1),u=(i%12)/12,v=u+1/12,h=f=>top+.37+.19*Math.sin(Math.PI*f);quad('wall',vec(ray(1.94,a,h(u)),.01+.23*u,.08,.91),vec(ray(1.94,b,h(v)),.01+.23*v,.08,.91),vec(ray(1.94,b,top+.62),.01+.23*v,0,1.10),vec(ray(1.94,a,top+.62),.01+.23*u,0,1.10));}band('wall',1.94,top+.62,2.02,top+.62,.02,.09,1.15,12);}
 // The architectural signatures read from the world map remain present.
 // Fulmine's rising electrical monument is attached to the opposite upper ring.
 if(slug==='fulmine')for(let k=0;k<4;k++){
  const a=Math.PI+(k-1.5)*.11,p=ray(1.98,a,top+.17),h=.44+k*.21;
  box('wall',p[0],p[1],p[2],.10,h,.13,[1.16,1.20,1.23],a);
  const b=ray(1.90,a,p[1]+.03);box('wall',b[0],b[1],b[2],.020,h*.95,.018,[2.1,1.72,.70],a);
 }
 // Luce's blue astrolabe: original texture on a true globe, with solid rings.
 if(slug==='luce'){
  const c=[0,top+.91,-1.96],R=.235;box('wall',c[0],top+.18,c[2],.22,.47,.23,[1.28,1.18,.88]);
  function sphere(u,v){const t=u*T,p=v*Math.PI,x=Math.sin(p)*Math.cos(t),y=Math.cos(p),z=Math.sin(p)*Math.sin(t);return vec([c[0]+x*R,c[1]+y*R,c[2]+z*R],.5+.34*x,.38-.27*y,.88+.20*y+.12*z);}
  for(let i=0;i<36;i++)for(let j=0;j<20;j++)quad('orb',sphere(i/36,j/20),sphere((i+1)/36,j/20),sphere((i+1)/36,(j+1)/20),sphere(i/36,(j+1)/20));
  for(const axis of [0,1]){
   const tor=(u,v)=>{const a=u*T,b=v*T,r=R+.023+.014*Math.cos(b),z=.014*Math.sin(b),x=r*Math.cos(a),y=r*Math.sin(a),p=axis===0?[c[0]+x,c[1]+y,c[2]+z]:[c[0]+x,c[1]+z,c[2]+y];return vec(p,.48+.015*Math.cos(a),.018+.013*Math.sin(b),1.20);};
   for(let i=0;i<64;i++)for(let j=0;j<8;j++)quad('orb',tor(i/64,j/8),tor((i+1)/64,j/8),tor((i+1)/64,(j+1)/8),tor(i/64,(j+1)/8));
  }
 }
 const tiers=[[.54,.87,1.14],[1.22,1.00,.42],[1.20,.50,.40]];
 for(let i=0;i<3;i++){const a=i*T/3,c=ray(.67,a,.008);box('wall',c[0],c[1],c[2],.24,.018,.20,tiers[i],a);for(let j=0;j<3;j++){const p=ray(.91+j*.039,a,.006);box('wall',p[0],p[1],p[2],.13,.012,.018,tiers[i],a);}}
 for(let k=0;k<17;k++){const a=(k+.55)*2.39996,r=1.08+.09*Math.sin(k*2.7),v=ray(r,a,.01);box('rubble',v[0],v[1],v[2],.05+.048*(k%3),.03+.032*(k%4),.065+.04*(k%2),[.84,.85,.85],a+.47*k);}
 return all;
}
export async function makeInside(canvas,base,slug,onHit){
 const art=type=>new URL('arena-art-r8/'+slug+'-'+type+'.webp',base).href;
 const [gallery,field,door]=await Promise.all([loadPic(art('gallery')),loadPic(art('field')),loadPic(art('door'))]);
 canvas.dataset.arenaRenderer='authored-2.5d-r8';return newArenaPainter(canvas,{gallery,field,door},arenaArtR8[slug].bounds,4,onHit);
}
export async function regionOrbit(canvas,sky,base,slug,hit){const engine=await makeInside(canvas,base,slug,hit);const draw=(point,settled=true,phase='aperta')=>engine(point,phase,settled);Object.assign(draw,{placement:engine.placement,approach:engine.approach,dispose:engine.dispose});return draw;}

