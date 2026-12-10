// Generic Counter cinematics; authoritative targets/events only. Material textures
// from the already approved original optical/metal bakes, with distinct motion.
const ROOT=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'')+'/counter-vfx/b/';
const asset=(r,name)=>r.getImage(ROOT+name+'.webp');
const clamp=x=>Math.min(1,Math.max(0,x)),lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(n,s=0)=>((Math.sin(n*71.432+s*51.41)*43758.5453)%1+1)%1;
const glow=(c,x,y,rx,ry,rgb,a)=>{if(a<=0)return;c.save();c.globalCompositeOperation='screen';c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${rgb},${clamp(a)})`);g.addColorStop(.24,`rgba(${rgb},${clamp(a*.55)})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();};
const cell=(c,im,cols,rows,i,x,y,w,h,rotation,a)=>{if(!im||a<=.01)return;const sw=im.width/cols,sh=im.height/rows;i=Math.floor(i)% (cols*rows);c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(rotation);c.drawImage(im,(i%cols)*sw,Math.floor(i/cols)*sh,sw,sh,-w/2,-h/2,w,h);c.restore();};
const fade=t=>Math.min(1,t*6,(1-t)*5),smooth=t=>clamp(t)**2*(3-2*clamp(t));
function plate(c,x,y,w,h,angle,heat,a){
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=a;
 const g=c.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,'#162c3e');g.addColorStop(.16,'#b0c6d1');g.addColorStop(.2,'#334a59');g.addColorStop(.48,'#809ab0');g.addColorStop(.55,'#263a4b');g.addColorStop(.85,'#0b1421');g.addColorStop(1,'#5e7a91');
 c.fillStyle=g;c.beginPath();c.moveTo(-w*.48,-h*.27);c.lineTo(-w*.26,-h*.5);c.lineTo(w*.35,-h*.5);c.lineTo(w*.5,-h*.1);c.lineTo(w*.29,h*.5);c.lineTo(-w*.35,h*.42);c.closePath();c.fill();c.lineWidth=1;c.strokeStyle=heat;c.stroke();
 c.fillStyle='#304a60';c.fillRect(-w*.27,-h*.08,w*.52,h*.11);c.restore();
}
function spark(c,x,y,t,rgb,index,extent=50){const u=clamp((t-rnd(index,3)*.12)/.9);const th=rnd(index,8)*Math.PI*2,d=u*(14+extent*rnd(index,4));const px=x+Math.cos(th)*d,py=y+Math.sin(th)*d*.65+13*u*u;glow(c,px,py,1.2+2*rnd(index,6),1.2,rgb,(1-u)*.88);}
function adaptive(c,e,g,t,r){const z=g.ship,a=fade(t);const im=asset(r,'forged-titanium');
 for(let i=0;i<8;i++){let u=smooth((t-i*.035)*2.8),angle=i*Math.PI/4,x=z.x+Math.cos(angle)*(z.w*.34+55*(1-u)),y=z.y+Math.sin(angle)*(z.h*.29+37*(1-u));cell(c,im,2,2,i,x,y,z.w*.48,z.h*.42,angle*.45,a*.85);glow(c,x,y,14,4,'54,206,248',a*u*.7);}
 if(e.action==='adapt')for(let i=0;i<45;i++)spark(c,z.x,z.y-z.h*.15,t,'180,235,255',i,62);
}
function degrading(c,e,g,t,r){const z=g.ship,a=fade(t);const smoke=asset(r,'billows');const layers=e.phase==='activate'?5:Math.max(1,6-(e.enemyTurn||1));
 for(let n=0;n<layers;n++){const radius=z.w*.52+5*n,cy=z.y-2*n,theta=(n*.08)+(t*.11);const weak=n===layers-1&&e.action==='decay';for(let i=0;i<11;i++){const th=i*Math.PI*2/11+theta;const drift=weak?smooth((t-.25)*1.6)*36:0;const x=z.x+Math.cos(th)*(radius+drift),y=cy+Math.sin(th)*(z.h*.43+3*n+drift*.4);plate(c,x,y,18+z.w*.10,12,th+Math.PI/2,weak?'#ffb98f':'#60bfcc',a*(weak?1-smooth((t-.55)*2):.6));if(weak)cell(c,smoke,4,2,i,x,y,14+20*t,9+13*t,th,a*(1-t)*.35);}}
 for(let i=0;i<28;i++)spark(c,z.x,z.y,t,'255,159,88',i,90);
}
function progress(c,e,g,t,r){const z=g.ship,a=fade(t),sign=g.owner==='A'?-1:1;const cloud=asset(r,'pressure-shear');const hits=Math.max(1,e.enemyTurn||1);const strength=e.reduction||100;
 for(let i=0;i<hits;i++){const x=z.x+(i-(hits-1)/2)*z.w*.27,y=z.y+sign*z.h*.44;cell(c,cloud,4,4,t*16,x,y,z.w*.95,z.h*.72,sign*.1,a*.9);glow(c,x,y,29,13,'104,168,255',a*.78);}
 if(e.action!=='progressive-deflect')return;
 // Show the shot striking the deflector, then leaving on a different bearing.
 const x=z.x,y=z.y+sign*z.h*.46,away=x>225?-1:1;
 const incoming=t<.34,travel=incoming?t/.34:(t-.34)/.66;
 const angle=incoming?-sign*Math.PI/2:Math.atan2(sign*(8+strength*.5),away*105);
 const px=incoming?x:x+away*(45+strength*.82)*travel;
 const py=incoming?y+sign*(1-travel)*79:y+sign*(8+strength*.5)*travel;
 c.save();c.globalAlpha*=a;plate(c,x,y,z.w*.58,9,away*sign*.32,'#e1edf0',.94);
 c.translate(px,py);c.rotate(angle);
 c.strokeStyle='#d2a66b';c.lineWidth=2;c.beginPath();c.moveTo(-19,0);c.lineTo(-6,0);c.stroke();
 const steel=c.createLinearGradient(0,-3,0,3);steel.addColorStop(0,'#344350');steel.addColorStop(.38,'#edf4fa');steel.addColorStop(1,'#596775');
 c.fillStyle=steel;c.beginPath();c.moveTo(8,0);c.lineTo(1,-3);c.lineTo(-7,-2);c.lineTo(-7,2);c.lineTo(1,3);c.closePath();c.fill();c.restore();
 if(t>=.32&&t<.58){const dt=(t-.32)/.26;
  c.save();c.globalAlpha*=1-dt;c.strokeStyle='#ffe2a5';c.lineWidth=1.2;
  for(let k=0;k<6;k++){const ang=angle+(k-2.5)*.25,len=4+15*dt;
   c.beginPath();c.moveTo(x+Math.cos(ang)*len*.4,y+Math.sin(ang)*len*.4);c.lineTo(x+Math.cos(ang)*len,y+Math.sin(ang)*len);c.stroke();}
  c.restore();}

}
function restriction(c,e,g,t,r){const slots=g.allSlots?.length?g.allSlots:g.slots,a=fade(t);for(const [i,z] of slots.entries()){const u=smooth((t-i*.045)*3.5),w=z.w*.93,h=z.h*.18;plate(c,z.x-z.w*.25*(1-u),z.y-z.h*.39,w,h,-.04,'#efad61',a);plate(c,z.x+z.w*.25*(1-u),z.y+z.h*.39,w,h,.04,'#efad61',a);glow(c,z.x,z.y,13,9,'248,152,61',a*u*.55);}}
function regen(c,e,g,t,r){
 const nodes=e.phase==='activate'?g.fleetUnits:e.healedUnits?g.fleetUnits.filter(z=>e.healedUnits.some(u=>u.kind===z.kind&&(u.kind==='part'||u.id===z.id))):[g.ship],a=fade(t);
 for(const z of nodes){const u=smooth(t),w=z.w*1.10,h=z.h*1.14,scan=z.y+h*.45-h*u;
  // Soft volumetric light, not an opaque rectangular sprite. Repair motes
  // gather on material seams, rise and disappear into the actual hull.
  glow(c,z.x,scan,w*.58,h*.23,'28,190,103',a*.72);
  glow(c,z.x,scan,w*.48,4,'88,255,153',a*.92);
  glow(c,z.x,z.y,w*.45,h*.46,'28,133,91',a*.35);
  for(let i=0;i<90;i++){
   const life=(t*1.2+rnd(i,1))%1,rad=(.14+.39*rnd(i,2))*(1-life*.45),angle=rnd(i,3)*Math.PI*2+life*.4;
   const x=z.x+Math.cos(angle)*w*rad,y=z.y+h*.45-life*h+Math.sin(angle)*h*.12;
   const v=a*Math.sin(life*Math.PI)**1.8;
   glow(c,x,y,1.2+rnd(i,4)*2.2,2+rnd(i,8)*2,'64,255,140',v*.82);
   if(i%5===0)glow(c,x,y,.75,1.1,'227,255,231',v*.95);
  }
  for(let i=0;i<9;i++){const q=smooth((t-i*.04)*1.55);glow(c,z.x+(rnd(i,4)-.5)*w*.62,z.y+(rnd(i,8)-.5)*h*.58,5,2.2,'173,255,198',a*Math.sin(q*Math.PI)*.9);}
 }
}
function crossguard(c,e,g,t,r){const z=g.ship,a=fade(t),source=g.fleetUnits.find(u=>u.kind==='escort'&&u.id!==e.targetId)||g.origin,sign=g.owner==='A'?-1:1;
 const tex=asset(r,'forged-titanium'),vapor=asset(r,'billows');
 for(let i=0;i<4;i++){const u=smooth((t-i*.08)*2.5),x=lerp(source.x,z.x+(i-1.5)*z.w*.25,u),y=lerp(source.y,z.y+sign*z.h*.3,u);cell(c,tex,2,2,i,x,y,z.w*.40,z.h*.40,-.25+i*.17,a);glow(c,x,y,13,7,'114,228,253',a*.65);}
 for(let i=0;i<32;i++){const u=(t+i*.033)%1,x=z.x+(rnd(i,1)-.5)*z.w*1.2,y=z.y+sign*(z.h*.33+u*12);cell(c,vapor,4,2,i,x,y,16,9,0,a*.16*Math.sin(u*Math.PI));}
}
function replication(c,e,g,t,r){const original=g.fleetUnits.find(u=>u.id===e.originalId)||g.fleetUnits.find(u=>u.kind==='escort');if(!original)return;const z={...original,x:450-original.x};const a=fade(t),im=r.getImage(original.art),u=smooth((t-.10)*1.9),scan=z.y+z.h*.5-u*z.h;
 glow(c,z.x,z.y,z.w*.78,z.h*.58,'79,191,243',a*.44);glow(c,z.x,scan,z.w*.60,5,'148,239,255',a*.98);
 if(im){c.save();c.beginPath();c.rect(z.x-z.w/2,z.y+z.h/2-z.h*u,z.w,z.h*u);c.clip();c.globalAlpha=Math.max(.12,u)*Math.min(1,t*8);c.drawImage(im,z.x-z.w/2,z.y-z.h/2,z.w,z.h);c.restore();}
 for(let i=0;i<70;i++){const p=(t*1.4+rnd(i,2))%1,x=z.x+(rnd(i,1)-.5)*z.w*(1.6-p*.6),y=z.y+(rnd(i,3)-.5)*z.h;glow(c,x,y,1.3+rnd(i,5)*2,2,'103,218,249',a*Math.sin(p*Math.PI));}
}
function terraininterdict(c,e,g,t,r){
 if(!g.terrain||!g.ship)return;
 // The shared terrain stays in place. Only positive transfers towards the affected fleet meet the shutter.
 const src=g.terrain,dst=g.ship,dx=dst.x-src.x,dy=dst.y-src.y,dist=Math.hypot(dx,dy);
 if(dist<1)return;
 const reach=Math.min(dist*.65,140),angle=Math.atan2(dy,dx),a=fade(t);
 c.save();c.translate(src.x,src.y);c.rotate(angle);c.globalAlpha*=a;
 const release=e.phase==='release';
 const opening=18*(release?smooth(t*3.5):1-smooth(t*3.5));
 for(const sign of [-1,1]){const cy=sign*(8+opening);plate(c,reach,cy,12,18,0,'#dba667',.98);}
 c.strokeStyle='#4b9688';c.lineWidth=1;c.beginPath();c.moveTo(src.w*.22,0);c.lineTo(reach-7,0);c.stroke();
 for(let i=0;i<3;i++){const f=clamp((t-i*.17)*2),x=lerp(src.w*.22,release?Math.min(dist,reach+45):reach-8,f);
  if(t<i*.17||t>i*.17+.62)continue;
  c.save();c.translate(x,0);c.rotate(-angle);c.globalAlpha*=f>=1?clamp(1-(t-i*.17-.5)*8):1;
  c.fillStyle='#154a40';c.fillRect(-5,-5,10,10);c.fillStyle='#a6ffbf';c.fillRect(-3,-1,6,2);c.fillRect(-1,-3,2,6);c.restore();}
 c.restore();
}

const paints={D03:crossguard,D18:replication,D19:terraininterdict,D04:adaptive,D05:degrading,D17:progress,D22:restriction,D23:regen};
export function drawCounterVfxGeneric(c,e,g,t,r){const fn=paints[e.family];if(fn&&g?.ship){c.save();try{fn(c,e,g,clamp(t),r);}finally{c.restore();}}}
