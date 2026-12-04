// Isolated preview renderer for staged Counter mechanisms. Integration must
// only call this after a public counter-effect event; never inspect traps.
export const REMAINDER_COUNTER_VFX=Object.freeze({
 D01:['peak-transfer','111,255,171'],D02:['element-aegis','79,224,255'],D16:['energy-clamp','62,184,255'],D20:['identity-seal','193,135,255'],D21:['fusion-tether','235,164,255'],D24:['vault-clasp','255,153,102'],D25:['connection-sever','139,214,255'],
 T01:['reciprocal-swap','208,195,255'],T02:['single-absorb','128,249,211'],T03:['heavy-break','255,183,98'],T04:['ricochet','173,236,255'],T05:['fusion-fracture','216,158,245'],T06:['terrain-lock','213,171,101'],T07:['scan-stop','106,208,251'],T08:['hand-vault','138,172,235'],T09:['energy-transfer','79,230,255'],T10:['twin-salvage','201,242,155'],T11:['paired-discard','236,145,92'],T12:['phantom-target','177,114,248'],T13:['early-collapse','229,152,87'],T14:['berth-armor','163,212,240'],T15:['reverse-surge','255,134,93'],T16:['data-imprint','179,208,255'],T17:['counter-deploy','255,182,80'],T18:['bonus-siphon','126,240,204'],T19:['time-copy','191,168,255'],T20:['restore-reassembly','99,250,177'],T21:['category-cut','228,188,255'],T22:['terrain-transmute','114,234,173'],T23:['mother-answer','251,205,97'],T24:['fourth-slot','131,230,255'],T25:['solid-copy','180,221,255'],T26:['boosted-copy','255,204,100']
});
const ROOT=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'')+'/counter-vfx/';
const A={vapor:['b/billows.webp',4,2],shadow:['b/darkmatter.webp',4,2],lens:['b/lensing-disk.webp',4,4],pressure:['b/pressure-shear.webp',4,4],light:['b/photonic-volume.webp',1,1],armor:['b/forged-titanium.webp',2,2],fire:['a/fuel-motion.webp',6,4],water:['a/water-crown.webp',1,1],storm:['a/voltaic-film.webp',6,4],dust:['a/rock-dust.webp',1,1]};
export const REMAINDER_VFX_ASSETS=Object.freeze(Object.values(A).map(x=>ROOT+x[0]));
const C=x=>Math.max(0,Math.min(1,x)),F=t=>Math.sin(Math.PI*C(t)),E=(a,b,v)=>{let u=C((v-a)/(b-a));return u*u*(3-2*u)},R=(i,k=0)=>{let f=Math.sin(i*123.13+k*57.89)*43758.546;return f-Math.floor(f);};
function sprite(c,resources,key,k,x,y,w,h,alpha,angle=0){const [path,cols,rows]=A[key],im=resources.getImage(ROOT+path);if(!im||alpha<=.002)return;const j=((Math.floor(k)%(cols*rows))+cols*rows)%(cols*rows),sw=im.width/cols,sh=im.height/rows;c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=C(alpha);c.drawImage(im,(j%cols)*sw,Math.floor(j/cols)*sh,sw,sh,-w/2,-h/2,w,h);c.restore();}
function glow(c,p,rx,ry,col,a){if(!p||a<=0||rx<=0||ry<=0)return;c.save();c.globalCompositeOperation='screen';c.translate(p.x,p.y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);for(const [k,v] of [[0,1],[.22,.65],[.55,.15],[1,0]])g.addColorStop(k,'rgba('+col+','+C(v*a)+')');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();}
function grain(c,x,y,z,s,angle,col,alpha){if(alpha<=0)return;c.save();c.translate(x,y-z*5);c.rotate(angle);c.globalAlpha*=C(alpha);let g=c.createLinearGradient(-s/2,0,s/2,s*.2);g.addColorStop(0,'rgba(20,23,35,.5)');g.addColorStop(.58,'rgb('+col+')');g.addColorStop(.72,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(168,182,197,.6)');c.fillStyle=g;c.beginPath();c.moveTo(-s*.50,-s*.12);c.lineTo(s*.18,-s*.27);c.lineTo(s*.50,0);c.lineTo(s*.15,s*.20);c.closePath();c.fill();c.restore();}
function plume(c,r,p,t,col,a,size=44,key='vapor',seed=0){if(!p)return;for(let i=0;i<20;i++){let u=(t*.66+R(i,seed))%1,angle=R(i,seed+4)*Math.PI*2,l=size*(.12+u*.65),s=size*(.24+u*.51);sprite(c,r,key,i+t*16,p.x+Math.cos(angle)*l,p.y+Math.sin(angle)*l*.65,s*1.35,s*.8,a*F(u)*.62,angle);if(i%3===0)grain(c,p.x+Math.cos(angle)*l,p.y+Math.sin(angle)*l*.65,u,3,angle,col,a*F(u));}}
const path=(a,b,u,bend=0)=>{const dx=b.x-a.x,dy=b.y-a.y,n=Math.max(1,Math.hypot(dx,dy));return {x:a.x+dx*u+dy/n*Math.sin(u*Math.PI)*bend,y:a.y+dy*u-dx/n*Math.sin(u*Math.PI)*bend,angle:Math.atan2(dy,dx)}};
function flow(c,r,a,b,t,col,alpha,mode='vapor',bend=0,n=28,seed=0){if(!a||!b)return;for(let i=0;i<n;i++){const k=i/(n-1),u=t-k*.38;if(u<0||u>1)continue;const p=path(a,b,u,bend),z=Math.cos(i*2.41+t*9),x=p.x+Math.sin(i*2.41+t*8)*(4+k*10);grain(c,x,p.y,z,2+k*4,p.angle,col,alpha*(1-k));if(i%3===0)sprite(c,r,mode,i+t*19,x,p.y,21+14*k,8+8*k,alpha*(1-k)*.56,p.angle);}let p=path(a,b,C(t),bend);glow(c,p,16,10,col,alpha*.75);}
function clampShell(c,r,p,t,col,a,seed){if(!p)return;const k=E(.04,.47,t);for(let i=0;i<4;i++){let sx=i===0||i===3?1:-1,sy=i<2?-1:1,xx=p.x+sx*(1-k)*42,yy=p.y+sy*(1-k)*29;sprite(c,r,'armor',i,xx,yy,p.w*1.23,p.h*1.22,a,(1-k)*sx*.24);}glow(c,p,p.w*.36,p.h*.31,col,a*.59);}
function echo(c,r,p,target,t,a,col){const z=target||p;if(!p||!z)return;const art=p.art&&r.getImage(p.art);if(art){let u=E(.1,.74,t),n=path(p,z,u,15);c.save();c.globalAlpha*=a;c.shadowColor='rgb('+col+')';c.shadowBlur=9;c.drawImage(art,n.x-p.w/2,n.y-p.h/2,p.w,p.h);c.restore();}else flow(c,r,p,z,t,col,a,'shadow',15,24);}
function burst(c,r,p,t,col,a,key='vapor'){if(!p)return;const u=C(t);glow(c,p,42+23*u,27+11*u,col,a*(1-u));for(let i=0;i<22;i++){let w=R(i,1)*Math.PI*2,d=(12+55*R(i,9))*u;let x=p.x+Math.cos(w)*d,y=p.y+Math.sin(w)*d*.63+u*u*8;grain(c,x,y,R(i),4*(1-u),w+u,col,a*(1-u));if(i%4===0)sprite(c,r,key,i,x,y,12+u*23,8+u*12,a*(1-u)*.61,w);}}
const elementColors={plasma:'255,117,44',refrigerant:'64,211,251',cryogenic:'167,227,255',ionic:'122,219,255',mineral:'229,159,75',aerial:'189,239,215',radiant:'255,239,155',void:'189,111,255',metallic:'218,227,239',gravity:'162,92,240'};
export function drawRemainderCounterVfx(c,e,g,t,r){const row=REMAINDER_COUNTER_VFX[e?.family];if(!row||!g?.origin||!r?.getImage||e.privateTo)return;const [motif,defaultColor]=row,col=elementColors[e.damageElement]||defaultColor,source=g.origin,to=g.ship||g.weapon||source,slot=g.weapon||to,a=E(0,.1,t)*(1-E(.78,1,t)),u=E(.12,.74,t),idx=Number(e.family.slice(1));c.save();try{
 switch(motif){
 case 'peak-transfer':{
  const pressureSize=Math.max(62,to.w*.85);
  sprite(c,r,'pressure',t*17,to.x,to.y,to.w*1.6,to.h*1.5,a*.9);
  plume(c,r,to,t,col,a,pressureSize,'pressure',idx);
  glow(c,to,to.w*.67,to.h*.53,col,a*.52);
  if(g.healTarget){
   const distance=Math.hypot(g.healTarget.x-to.x,g.healTarget.y-to.y);
   if(distance>7)flow(c,r,to,g.healTarget,u,col,a,'light',22,42);
   glow(c,g.healTarget,g.healTarget.w*.62,g.healTarget.h*.50,col,a*E(.42,.8,t));
   if(t>.46)plume(c,r,g.healTarget,t,col,a*E(.42,.8,t),Math.max(34,g.healTarget.w*.5),'vapor',idx+3);
  }break;
 }
 case 'element-aegis':sprite(c,r,e.damageElement==='void'?'shadow':e.damageElement==='plasma'?'fire':e.damageElement==='ionic'?'storm':'pressure',t*25,to.x,to.y,to.w*1.5,to.h*1.34,a);plume(c,r,to,t,col,a,to.w*.65,'vapor',idx);break;
 case 'energy-clamp':case 'identity-seal':case 'vault-clasp':case 'terrain-lock':case 'hand-vault':case 'berth-armor':clampShell(c,r,slot,t,col,a,idx);if(motif==='vault-clasp'||motif==='identity-seal')sprite(c,r,'shadow',t*13,slot.x,slot.y,slot.w+32,slot.h+16,a*.67);break;
 case 'fusion-tether':case 'reciprocal-swap':case 'reverse-surge':case 'twin-salvage':case 'paired-discard':
  flow(c,r,source,to,u,col,a,'vapor',idx%2?25:-25,36);flow(c,r,to,source,u,'255,160,94',a,'shadow',idx%2?25:-25,31);break;
 case 'connection-sever':{
  const partner=g.partnerWeapon||slot,mid={x:(slot.x+partner.x)/2,y:(slot.y+partner.y)/2,w:40,h:32};
  flow(c,r,source,mid,u,col,a,'storm',-14,40);
  flow(c,r,slot,mid,E(.02,.44,t),col,a,'light',10,28);flow(c,r,partner,mid,E(.02,.44,t),col,a,'light',-10,28);
  if(t>.40){burst(c,r,mid,E(.4,1,t),col,a,'dust');sprite(c,r,'storm',t*24,mid.x,mid.y,76,60,a*.86);}
  glow(c,slot,32,42,col,a*.54);glow(c,partner,32,42,col,a*.54);break;
 }
 case 'fusion-fracture':case 'scan-stop':case 'early-collapse':case 'category-cut':
  flow(c,r,source,slot,u,col,a,'shadow',-14,35);burst(c,r,slot,E(.42,1,t),col,a,'dust');break;
 case 'single-absorb':case 'heavy-break':case 'phantom-target':plume(c,r,to,t,col,a,to.w*.9,motif==='phantom-target'?'shadow':'pressure',idx);if(motif==='heavy-break')burst(c,r,to,E(.29,1,t),col,a,'fire');else if(motif==='phantom-target'&&to.art)echo(c,r,to,{...to,x:to.x+35,y:to.y-24},u,a,col);break;
 case 'ricochet':if(g.redirectTarget)flow(c,r,to,g.redirectTarget,u,col,a,'pressure',44,37);else plume(c,r,to,t,col,a,55,'pressure');break;
 case 'energy-transfer':case 'bonus-siphon':case 'time-copy':flow(c,r,slot,source,u,col,a,motif==='time-copy'?'lens':'vapor',20,32);if(motif==='time-copy')sprite(c,r,'lens',t*31,source.x,source.y,source.w*.82,source.h*.68,a);break;
 case 'data-imprint':case 'solid-copy':case 'boosted-copy':echo(c,r,to,g.copyTarget,u,a,col);if(motif==='boosted-copy')plume(c,r,g.copyTarget||to,t,col,a,55,'fire');break;
 case 'counter-deploy':flow(c,r,source,slot,u,col,a,'fire',-22,48);glow(c,slot,36,48,col,a*E(.3,.72,t));if(t>.54)burst(c,r,slot,E(.54,1,t),col,a,'fire');break;
 case 'mother-answer':flow(c,r,source,to,u,col,a,'storm',-17,42);if(t>.64)burst(c,r,to,E(.64,1,t),col,a,'fire');break;
 case 'restore-reassembly':plume(c,r,to,t,col,a,70,'vapor',idx);clampShell(c,r,to,t,col,a,idx);glow(c,to,to.w*.63,to.h*.54,col,a*.83);break;
 case 'terrain-transmute':sprite(c,r,'lens',t*28,slot.x,slot.y,slot.w*1.4,slot.h*.85,a);burst(c,r,slot,E(.26,1,t),col,a,'dust');break;
 case 'fourth-slot':flow(c,r,source,slot,u,col,a,'light',12,28);for(let i=0;i<4;i++)glow(c,{x:slot.x+(i-1.5)*slot.w*.26,y:slot.y},11,22,col,a*E(i*.10,.6+i*.1,t));break;
 }
 }finally{c.restore();}
}
