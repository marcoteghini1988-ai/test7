import {isIncarnateHeavy,drawIncarnateHeavy,INCARNATE_ASSETS} from './motherHeavyVfx.js';
// 3D-projected fantasy particles and authored choreography for the official
// machine abilities; all coordinates are measured from actual mounted models.
// Sprite atlas pixels are physically shaded/volumetric originals used by the
// Counter renderer. Every trail travels from the owning machine, never portals.
const root=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'')+'/counter-vfx/';
const assets={fire:['a/fuel-motion.webp',6,4],jet:['a/fuel-jet.webp',6,4],water:['a/water-crown.webp',1,1],dust:['a/rock-dust.webp',1,1],storm:['a/voltaic-film.webp',6,4],air:['b/pressure-shear.webp',4,4],mist:['b/billows.webp',4,2],shadow:['b/darkmatter.webp',4,2],lens:['b/lensing-disk.webp',4,4],light:['b/photonic-volume.webp',1,1],metal:['b/forged-titanium.webp',2,2]};
export const MACHINE_VFX_ASSETS=Object.freeze([...Object.values(assets).map(v=>root+v[0]),...INCARNATE_ASSETS]);
export const MACHINE_MOTIFS=Object.freeze({
 N00:'ion-orbit',C01:'solar-claws',C02:'prism-fracture',C03:'raven-flock',R01:'golden-lances',R02:'manta-current',R04:'void-collapse',
 E01:'frost-comet',E02:'storm-serpent',L01:'eclipse-crown',L03:'obsidian-hammer',L04:'astral-comet',S01:'ember-cascade',S02:'frost-lattice',S03:'tide-spiral'
});
const pal={N00:'70,198,255',C01:'255,125,34',C02:'97,234,255',C03:'168,122,231',R01:'255,193,84',R02:'48,221,202',R04:'150,70,248',E01:'156,224,255',E02:'171,197,255',L01:'255,229,143',L03:'255,157,72',L04:'93,174,255',S01:'255,137,57',S02:'117,222,255',S03:'75,233,210'};
const T=Math.PI*2,clamp=(u)=>Math.max(0,Math.min(1,u)),mix=(a,b,t)=>a+(b-a)*t,fract=u=>u-Math.floor(u),rng=(i,s=0)=>fract(Math.sin(i*173.17+s*57.19+15.83)*43758.5453),smooth=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)},wave=t=>Math.sin(Math.PI*clamp(t)),env=t=>smooth(0,.10,t)*(1-smooth(.79,1,t));
function glow(c,x,y,w,h,col,a=1,add=true){if(a<.003||w<=0||h<=0)return;c.save();c.translate(x,y);c.scale(w,h);if(add)c.globalCompositeOperation='screen';let v=c.createRadialGradient(0,0,0,0,0,1);for(const [s,k] of [[0,1],[.13,.65],[.35,.23],[.67,.07],[1,0]])v.addColorStop(s,'rgba('+col+','+clamp(a*k)+')');c.fillStyle=v;c.fillRect(-1,-1,2,2);c.restore();}
function image(c,r,name,fr,x,y,w,h,a=1,rot=0){if(a<.006||w<=0||h<=0)return;const [url,C,R]=assets[name],im=r.getImage(root+url);if(!im)return;let i=((Math.floor(fr)%(C*R))+C*R)%(C*R),sw=im.width/C,sh=im.height/R;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.globalAlpha*=clamp(a);c.drawImage(im,(i%C)*sw,Math.floor(i/C)*sh,sw,sh,-w/2,-h/2,w,h);c.restore();}
function fleck(c,x,y,z,size,rot,col,a,solid=false){
 if(a<.003)return;const s=1+z*.25,w=size*s,h=w*.42;c.save();c.translate(x,y-z*9);c.rotate(rot);c.globalAlpha*=clamp(a);if(!solid)c.globalCompositeOperation='screen';let g=c.createLinearGradient(-w/2,-h,-w/2,h);g.addColorStop(0,'rgba(242,251,255,.97)');g.addColorStop(.29,'rgb('+col+')');g.addColorStop(.76,'rgba('+col+',.78)');g.addColorStop(1,'rgba(20,18,25,.55)');c.fillStyle=g;c.beginPath();c.moveTo(-w/2,0);c.lineTo(w*.19,-h*.8);c.lineTo(w/2,-h*.08);c.lineTo(w*.24,h*.77);c.closePath();c.fill();c.restore();
}
const point=(a,b,u,arc=0)=>{const dx=b.x-a.x,dy=b.y-a.y,l=Math.max(1,Math.hypot(dx,dy));return {x:mix(a.x,b.x,u)+dy/l*Math.sin(u*Math.PI)*arc,y:mix(a.y,b.y,u)-dx/l*Math.sin(u*Math.PI)*arc,ang:Math.atan2(dy,dx),dx,dy,l};};
// Axis-aligned projected 3D path. Orbital depth raises or lowers the visible
// particle and modulates size; sparks are actual moving fragments, not labels.
function orb(c,a,b,u,col,{count=22,spread=14,orbit=1,arc=0,tail=.19,seed=0,alpha=1}={}){
 for(let i=0;i<count;i++){const k=i/count,v=u-tail*k;if(v<0||v>1)continue;const p=point(a,b,v,arc),ang=(i*2.39+u*8*orbit+seed),Z=Math.cos(ang)*(1-k),offset=Math.sin(ang)*spread*(.3+k*.9);const x=p.x-Math.sin(p.ang)*offset,y=p.y+Math.cos(p.ang)*offset;glow(c,x,y,2+4*(1-k),2+3*(1-k),col,alpha*(1-k)*.65);fleck(c,x,y,Z,1.5+2.9*(1-k),p.ang,col,alpha*(1-k));}
}
function bolt(c,a,b,t,color,seed=1,alpha=1){if(!a||!b)return;const phase=Math.floor(t*25),D=Math.hypot(b.x-a.x,b.y-a.y);if(D<1)return;for(let k=0;k<3;k++){const pts=[a];for(let i=1;i<14;i++){let u=i/14,rad=(rng(i,phase+k*5+seed)-.5)*26*Math.sin(Math.PI*u);pts.push({x:mix(a.x,b.x,u)+(b.y-a.y)/D*rad,y:mix(a.y,b.y,u)-(b.x-a.x)/D*rad});}pts.push(b);c.save();c.globalCompositeOperation='screen';c.shadowBlur=7;c.shadowColor='rgb('+color+')';for(const [w,col,aa] of [[4,color,.17],[1.6,color,.72],[.65,'244,255,255',.94]]){c.beginPath();pts.forEach((p,j)=>j?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle='rgba('+col+','+clamp(aa*alpha)+')';c.lineWidth=w;c.stroke();}c.restore();}}
function vapor(c,r,name,x,y,size,t,count,seed,col,alpha){for(let i=0;i<count;i++){const u=fract(t*.74+rng(i,seed)),ang=rng(i,seed+4)*T,rad=size*(.10+.5*u)*(.6+rng(i,seed+2)*.6),s=(.19+u*.6)*size;image(c,r,name,i,x+Math.cos(ang)*rad,y+Math.sin(ang)*rad*.56,s*1.24,s*.77,alpha*wave(u)*.48,ang+.2*t);if(i%5===0)fleck(c,x+Math.cos(ang)*rad,y+Math.sin(ang)*rad*.6,u,1.4+2.1*rng(i),ang,col,alpha*wave(u));}}
function flightCloud(c,r,name,a,b,u,width,alpha=1,arc=0,tail=.24){for(let i=0;i<18;i++){const k=i/17,v=u-tail*k;if(v<0||v>1)continue;const p=point(a,b,v,arc),s=width*(.42+.8*k);image(c,r,name,i,p.x+Math.sin(i*2.1)*s*.20,p.y+Math.cos(i*2.6)*s*.14,s*1.65,s*.86,alpha*(1-k)*.7,p.ang+.22*Math.sin(i));}}
function burst(c,r,p,t,col,name='mist',s=1,solid=false){if(t<0||t>1)return;const f=1-t;glow(c,p.x,p.y,42*s*(.45+t),24*s*(.42+t),col,f*.74);for(let i=0;i<29;i++){const a=rng(i,3)*T,L=(9+65*rng(i,8))*s,R=t*L;const x=p.x+Math.cos(a)*R,y=p.y+Math.sin(a)*R*.64+12*t*t;fleck(c,x,y,rng(i,6)*f,(1.2+5*rng(i,4))*f*s,a+t*2,col,f*.96,solid);if(i%4===0)image(c,r,name,i,x,y,(15+33*t)*s,(9+18*t)*s,f*.43,a);}
}
function shield(c,r,p,t,col='100,223,255',alpha=1,kind='mist'){glow(c,p.x,p.y+p.h*.08,p.w*.57,p.h*.48,col,alpha*.43);vapor(c,r,kind,p.x,p.y,p.w*.96,t,14,31,col,alpha*.82);}
const NPC_ELEMENT_MOTIF=Object.freeze({ionic:'N00',plasma:'C01',refrigerant:'R02',cryogenic:'E01',mineral:'L03',aerial:'E02',radiant:'L01',void:'C03',metallic:'R01',gravity:'R04'});
export const motherVisualKey=(id,element)=>MACHINE_MOTIFS[id]?id:NPC_ELEMENT_MOTIF[element]||null;
function sourceOf(g){return g.source?.emissionPoints?.[0]||null;}
// The second crest belongs to the powered discharge; both crests are
// centered on the actual contact selected by the battle renderer.
const guardianContacts={
 N00:['storm',6,0.12], C01:['jet',3,0.28], C02:['water',5,0.18],
 C03:['shadow',7,0.42], R01:['metal',4,0.06], R02:['storm',2,0.32],
 R04:['lens',3,0.48], E01:['mist',6,0.04], E02:['air',4,0.38],
 L01:['light',8,0.10], L03:['dust',5,0.02], L04:['water',3,0.22]
};
// Powered shots collect a second material around the projectile. The
// filaments meet at the same physical endpoints as the approved trajectory.
function guardianPoweredFlight(c,r,id,source,target,u,t,alpha,col){
 const [material,count,twist]=guardianContacts[id];
 const head=point(source,target,u);
 const envelope=Math.sin(Math.PI*u);
 if(envelope<.03)return;
 const width=(7+count*2)*envelope;
 for(let k=0;k<2;k++){
  const phase=u*(3+twist*8)*Math.PI+k*Math.PI;
  const offset=Math.sin(phase)*width;
  const x=head.x-Math.sin(head.ang)*offset,y=head.y+Math.cos(head.ang)*offset;
  const depth=.7+.3*Math.cos(phase);
  image(c,r,material,t*32+8*k,x,y,(11+count)*depth,(6+count)*depth,alpha*.86,head.ang+phase*.32);
  if(id==='N00'||id==='R02')bolt(c,{x,y},head,t,col,k,alpha*.7);
 }
}
function guardianContact(c,r,id,source,target,time,heavy,col){
 const [material,count,twist]=guardianContacts[id];
 const direction=Math.atan2(target.y-source.y,target.x-source.x);
 const x=target.x,y=target.y;
 for(let crest=0;crest<(heavy?2:1);crest++){
  const u=(time-crest*.23)/(1-crest*.23);
  if(u<0||u>=1)continue;
  const fade=(1-u)**1.4,radius=(7+Math.sin(u*Math.PI/2)*32)*(heavy?1.22:.87);
  const inward=id==='R04'||id==='C03';
  for(let i=0;i<count;i++){
   const angle=direction+(i/count+crest/(2*count))*T+twist*u;
   const dist=inward?45-radius*.75:radius;
   const tip={x:x+Math.cos(angle)*dist,y:y+Math.sin(angle)*dist*.77};
   const size=16+8*u;
   if(id==='N00'||id==='R02'){
    if(id==='R02')image(c,r,'water',0,x,y,radius*1.75,radius*.85,fade*.82,u);
    bolt(c,crest?tip:target,crest?{x:x+Math.cos(angle+.8)*dist,y:y+Math.sin(angle+.8)*dist*.77}:tip,u,col,i,fade*.88);
   }else if(id==='C02'||id==='E01'){
    fleck(c,tip.x,tip.y,0,crest?24:17,angle,id==='C02'?['91,246,248','191,153,255','242,237,141'][i%3]:col,fade,true);
    if(crest)fleck(c,tip.x+Math.cos(angle+.6)*8,tip.y+Math.sin(angle+.6)*8,0,11,angle+.7,col,fade,true);
   }else if(id==='C01'){
    image(c,r,crest?'fire':'jet',u*23+i,tip.x,tip.y-(crest?12*u:0),size*1.45,size*1.95,fade,angle+Math.PI/2);
   }else if(id==='L03'||id==='R01'){
    fleck(c,tip.x,tip.y+u*u*9,0,id==='L03'?20:25,angle+(id==='L03'?u*4:0),col,fade,true);
    if(crest)image(c,r,material,u*20+i,tip.x,tip.y,size*1.8,size*.95,fade,angle);
   }else if(id==='L01'){
    fleck(c,tip.x,tip.y,0,crest?35:24,angle,col,fade);
   }else{
    image(c,r,material,u*20+i,tip.x,tip.y,size*(crest?2.3:1.55),size,fade,angle+(crest?u*3:0));
   }
  }
  if(crest&&['L04','E02','R04','C03','L01'].includes(id)){
   const span=(inward?1-u:u)*75+14;
   image(c,r,material,u*23,x,y,span,span*.61,fade*.94,-direction-u*2);
  }
 }
}
// Each preview card adds its own silhouette to the existing elemental material.
// Parameters affect only projected canvas marks and their movement.
const prebossSignatures={
 'PB-01-04':['spark','storm',3], 'PB-01-03':['split','storm',2], 'PB-01-07':['cage','storm',6],
 'PB-02-03':['seed','fire',3], 'PB-02-05':['fan','jet',5], 'PB-02-08':['ring','fire',8],
 'PB-03-01':['drop','water',3], 'PB-06-04':['blade','water',2], 'PB-03-04':['spiral','water',7],
 'PB-04-04':['blade','shadow',3], 'PB-04-06':['shard','shadow',5], 'PB-04-08':['fan','shadow',3],
 'PB-05-03':['shard','metal',3], 'PB-05-02':['ring','metal',5], 'PB-05-07':['cage','metal',8],
 'PB-11-05':['seed','dust',3], 'PB-07-03':['ring','dust',6], 'PB-07-04':['shard','dust',6],
 'PB-08-02':['seed','mist',4], 'PB-08-06':['blade','mist',3], 'PB-08-03':['split','mist',5],
 'PB-09-04':['fan','air',2], 'PB-09-02':['spiral','air',5], 'PB-09-08':['ring','air',8],
 'PB-10-03':['spark','light',3], 'PB-10-02':['fan','light',6], 'PB-10-06':['split','light',4],
 'PB-03-06':['drop','lens',2], 'PB-04-05':['spiral','lens',5], 'PB-09-05':['ring','lens',7]
};
function drawPrebossSignature(c,r,signature,a,b,u,hit,t,col,flightAlpha){
 const [shape,material,n]=signature;
 if(hit>=1||(!b.actual&&hit>=0))return;
 const travel=hit<0,progress=travel?u:hit;
 const center=travel?point(a,b,u):b;
 const direction=Math.atan2(b.y-a.y,b.x-a.x);
 const alpha=travel?flightAlpha:1-hit;
 const span=travel?8+6*Math.sin(u*Math.PI):8+28*hit;
 c.save();c.translate(center.x,center.y);c.rotate(direction);c.globalAlpha*=alpha;
 const ink='rgb('+col+')';c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=1.5;
 if(['ring','spiral','drop','seed'].includes(shape)){
  c.beginPath();
  if(shape==='spiral'){
   for(let i=0;i<=36;i++){
    const f=i/36,ang=f*Math.PI*3+t*5;
    const x=Math.cos(ang)*span*f,y=Math.sin(ang)*span*f*.64;
    if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
   }
  }else c.ellipse(0,0,span*(shape==='drop'?1.4:1),span*(shape==='ring'?.40:.82),shape==='ring'?-.45:0,0,T);
  c.stroke();
 }
 for(let i=0;i<n;i++){
  const theta=shape==='fan'?(i/(n-1)-.5)*1.5:shape==='blade'?(i%2?Math.PI:0):i*T/n;
  const spin=['ring','spiral','shard'].includes(shape)?progress*2:0;
  const x=Math.cos(theta+spin)*span,y=Math.sin(theta+spin)*span*.76;
  if(['spark','split','cage'].includes(shape)){
   c.beginPath();c.moveTo(0,0);c.lineTo(x*.45-y*.15,y*.45+x*.15);c.lineTo(x,y);
   if(shape==='cage')c.lineTo(Math.cos(theta+T/n)*span,Math.sin(theta+T/n)*span*.76);
   c.stroke();
  }
  if(shape==='shard'||shape==='blade')fleck(c,x,y,0,travel?9:14,theta+spin,col,.9,true);
  else image(c,r,material,t*22+i,x,y,travel?10:16,travel?7:11,.83,theta+spin);
 }
 c.restore();
}

function mother(c,q,g,t,r){
 const id=motherVisualKey(q.model,q.element),a=sourceOf(g);if(!id||!a)return;const motif=MACHINE_MOTIFS[id],col=pal[id],heavy=q.tier==='heavy',S=heavy?1.32:1;
 const charge=1-smooth(.30,.47,t),fire=smooth(.08,.24,t),z=smooth(.18,.66,t),hitU=(t-.66)/.34,scale=env(t);
 // NPC-only authored elemental charge/impact; origin and timing remain identical.
 const npcMaterial=String(q.model||'').startsWith('NPC-')?({'manta-current':'water','raven-flock':'shadow','obsidian-hammer':'dust'}[motif]||null):null;
 if(npcMaterial){
  const strength=scale*charge;
  image(c,r,npcMaterial,t*24,a.x,a.y,Math.max(24,a.w*.68)*S,Math.max(18,a.h*.62)*S,strength*.88,motif==='manta-current'?-Math.PI/2:t*.46);
  vapor(c,r,npcMaterial,a.x,a.y,30*S,t,12,13,col,strength*.62);
  glow(c,a.x,a.y,6*S,4*S,col,strength*.39);
 }else{
  glow(c,a.x,a.y,a.w*.43,a.h*.39,col,scale*charge*.98);glow(c,a.x,a.y,10*S,6*S,'240,252,255',charge*scale*.94);vapor(c,r,motif==='raven-flock'?'shadow':motif==='solar-claws'?'fire':motif==='obsidian-hammer'?'dust':'mist',a.x,a.y,34*S,t,12,13,col,charge*scale*.7);
 }
 for(const b of g.targets.length?g.targets:g.attempted?[g.attempted]:[]){
  const u=z,p=point(a,b,u),beamAlpha=fire*(1-smooth(.67,.83,t));if(t<.18)continue;
  if(z>0&&t<.84){const seed=Object.keys(MACHINE_MOTIFS).indexOf(id)+1,wakeSize=[12,20,10,17,11,23,27,20,24,16,25,17,18,22,15][seed-1]*S;
   for(let k=0;k<27;k++){let v=z-k*.0125;if(v<0)continue;const j=point(a,b,v,Math.sin(seed*2.1)*8),w=wakeSize*(.30+k*.028);glow(c,j.x,j.y,w,w*.48,col,beamAlpha*(1-k/27)**1.9*.31);}
   for(let k=0;k<8;k++){let v=z-k*.038;if(v<0)continue;const j=point(a,b,v);const spread=wakeSize*(.2+.12*k);fleck(c,j.x+Math.sin(k*2.1+t*16)*spread,j.y+Math.cos(k*1.9+t*9)*spread*.45,Math.sin(k),2.7*S,j.ang,col,beamAlpha*(1-k/8));}
  }
  if(heavy&&Object.hasOwn(guardianContacts,q.model))guardianPoweredFlight(c,r,id,a,b,u,t,beamAlpha,col);
  switch(motif){
   case 'ember-cascade':
    for(let k=0;k<5;k++){const v=clamp(u-k*.035),j=point(a,b,v,Math.sin(k*2.5)*18*S);image(c,r,'fire',t*32+k,j.x,j.y,40*S,29*S,beamAlpha,j.ang);orb(c,a,b,v,col,{count:13,spread:9*S,arc:Math.sin(k*2.5)*18*S,tail:.17,alpha:beamAlpha*.7});}break;
   case 'frost-lattice':
    for(let k=0;k<12;k++){const v=clamp(u-k*.02),j=point(a,b,v,Math.cos(k*1.9)*16*S);fleck(c,j.x,j.y,Math.sin(k),13*S,j.ang+k*.8,'178,240,255',beamAlpha,true);glow(c,j.x,j.y,11*S,7*S,col,beamAlpha*.4);}flightCloud(c,r,'mist',a,b,u,20*S,beamAlpha*.67,0,.28);break;
   case 'tide-spiral':
    for(let k=0;k<3;k++){const j=point(a,b,u,Math.sin(t*8+k*2.1)*22*S);image(c,r,'water',0,j.x,j.y,42*S,26*S,beamAlpha*.7,j.ang+k);orb(c,a,b,u,col,{count:20,spread:12*S,orbit:k+1,arc:Math.sin(k*2.1)*14*S,tail:.31,alpha:beamAlpha*.5});}break;
   case 'ion-orbit':
    orb(c,a,b,u,col,{count:52,orbit:2.4,spread:17*S,tail:.35,alpha:beamAlpha});glow(c,p.x,p.y,22*S,14*S,col,beamAlpha);for(let k=0;k<4;k++){const j=point(a,b,clamp(u-.05*k));bolt(c,p,j,t,col,k,beamAlpha*.38);}break;
   case 'solar-claws':
    for(let k=-1;k<=1;k++){let off=k*17*S,a2=g.source.emissionPoints?.length?g.source.emissionPoints[Math.abs(k)%g.source.emissionPoints.length]:{...a,x:a.x+off*.48},p2=point(a2,b,u,off);flightCloud(c,r,'fire',a2,b,u,22*S,beamAlpha,off,.29);image(c,r,'jet',t*38+k+2,p2.x,p2.y,35*S,47*S,beamAlpha,p2.ang+Math.PI*.5);glow(c,p2.x,p2.y,10*S,7*S,'255,221,116',beamAlpha);}break;
   case 'prism-fracture':
    for(let i=0;i<29;i++){const delay=rng(i,5)*.12,v=u-delay;if(v<0)continue;const qq=point(a,b,v,(rng(i,8)-.5)*38*S);const cc=['111,237,255','208,171,255','245,238,151'][i%3];fleck(c,qq.x,qq.y,Math.sin(i+t*12),8.1*S,qq.ang+t*7+i,cc,beamAlpha,true);glow(c,qq.x,qq.y,9,5,cc,beamAlpha*.25);}break;
   case 'raven-flock':
    for(let i=0;i<12;i++){let v=clamp(u-i*.03),p2=point(a,b,v,(i%2?1:-1)*(10+i*2)*S);image(c,r,'shadow',i,p2.x,p2.y,29*S,16*S,beamAlpha*.84,p2.ang);fleck(c,p2.x,p2.y,Math.sin(v*13+i),16*S,p2.ang+Math.sin(v*18+i)*.55,col,beamAlpha,true);}break;
   case 'golden-lances':
    for(let k=0;k<3;k++){let a2=g.source.emissionPoints?.length?g.source.emissionPoints[k%g.source.emissionPoints.length]:{...a,x:a.x+(k-1)*a.w*.19},v=clamp(u-k*.025),p2=point(a2,b,v,(k-1)*14);const L=42*S*(1-.08*k);glow(c,p2.x,p2.y,L*.36,L*.2,col,beamAlpha);fleck(c,p2.x,p2.y,.3,L,p2.ang,'255,212,100',beamAlpha);orb(c,a2,b,v,col,{count:20,spread:5,tail:.25,arc:(k-1)*14,alpha:beamAlpha*.48});}break;
   case 'manta-current':
    image(c,r,'water',0,p.x,p.y,71*S,42*S,beamAlpha,p.ang-Math.PI*.5);flightCloud(c,r,'mist',a,b,u,31*S,beamAlpha*.87,22,.36);for(let i=0;i<40;i++){let v=u-i*.006;if(v<0)continue;const j=point(a,b,v,22+Math.sin(v*10+i)*11);fleck(c,j.x,j.y,Math.sin(i),3.4,j.ang,'120,248,230',beamAlpha*.78);}break;
   case 'void-collapse':
    image(c,r,'lens',t*35,p.x,p.y,106*S,65*S,beamAlpha,p.ang+.27);flightCloud(c,r,'shadow',a,b,u,39*S,beamAlpha,0,.29);orb(c,a,b,u,col,{count:32,spread:21,tail:.22,orbit:-2.1,alpha:beamAlpha});break;
   case 'frost-comet':
    flightCloud(c,r,'mist',a,b,u,35*S,beamAlpha,12,.36);for(let j=0;j<4;j++)fleck(c,p.x+Math.cos(j*T/4+t*12)*7,p.y+Math.sin(j*T/4+t*12)*6,Math.sin(j*T/4+t*12),25*S,p.ang+(j-1.5)*.23,'142,230,255',beamAlpha,true);for(let i=0;i<21;i++){let v=u-i*.014;if(v<0)continue;const j=point(a,b,v,12+(rng(i)-.5)*38);fleck(c,j.x,j.y,rng(i,3),8*S,j.ang+i,'158,232,255',beamAlpha*.95,true);}break;
   case 'storm-serpent':{
    const head=point(a,b,u,9*Math.sin(t*14));image(c,r,'air',t*24,head.x,head.y,105*S,45*S,beamAlpha,head.ang);flightCloud(c,r,'mist',a,b,u,27*S,beamAlpha*.77,16,.22);bolt(c,a,head,t,col,11,beamAlpha);bolt(c,a,head,t,col,48,beamAlpha*.73);image(c,r,'storm',t*28,head.x,head.y,58*S,40*S,beamAlpha,head.ang);break;}
   case 'eclipse-crown':
    image(c,r,'lens',t*32,p.x,p.y,78*S,52*S,beamAlpha,p.ang);for(let i=0;i<8;i++){const phi=t*10+i*T/8,off=20*S*Math.cos(phi);let j=point(a,b,u,off);fleck(c,j.x,j.y,Math.sin(phi),18*S,j.ang+phi*.34,col,beamAlpha);glow(c,j.x,j.y,13,11,col,beamAlpha*.46);}break;
   case 'obsidian-hammer':
    image(c,r,'metal',0,p.x,p.y,69*S,56*S,beamAlpha,p.ang+t*2);image(c,r,'metal',3,p.x,p.y,69*S,56*S,beamAlpha,p.ang+t*2);flightCloud(c,r,'dust',a,b,u,36*S,beamAlpha,0,.3);for(let i=0;i<8;i++){const j=point(a,b,clamp(u-i*.027),(rng(i)-.5)*15);fleck(c,j.x,j.y,0,12*S,j.ang+t*2,col,beamAlpha*.9,true);}break;
   case 'astral-comet':
    for(let i=0;i<3;i++){const a2=g.source.emissionPoints?.length?g.source.emissionPoints[i%g.source.emissionPoints.length]:{...a,x:a.x+(i-1)*a.w*.16},v=clamp(u-i*.07),j=point(a2,b,v,18*(i-1));orb(c,a2,b,v,col,{count:22,spread:9,tail:.26,arc:18*(i-1),orbit:1.5,alpha:beamAlpha});glow(c,j.x,j.y,15*S,8*S,i===1?'220,246,255':col,beamAlpha*.85);image(c,r,'water',0,j.x,j.y,24*S,18*S,beamAlpha,j.ang);}break;
  }
  if(prebossSignatures[q.model])drawPrebossSignature(c,r,prebossSignatures[q.model],a,b,u,hitU,t,col,beamAlpha);
  if(hitU>=0&&b.actual&&(Object.hasOwn(guardianContacts,q.model)||q.model?.startsWith('PB-')))guardianContact(c,r,id,a,b,hitU,heavy,col);
  if(hitU>=0&&b.actual){if(npcMaterial){const decay=Math.exp(-hitU*4);image(c,r,npcMaterial,hitU*20,b.x,b.y,b.w*(.55+hitU*.40),b.h*(.55+hitU*.30),decay*.88,hitU*.5);glow(c,b.x,b.y,b.w*.22,b.h*.18,col,decay*.34);}else glow(c,b.x,b.y,b.w*.38,b.h*.33,col,Math.exp(-hitU*4)*.90);burst(c,r,b,hitU,col,npcMaterial||(motif==='solar-claws'?'fire':motif==='void-collapse'||motif==='raven-flock'?'shadow':motif==='obsidian-hammer'?'dust':'mist'),S*1.17,['obsidian-hammer','prism-fracture'].includes(motif));}
  else if(hitU>=0&&q.blocked)shield(c,r,b,t,col,(1-clamp(hitU))*.67,'mist');
 }
}
function support(c,q,g,t,r){
 const a=g.source,m=g.mother,b=g.targets||[],alpha=q.persistent?.52:env(t),u=smooth(.15,.88,t),d=g.owner==='A'?-1:1;
 switch(q.kind){
  case 'regeneration':{if(!m)return;orb(c,a,m,u,'79,240,210',{count:36,spread:16,tail:.43,arc:d*16,alpha:alpha});vapor(c,r,'mist',m.x,m.y,m.w*.84,t,17,12,'125,255,204',alpha);glow(c,m.x,m.y,m.w*.45,m.h*.38,'126,234,182',alpha*.72);break;}
  case 'last-guard':{vapor(c,r,'dust',a.x,a.y,a.w*1.1,t,14,12,'255,211,125',alpha);if(q.amount>0&&m){orb(c,a,m,u,'255,209,112',{count:35,tail:.45,spread:14,arc:d*25,alpha});shield(c,r,m,t,'110,247,197',alpha,'mist');}break;}
  case 'trap-seal':{glow(c,a.x,a.y,a.w*.37,a.h*.34,'161,154,255',alpha*.76);for(const z of b){if(!q.persistent)orb(c,a,z,u,'149,187,255',{count:27,spread:7,alpha});c.save();c.translate(z.x,z.y);c.beginPath();c.rect(-z.w*.48,-z.h*.46,z.w*.96,z.h*.92);c.clip();glow(c,0,0,z.w*.62,z.h*.58,'116,178,255',alpha*.67);for(let i=0;i<7;i++){let x=mix(-z.w*.5,z.w*.5,fract(t*.32+i/7));fleck(c,x,-z.h*.27+Math.sin(x*.1)*7,0,5,1.1,'178,228,255',alpha*.55);}c.restore();}break;}
  case 'scout':{glow(c,a.x,a.y,a.w*.35,a.h*.3,'143,200,255',alpha);for(const z of b){image(c,r,'light',0,(a.x+z.x)/2,(a.y+z.y)/2,65,Math.hypot(z.x-a.x,z.y-a.y)*1.1,alpha,Math.atan2(z.y-a.y,z.x-a.x)-Math.PI/2);orb(c,z,a,u,'153,225,255',{count:20,spread:8,tail:.30,alpha});glow(c,z.x,z.y,z.w*.5,z.h*.45,'142,227,255',alpha*.68);}break;}
  case 'wind':{for(const z of b){let p=point(a,z,u,d*31);image(c,r,'air',t*25,p.x,p.y,98,42,alpha,p.ang);flightCloud(c,r,'mist',a,z,u,24,alpha*.7,d*31);if(t>.65)burst(c,r,z,(t-.65)/.35,'134,241,213','mist',.7);}break;}
  case 'binaria':{glow(c,a.x,a.y,a.w*.48,a.h*.36,'232,176,62',alpha*.82);for(const z of b){orb(c,a,z,u,'255,198,83',{count:32,spread:8,arc:21,alpha});orb(c,a,z,u,'61,217,255',{count:30,spread:8,arc:-21,alpha});}break;}
  case 'relay':{for(const z of b){orb(c,a,z,u,'58,216,255',{count:27,spread:7,tail:.35,alpha});if(t>.38)bolt(c,a,z,t,'151,229,255',5,alpha*.66);}break;}
  case 'nebula':{if(m){image(c,r,'air',t*18,m.x,m.y,m.w*1.17,m.h*1.04,alpha*.69);shield(c,r,m,t,'91,224,235',alpha,'mist');}glow(c,a.x,a.y,a.w*.49,a.h*.39,'100,240,255',alpha*.57);break;}
  case 'phoenix':{vapor(c,r,'fire',a.x,a.y,a.w*1.25,t,22,33,'255,130,42',alpha);for(const z of b){const n=Math.max(1,Math.min(4,q.amount||1));for(let i=0;i<n;i++){const v=clamp(u-i*.07),p=point(a,z,v,(i-1.5)*19);image(c,r,'fire',t*22+i,p.x,p.y,30,33,alpha,p.ang);glow(c,p.x,p.y,13,12,'255,211,116',alpha*.79);}shield(c,r,z,t,'255,205,90',alpha,'mist');}break;}
  case 'sacrifice':{const p0={...a,y:a.y-d*a.h*.14};image(c,r,'lens',t*29,p0.x,p0.y,85,51,alpha*(1-smooth(.2,.45,t)));for(const z of b){const p=point(p0,z,u,d*22);image(c,r,'lens',t*34,p.x,p.y,87,53,alpha,p.ang);orb(c,p0,z,u,'255,199,96',{count:34,orbit:3,spread:15,arc:d*22,alpha});if(t>.73&&q.amount>0)burst(c,r,z,(t-.73)/.27,'255,220,141','fire',1.2);}break;}
  case 'poison-cast':{vapor(c,r,'shadow',a.x,a.y-a.h*.16,a.w*.85,t,21,55,'171,75,233',alpha);for(let i=0;i<7;i++){let ph=fract(t*1.5+i/7),x=a.x+Math.sin(i*2.3)*a.w*.18,y=a.y-a.h*.28-ph*21;fleck(c,x,y,0,4,Math.PI/2,'181,237,93',alpha*wave(ph));}break;}
  case 'poison-tick':{for(const z of b){vapor(c,r,'shadow',z.x,z.y,z.w*.80,t,18,38,'166,61,231',alpha);glow(c,z.x,z.y,z.w*.41,z.h*.34,'149,61,191',alpha*.40);}break;}
  case 'storm':{vapor(c,r,'dust',a.x,a.y,a.w*1.12,t,15,2,'246,191,93',alpha);for(const z of b){bolt(c,a,z,t,'181,218,255',Math.round(z.x),alpha);glow(c,z.x,z.y,z.w*.68,z.h*.57,'216,236,255',alpha*.9);}break;}
  case 'ark-charge':{for(let i=0;i<3;i++){const x=a.x+(i-1)*a.w*.21,y=a.y-d*a.h*.22;glow(c,x,y,10,17,'79,224,255',alpha*.76);for(let j=0;j<8;j++){const v=fract(t*1.5+j/8);fleck(c,x+Math.cos(v*T+i)*6,y+Math.sin(v*T+i)*10,.2,3,1.4,'154,242,255',alpha);}}break;}
  case 'ark':{for(const z of b){bolt(c,a,z,t,'65,232,255',Math.round(z.x),alpha);if(t>.45&&z.actual)burst(c,r,z,(t-.45)/.55,'105,238,255','mist',.73);}image(c,r,'storm',t*31,a.x,a.y,a.w*1.08,a.h*1.03,alpha);break;}
 }
}
export function drawMachineAbility(c,q,g,t,r,options={}){if(!g?.source||!r?.getImage)return;c.save();try{if(isIncarnateHeavy(q)&&drawIncarnateHeavy(c,q,g,t,r,{...options,blockIndicator:(b,time)=>shield(c,r,b,time,'100,223,255',Math.max(0,Math.min(.8,(1.55-time)*1.2)),'mist')}))return;q.kind==='generator'?mother(c,q,g,clamp(t),r):support(c,q,g,clamp(t),r);}finally{c.restore();}}
