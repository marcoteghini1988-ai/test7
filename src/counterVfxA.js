// Presentation only. All effect decisions, targets, rarity and damage are supplied
// by the battle reducer. No gameplay mutations, RNG, asset fetches or timers here.
const path=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'')+'/counter-vfx/a/';
const names=['fuel-motion','fuel-jet','ice-vessel','water-crown','rock-dust','basalt','water-film','voltaic-film'];
export const COUNTER_VFX_A_ASSETS=Object.freeze(names.map(n=>path+n+'.webp'));
const cap=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
const ease=(a,b,t)=>{const u=cap((t-a)/(b-a));return u*u*(3-2*u);};
const frac=n=>n-Math.floor(n);
const rand=n=>frac(Math.sin(n*341.673+71.783)*43758.546);
const TAU=Math.PI*2;
const pulse=(t,center,spread)=>Math.exp(-((t-center)**2)/(spread*spread));
const I=(r,n)=>r.getImage(path+n+'.webp');
function sprite(c,img,x,y,w,h,opacity=1,angle=0,flip=false){
 if(!img||w<=0||h<=0||opacity<.004)return;
 c.save();c.globalAlpha*=cap(opacity);c.translate(x,y);if(angle)c.rotate(angle);if(flip)c.scale(-1,1);
 c.drawImage(img,-w/2,-h/2,w,h);c.restore();
}
function sheet(c,img,phase,x,y,w,h,opacity=1,flip=false){
 if(!img||w<=0||h<=0||opacity<.004)return;
 const frame=Math.floor(frac(phase)*24),sw=img.width/6,sh=img.height/4;
 c.save();c.globalAlpha*=cap(opacity);c.translate(x,y);if(flip)c.scale(-1,1);
 c.drawImage(img,(frame%6)*sw,Math.floor(frame/6)*sh,sw,sh,-w/2,-h/2,w,h);c.restore();
}
function glow(c,x,y,rx,ry,rgb,opacity=.5,op='screen'){
 if(opacity<.003||rx<.2||ry<.2)return;
 c.save();c.globalCompositeOperation=op;c.globalAlpha*=cap(opacity);c.translate(x,y);c.scale(rx,ry);
 const g=c.createRadialGradient(0,0,.015,0,0,1);g.addColorStop(0,'rgba('+rgb+',1)');g.addColorStop(.24,'rgba('+rgb+',.68)');g.addColorStop(.55,'rgba('+rgb+',.25)');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function particles(c,x,y,rad,t,count,kind,intensity=1){
 c.save();const spark=kind==='ember'||kind==='ion',water=kind==='drop';
 if(spark)c.globalCompositeOperation='lighter';
 for(let i=0;i<count;i++){
  const h=rand(i+9),z=rand(i+396),m=rand(i+78),age=frac(t*.92+z),dx=(h-.5)*rad,spread=(rand(i+54)-.5);
  const px=x+dx*(.38+age*.95)+4*Math.sin(age*5+i),py=y-age*(kind==='ice'?28:56)*(m+.42)+(water?age*age*42:0);
  const fade=Math.sin(Math.PI*age)*intensity,s=(kind==='drop'?1.5:1)*(m+.28);
  c.globalAlpha=cap(fade);c.fillStyle=kind==='ember'?(m>.7?'#fff7b2':'#ff9b37'):kind==='ion'?'#d3d9ff':kind==='drop'?'#75c6db':'#d8fbff';
  c.beginPath();c.ellipse(px,py,s*.62,s*(spark?1.8:1.15),spread*.9,0,TAU);c.fill();
  if(water){c.fillStyle='#edffff';c.fillRect(px-.35,py-.8,.6,.7);}
 }
 c.restore();
}
function fire(c,e,g,t,r){
 const activated=e.phase==='activate',s=activated?g.origin:g.ship,heat=activated?.77:cap((e.amount||20)/40,.25,1);
 const intensity=(.42+.58*heat)*ease(0,.15,t)*(1-ease(.78,1,t)),w=cap(s.w,62,165),h=cap(s.h,47,132);
 const flame=I(r,'fuel-motion'),time=(e.elapsedMs??t*1800)/1220;
 const base=s.y+h*.15;
 const hudBottom=g.side==='B'&&g.component?g.component.y+g.component.h/2+5:0;
 c.save();c.beginPath();c.rect(0,hudBottom,450,Math.max(1,800-hudBottom));c.clip();
 glow(c,s.x,base+6,w*.83,h*.27,'255,73,4',intensity*(activated?.87:.23));
 glow(c,s.x,base-h*.03,w*.53,h*.42,'252,114,10',intensity*(activated?.58:.16));
 // A counter ignites around the owner's hull; a reprisal visibly burns the
 // enemy engine itself. A pulse from the owner isn't a second weapon shot.
 const jet=I(r,'fuel-jet');
 if(activated){
  // Arming burns along the *two flanks*; the Mother that owns this Counter
  // is not on fire. Keep the vehicle silhouette visible between the flanks.
  for(const sign of [-1,1]){
   const tall=h*(sign<0?.46:.55)*(.93+.05*Math.sin(t*7+sign));
   sheet(c,jet,time+sign*.16,s.x+sign*w*.34,base+h*.04-tall*.47,w*.34,tall,intensity*.95,sign===1);
  }
 }else{
  // One primary vent, with smaller isolated hull seams. The exposed adjacent
  // flame at each end has its own different shape, tilt, heat and elevation.
  const heroX=s.x-w*.095,heroBase=base+h*.025;
  const tall=Math.min(h*(.82+.35*heat),Math.max(32,(heroBase-hudBottom)*.99)),ww=tall*.82;
  // Wind bends the tips independently while each flame stays rooted on the hull.
  for(let j=0;j<5;j++){
   const phase=time*7+j*1.7,rootX=s.x+(j-2)*w*.108,rootY=base-h*.045;
   const height=Math.min((rootY-hudBottom)*.94,h*(.36+.14*Math.sin(phase)+.18*heat));
   if(height<4)continue;
   const width=w*(.068+.009*Math.cos(phase)),bend=width*Math.sin(phase*.87);
   const tone=c.createLinearGradient(rootX,rootY,rootX,rootY-height);
   tone.addColorStop(0,'#ffe390');tone.addColorStop(.38,'#ffac28');tone.addColorStop(.78,'#ff6718');tone.addColorStop(1,'rgba(223,43,4,.34)');
   c.save();c.globalAlpha*=ease(0,.13,t)*(1-ease(.79,1,t))*.90;c.fillStyle=tone;
   c.beginPath();c.moveTo(rootX-width,rootY);
   c.bezierCurveTo(rootX-width*1.4,rootY-height*.32,rootX+bend+width*.35,rootY-height*.66,rootX+bend,rootY-height);
   c.bezierCurveTo(rootX+bend+width*1.3,rootY-height*.6,rootX+width*.42,rootY-height*.46,rootX+width,rootY-height*.25);
   c.quadraticCurveTo(rootX+width*1.2,rootY,rootX,rootY);c.closePath();c.fill();c.restore();
  }
  sheet(c,flame,time+.09,heroX,heroBase-tall*.47,ww,tall,Math.min(1,intensity*1.65));
  for(let i=0;i<2;i++){
   const sign=i===0?-1:1,lean=sign*(i===0?-.26:.19),
    ht=h*(i===0?.48:.66)*(.87+.21*heat),xx=s.x+sign*w*(i===0?.22:.18),yy=base+(i===0?.02:-.095)*h;
   c.save();c.translate(xx,yy);c.rotate(lean);
   sheet(c,jet,time+(i===0?.69:.38),0,-ht*.43,ht*(i===0?.84:.68),ht,Math.min(1,intensity*(i===0?1.28:1.5)),i===1);c.restore();
  }
 }
 particles(c,s.x,base,w*(activated?1.25:.8),time,Math.round(24+35*heat),'ember',intensity);
 if(!activated&&e.phase==='tick'){
  glow(c,s.x-w*.12,base-h*.12,w*.42,h*.32,'255,126,29',pulse(t,.24,.14)*.8);
 }
 c.restore();
}
export function drawFrozenCounterSlot(c,w,h,t,r){
 const texture=I(r,'ice-vessel');sprite(c,texture,w/2,h/2,w*1.00,h*1.00,.97);
 // Ice rim is translucent, the actual card remains readable inside it.
 const f=.28+.09*Math.sin(t*TAU);
 glow(c,w*.21,h*.76,w*.14,h*.06,'155,225,249',f);
 glow(c,w*.77,h*.13,w*.12,h*.07,'182,243,255',.5-f);
}
function ice(c,e,g,t,r){
 const slot=g.weapon,cast=e.phase==='activate',thaw=e.phase==='release',src=cast?g.origin:slot;
 const w=cast?cap(src.w*1.32,88,174):cap(src.w*1.28,56,103),h=cast?cap(src.h*.9,50,91):cap(src.h*1.23,63,110);
 const clear=thaw?1-ease(.12,.95,t):ease(.03,.46,t),x=src.x,y=src.y;
 const ice=I(r,'ice-vessel'),dust=I(r,'rock-dust');
 if(cast){
  // Brief arming breath *beside* the owner, not a freeze debuff on the owner.
  for(let i=0;i<4;i++){const f=ease(0,.75,t),side=i%2?1:-1,k=(i>>1);
   c.save();c.globalCompositeOperation='screen';
   sprite(c,dust,x+side*w*(.26+.2*f),y+h*(.12+k*.14)-f*8,w*(.45+.16*f),h*.37,(1-ease(.55,1,t))*f*.46,side*.12,side===1);c.restore();}
  glow(c,x,y+h*.16,w*.75,h*.22,'88,192,241',pulse(t,.42,.3)*.65);
  particles(c,x,y+h*.12,w*1.18,t,35,'ice',Math.sin(Math.PI*t)*.95);return;
 }
 glow(c,x,y+h*.24,w*.77,h*.32,'104,198,236',(.3+.48*pulse(t,.32,.15))*clear);
 // Crystallization grows upwards from the grounded slot; the intact sheath
 // matches the resident slot art pixel-for-pixel after the transient ends.
 c.save();c.beginPath();c.rect(x-w*.6,y+h*.52-h*clear,w*1.2,h*clear+2);c.clip();
 sprite(c,ice,x,y,w,h,thaw?clear:1);c.restore();
 c.save();c.globalCompositeOperation='screen';
 for(let i=0;i<3;i++){const k=i-1,life=pulse(t,thaw?.52:.32,.22);
  sprite(c,dust,x+k*w*.24+k*t*7,y+h*.41-t*11,w*.61,h*.32,life*.46,k*.07,k>0);}
 c.restore();
 particles(c,x,y+h*.18,w*.93,t*1.31,50,'ice',pulse(t,.39,.33));
}
function water(c,e,g,t,r){
 const s=g.ship,cast=e.phase==='activate',held=e.phase==='persistent',rise=e.phase==='release'||e.action==='restore';
 const w=cap(s.w,54,170),h=cap(s.h,42,128), x=s.x,y=s.y;
 const time=(e.elapsedMs??t*1600)/1850,film=I(r,'water-film'),crown=I(r,'water-crown'),art=s.art?r.getImage(s.art):null;
 const depth=held?1:cast?0:rise?1-ease(.13,.88,t):ease(.1,.88,t);
 const open=held?1:cast?ease(0,.8,t):rise?1-ease(.72,1,t):1;
 const level=y+h*.24,fw=(w*1.42+12)*(.53+.47*open),fh=(h*.69+15)*(.56+.44*open);
 glow(c,x,level+3,fw*.61,fh*.62,'0,7,13',open*.82,'source-over');
 sheet(c,film,time,x,level,fw,fh,open*.99);
 if(!cast && art){
  // Refract the *actual* selected support in narrow horizontal slices under
  // a moving meniscus; water depth progressively removes its silhouette.
  const sh=art.height,sw=art.width,ww=w*(1-depth*.15),hh=h*(1-depth*.2),
   cy=y+depth*h*.51,top=cy-hh/2;
  for(let i=0;i<32;i++){
   const sy=i/32,yy=top+sy*hh,sub=yy>=level;
   if(yy>level+fh*.28)continue;
   c.save();c.globalAlpha*=sub?(1-depth*.67)*.37:(1-.55*depth);
   if(sub)c.globalCompositeOperation='screen';
   const dx=sub?Math.sin(yy*.45+time*TAU)*1.6:0;
   c.drawImage(art,0,sy*sh,sw,sh/32,x-ww/2+dx,yy,ww,hh/32+.28);c.restore();
  }
  // Faint distorted reflection only, not a second opaque support.
  if(depth<.83&&open>.06){c.save();c.globalAlpha*=.14*open*(1-depth);c.translate(x,level+1);c.scale(1,-.38);
   c.drawImage(art,-w*.44,0,w*.88,h*.44);c.restore();}
 }
 const spl=held?.14:cast?.6*pulse(t,.46,.24):.16+.86*pulse(t,rise?.38:.47,.22);
 const wh=fh*(.49+.77*spl),ww=fw*(.88+.06*Math.sin(time*TAU));
 sheet(c,film,time+.013,x,level+fh*.08,fw*.94,fh*.67,.21*open);
 sprite(c,crown,x,level+fh*.16-wh*.43,ww,wh,spl*open*.94,-.025);
 if(!held)particles(c,x,level+fh*.04,fw*.75,t,27,'drop',spl*open);
}
const blend=(a,b,t)=>a+(b-a)*t;
function filament(x0,y0,x1,y1,seed,t,amplitude,levels=5){
 let arr=[[x0,y0],[x1,y1]];
 for(let n=0;n<levels;n++){
  const out=[];for(let i=0;i<arr.length-1;i++){
   const a=arr[i],b=arr[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
   const f=.42+.16*rand(seed+i*15+n*27),noise=rand(seed*2+i*11+n*59)-.5,
    q=(noise+.24*Math.sin(t*(4.8+n)+n+rand(i+seed)*TAU))*amplitude*Math.pow(.52,n);
   out.push(a,[blend(a[0],b[0],f)-dy/l*q,blend(a[1],b[1],f)+dx/l*q]);
  }out.push(arr[arr.length-1]);arr=out;
 }return arr;
}
function discharge(c,points,width,alpha){
 c.save();c.lineJoin='round';c.lineCap='round';c.globalCompositeOperation='lighter';
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 for(const [w,color,opacity] of [[11,'#4435cc',.1],[5,'#5279fc',.22],[2.25,'#87a2ff',.6],[.85,'#f1faff',1]]){
  c.lineWidth=w*width;c.strokeStyle=color;c.globalAlpha=cap(alpha*opacity);c.stroke();}
 c.restore();
}
function lightning(c,e,g,t,r){
 const cast=e.phase==='activate',s=g.origin,d=g.ship,clock=(e.elapsedMs??t*1800)/1350;
 const env=ease(0,.1,t)*(1-ease(.78,1,t));
 const field=I(r,'voltaic-film'),sw=cap(s.w,62,165),sh=cap(s.h,48,125);
 if(cast){
  const level=ease(0,.36,t),ww=sw*(.77+1.26*level),hh=sh*(.64+.66*level);
  sheet(c,field,clock,s.x,s.y+sh*.06,ww,hh,env);
  glow(c,s.x,s.y+sh*.17,ww*.59,hh*.24,'83,80,237',env*.54);
  for(let i=0;i<5;i++){
   const side=i%2?1:-1,p=i/5,ex=s.x+side*ww*(.37+.1*rand(i)),ey=s.y+hh*(.18-p*.12);
   const from=[s.x+side*sw*.23,s.y+sh*.1],v=filament(...from,ex,ey,i*50+11,t,14,4);
   discharge(c,v,.52,env*(.2+.65*pulse(t,.29+i*.11,.14)));
  }return;
 }
 const source=[s.x+sw*.09,s.y-sh*.06],hit=[d.x-cap(d.w,48,150)*.09,d.y-cap(d.h,40,130)*.07];
 const strength=(.22+.65*pulse(t,.31,.16)+.37*pulse(t,.68,.1))*env;
 sheet(c,field,clock,s.x,s.y+sh*.06,sw*1.52,sh*1.0,strength*.76);
 const pts=filament(...source,...hit,825,t,48,6),count=Math.max(2,Math.round((pts.length-1)*ease(.025,.23,t))+1);
 const lead=pts.slice(0,count);discharge(c,lead,1.08,strength);
 // Dielectric breakdown side branches choose stable positions on the main path.
 // As the leader reaches the hull, forks run on its surface, not into the HUD.
 for(let i=0;i<14;i++){
  const fromIdx=4+Math.floor(rand(i+600)*(pts.length-9));if(fromIdx>=count)continue;
  const [x,y]=pts[fromIdx],p=fromIdx/pts.length,sg=i%2?1:-1,len=(8+rand(i+822)*33)*(1-.32*p);
  const ang=.2+rand(i+93)*.78,ex=x+Math.cos(ang)*sg*len,ey=y+(hit[1]>source[1]?1:-1)*Math.sin(ang)*len;
  const sub=filament(x,y,ex,ey,137+i,t,14,4);discharge(c,sub,.39+.18*rand(i+52),strength*(.42+.5*rand(i+41)));
  if(i%3===0){const mid=sub[8];discharge(c,filament(...mid,ex+sg*9,ey-8,i+282,t,4,3),.25,strength*.5);}
 }
 const contact=ease(.17,.3,t)*strength;
 glow(c,hit[0],hit[1],cap(d.w*.48,27,65),cap(d.h*.35,21,45),'110,149,255',contact*.88);
 glow(c,hit[0],hit[1],12,9,'217,246,255',contact*.95);
 for(let i=0;i<6;i++){
  const a=i/6*TAU+.32,xx=d.x+Math.cos(a)*cap(d.w*.35,15,50),yy=d.y+Math.sin(a)*cap(d.h*.19,10,26);
  discharge(c,filament(...hit,xx,yy,i+181,t,11,4),.42,contact*.87);
 }
 particles(c,...hit,55,t*1.3,25,'ion',contact);
 if(g.component)glow(c,g.component.x,g.component.y,g.component.w*.7+6,10,'143,175,255',pulse(t,.67,.16)*.69);
}
function wallBase(g){return g.owner==='A'?424:218;}
function hpGauge(c,x,y,hp,max,opacity){
 if(!Number.isFinite(hp)||opacity<.03)return;c.save();c.globalAlpha*=cap(opacity);
 const w=68,h=8;c.fillStyle='#182027ed';c.fillRect(x-w/2-1,y-1,w+2,h+2);
 c.fillStyle='#918573';c.fillRect(x-w/2,y,w,.7);c.fillStyle='#28251f';c.fillRect(x-w/2+1,y+1,w-2,h-2);
 const frac=cap(hp/(max||500));c.fillStyle=frac<.3?'#ac6238':'#827556';c.fillRect(x-w/2+1,y+1,(w-2)*frac,h-2);
 c.textAlign='center';c.textBaseline='middle';c.font='bold 6.8px system-ui, sans-serif';c.fillStyle='#fff7e2';c.fillText(Math.ceil(hp)+' / '+max+' HP',x,y+h*.54);
 c.restore();
}
function rockChips(c,img,x,y,t,n,level){
 if(!img)return;
 for(let i=0;i<n;i++){
  const seed=i*9+43,begin=rand(seed+8)*.16,p=cap((t-begin)/(1-begin)),dir=rand(seed+4)*2-1;
  const cx=x+dir*(14+95*rand(seed))*p,cy=y-(17+rand(seed+2)*68)*p+105*p*p;
  const sz=(2.2+rand(seed+11)*5)*(1-.55*p);
  c.save();c.globalAlpha*=cap((1-ease(.7,.99,p))*level);c.translate(cx,cy);c.rotate(dir*p*(2+rand(i+3)*5));
  c.beginPath();c.moveTo(-sz/2,-sz*.22);c.lineTo(-sz*.15,-sz*.55);c.lineTo(sz*.48,-sz*.18);c.lineTo(sz*.35,sz*.35);c.lineTo(-sz*.35,sz*.42);c.closePath();c.clip();
  c.drawImage(img,img.width*(.18+.58*rand(i+51)),img.height*(.45+.13*rand(i+9)),img.width*.04,img.height*.10,-sz/2,-sz/2,sz,sz);c.restore();
 }
}
function wall(c,e,g,t,r){
 const stone=I(r,'basalt'),dust=I(r,'rock-dust'),base=wallBase(g),held=e.phase==='persistent',
  cast=e.phase==='activate',fall=e.phase==='destroy',hit=e.phase==='prevent'||fall;
 const hp=e.remainingHp??e.wallHp??(cast?500:undefined),max=e.maxHp??500,remaining=cap((hp??max)/max);
 const width=g.owner==='A'?414:369,height=width*.235, cx=225, foot=base+height*.27;
 const up=cast?ease(0,.69,t):1, shake=hit?Math.sin(t*56)*Math.exp(-t*12)*(fall?2.3:1.55):0;
 const contactX=cap(g.contactX??g.ship?.x??225,66,384),contactY=base-height*.18;
 glow(c,cx,foot-1,width*.55,height*.23,'5,7,9',fall?1-ease(.45,.99,t):up,'source-over');
 if(stone){
  if(!fall){
   c.save();c.beginPath();c.rect(cx-width*.53,foot-height*1.2,width*1.06,height*1.2);c.clip();
   // Full-height material rises through the plane in several local heaves;
   // never scale a flat photograph vertically.
   const N=cast?30:1;
   for(let i=0;i<N;i++){const f=(i+.5)/N;
    const rise=cast?ease(0,.65,t-frac(Math.sin(f*13)*.38+.5)*.11):1;
    const off=(1-rise)*height;
    c.drawImage(stone,i*stone.width/N,0,stone.width/N,stone.height,cx-width/2+i*width/N+shake,foot-height+off,width/N+.3,height);
   }
   c.restore();
   if(remaining<.85){
    // Fine fractures run through real shaded stone, growing at lower integrity.
    c.save();const count=remaining<.32?5:remaining<.6?3:1;
    for(let i=0;i<count;i++){
     const px=cx+(rand(i+27)-.5)*width*.61,py=base-height*(.3+rand(i+63)*.09);
     const pts=filament(px,py,px+(rand(i+30)-.5)*32,foot-7,i+73,0,12,4);c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));
     c.translate(.8,0);c.lineWidth=1.5;c.strokeStyle='rgba(201,169,123,.56)';c.stroke();c.translate(-.8,0);c.lineWidth=1.45;c.strokeStyle='rgba(15,13,16,.91)';c.stroke();
    }c.restore();
   }
  }else{
   // Irregular slanted masonry sections separate and drop with staggered gravity.
   const N=16;
   for(let i=0;i<N;i++){
    const dx=width/N,off=(rand(i+33)-.5)*8,lf=cx-width/2+i*dx,p=ease(.04+rand(i+854)*.14,.91,t);
    c.save();c.globalAlpha*=1-ease(.64,.99,t);c.translate((i-N/2)*p*1.65,p*p*(24+rand(i+22)*34));
    c.translate(lf+dx*.5,foot);c.rotate((rand(i+83)-.5)*.65*p);c.translate(-lf-dx*.5,-foot);
    c.beginPath();c.moveTo(lf,foot+2);c.lineTo(lf-4+off,foot-height*.48);c.lineTo(lf+off,foot-height-3);
    c.lineTo(lf+dx+off+2,foot-height-3);c.lineTo(lf+dx-4+off,foot-height*.48);c.lineTo(lf+dx+1,foot+2);c.clip();
    sprite(c,stone,cx,foot-height/2,width,height);c.restore();
   }
  }
 }
 if(cast||hit){
  const birth=cast?.28:.12,smoke=cast?pulse(t,.38,.32):pulse(t,.43,.33),n=fall?8:cast?7:3;
  for(let i=0;i<n;i++){const f=(i+.5)/n,xx=cast||fall?cx+(f-.5)*width:contactX+(f-.5)*56;
   const p=cap(t-birth*.3+rand(i+81)*.08);
   sprite(c,dust,xx+(f-.5)*41*p,(cast||fall?foot:contactY)-p*(8+10*rand(i+33)),(42+31*p)*(fall?1.32:1),(19+18*p)*(fall?1.2:1),smoke*(fall?.66:.48),.06*Math.sin(i),i%2===0);}
  if(hit){
   const heat=e.multiplier===4;glow(c,contactX,contactY,heat?32:17,heat?20:11,heat?'255,151,64':'204,195,169',pulse(t,.12,.1)*.84);
   rockChips(c,stone,contactX,contactY,t,fall?48:heat?29:19,1);
  }
 }
 if(!fall)hpGauge(c,cx,foot-height-4,hp,max,held?1:up);
}
export function drawCounterVfxA(ctx,e,g,t,resources){
 const effect={D06:fire,D07:ice,D08:water,D09:lightning,D10:wall}[e?.family];
 if(!effect||!g||!resources?.getImage)return;
 ctx.save();try{effect(ctx,e,g,cap(t),resources);}finally{ctx.restore();}
}
