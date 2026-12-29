 // R168 — cabin POV, fixed roof/pillars/floor and genuinely advancing world.
 // Boarding projects the stationary portal along a camera approach in its actual
 // hall. The route and landing move behind the cabin glass: no cabin sticker
 // flying towards or away from the player, and no departure/arrival scene flash.
 async function cable({host,from,to,route,tower,cabin,approach,outbound,valid=()=>host.isConnected,onFinish,duration=9600}){
  if(reduced()){if(valid())onFinish?.();return true;}
  await ready([from,to,route,tower,cabin,approach]);if(!valid())return false;
  const view=sheet(host),ctx=view.ctx;if(!ctx){view.remove();if(valid())onFinish?.();return false;}view.layer.style.visibility='hidden';
  const I=cabin.naturalWidth||cabin.width,J=cabin.naturalHeight||cabin.height;
  const U=.34,V=.35,P=.32,Q=.24;
  // Render the authored transparent cabin. Only the two lower front glass-door
  // leaves part on the rails; the roof, uprights and floor are rigid.
  function interior(x,y,w,h,opening=0){
   if(!opening){ctx.drawImage(cabin,x,y,w,h);return;}
   const src=(sx,sy,sw,sh,dx=sx,dy=sy)=>ctx.drawImage(cabin,sx*I,sy*J,sw*I,sh*J,x+dx*w,y+dy*h,sw*w,sh*h);
   const top=.66,bottom=.81,side=.085;
   src(0,0,1,top);src(0,bottom,1,1-bottom);src(0,top,side,bottom-top);src(1-side,top,side,bottom-top);
   ctx.save();ctx.beginPath();ctx.rect(x+side*w,y+top*h,(1-2*side)*w,(bottom-top)*h);ctx.clip();
   const slip=.43*opening;src(side,top,.5-side,bottom-top,side-slip,top);src(.5,top,.5-side,bottom-top,.5+slip,top);ctx.restore();
  }
  function landscape(W,H,progress,roll=0){
   const p=clamp(progress),dir=outbound?1:-1;
   // Two actual authored perspectives of the same valley. The first includes
   // its whole support mast, cliff and cables as one physical environment; no
   // cut-out tower can float. The camera overtakes it, then emerges beyond the
   // low natural cloud bank toward the terminal visible in the second view.
   const early=clamp(p/.55),late=clamp((p-.43)/.57),blend=smooth((p-.40)/.20);
   ctx.save();ctx.translate(W/2,H/2);ctx.rotate(-roll);ctx.translate(-W/2,-H/2);
   if(!outbound){ctx.translate(W,0);ctx.scale(-1,1);}
   if(blend<1)cover(ctx,tower,W,H,1.02+.95*smooth(early),.5+.22*smooth((early-.30)/.70),.42);
   if(blend>0){ctx.globalAlpha=blend;cover(ctx,route,W,H,1.02+.67*smooth(late),.5,.40-.026*late);ctx.globalAlpha=1;}
   if(!outbound){ctx.scale(-1,1);ctx.translate(-W,0);}
   // Mountain mist passes beneath and beside the cabin, concealing the
   // parallax seam between the two views without dimming the rigid interior.
   const veil=Math.sin(Math.PI*blend);if(veil>.01){const g=ctx.createLinearGradient(0,H*.10,W*.75,H*.94);g.addColorStop(0,'rgba(226,237,233,0)');g.addColorStop(.55,'rgba(226,237,233,'+(.83*veil)+')');g.addColorStop(1,'rgba(224,235,237,'+(.55*veil)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
   ctx.restore();
  }
  // The actual grounded terminal facade advances across the full windshield.
  // Only after we cross its own stone arch does the interior landing become
  // the camera view. No floating interior-shaped patch or rectangular inset.
  function terminal(W,H,t){
   const q=clamp(t),blend=smooth(q/.27),approachProgress=smooth((q-.10)/.78);
   landscape(W,H,1);
   if(blend>0){const z=1+(outbound?1.80:2.24)*approachProgress;ctx.globalAlpha=blend;cover(ctx,approach,W,H,z,.5,outbound?.47:.54);ctx.globalAlpha=1;}
   if(q<.34){const veil=Math.sin(Math.PI*blend);const g=ctx.createLinearGradient(0,H*.22,0,H);g.addColorStop(0,'rgba(226,237,233,0)');g.addColorStop(.55,'rgba(226,237,233,'+(.46*veil)+')');g.addColorStop(1,'rgba(224,235,237,'+(.72*veil)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
   if(q>.75){const a=smooth((q-.75)/.25);ctx.globalAlpha=a;ctx.drawImage(to,0,0,W,H);ctx.globalAlpha=1;}
  }
  function boarding(W,H,t){
   const q=clamp(t),f=smooth(q),z=1+(1/P-1)*f;
   // Start on exactly the original station image. The portal is fixed in world
   // space and its projection grows because the camera advances towards it.
   const cy=V+Q/2,px=(W-W*z)*.5-.16*W*Math.sin(Math.PI*q)*Math.sin(Math.PI*q),py=-H*cy*(z-1)+(H*.5-H*cy)*f+.31*H*smooth((q-.33)/.67);
   ctx.drawImage(from.r168Background||from,px,py,W*z,H*z);
   const settle=smooth((q-.76)/.24),x=(px+U*W*z)*(1-settle),y=(py+V*H*z)*(1-settle),w=P*W*z*(1-settle)+W*settle,h=Q*H*z*(1-settle)+H*settle;
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x,y);ctx.scale(w/W,h/H);landscape(W,H,0);ctx.restore();
   // The distant cabin sits in the portal, and its open doorway/pillars grow
   // together with that portal. The final projected doorway meets the view
   // boundaries exactly, without cross-fading a second cabin into existence.
   interior(x,y,w,h,smooth(q/.22)*(1-smooth((q-.68)/.32)));
   if(from.r168Foreground){ctx.drawImage(from.r168Foreground,px,py,W*z,H*z);}
  }
  let last=null,elapsed=0,phase='',passed=false;
  return new Promise(resolve=>{
   function complete(ok){delete host.dataset.rideProgress;delete host.dataset.ridePhase;window.__eclissiR82Local.stop(host,'cable');view.remove();if(ok&&valid())onFinish?.();resolve(ok);}
   function tick(now){try{
    if(!valid()){complete(false);return;}
    if(last!==null)elapsed+=Math.min(80,Math.max(0,now-last));last=now;
    const t=clamp(elapsed/duration),[W,H]=view.size();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#182a2e';ctx.fillRect(0,0,W,H);
    if(t<.23){boarding(W,H,t/.23);}
    else if(t<.70){const q=(t-.23)/.47,roll=.008*Math.sin(q*5*Math.PI)*Math.sin(q*Math.PI);landscape(W,H,q,roll);interior(0,0,W,H);}
    else if(t<.92){const q=(t-.70)/.22;terminal(W,H,q);interior(0,0,W,H,smooth((q-.65)/.35));}
    else{const q=smooth((t-.92)/.08);ctx.drawImage(to,0,0,W,H);const z=1+3.0*q;interior((W-W*z)/2,-H*(z-1)*.52,W*z,H*z,1);if(q>.75){ctx.globalAlpha=smooth((q-.75)/.25);ctx.drawImage(to,0,0,W,H);ctx.globalAlpha=1;}}
    const S=window.__eclissiR82Local, p=t<.23?'board':t<.70?'ride':t<.92?'dock':'exit';host.dataset.ridePhase=p;
    if(p!==phase){phase=p;if(p==='board')S.play(host,'stairs',duration*.23/1000,.32);else if(p==='ride')S.play(host,'cable',duration*.69/1000,.56);else if(p==='dock'){S.play(host,'brake',.85,.44)}else{S.stop(host,'cable');S.play(host,'stairs',duration*.08/1000,.28)}}
    if(!passed&&t>.45&&t<.70){passed=true;S.play(host,'chain',.30,.26)}
    view.layer.style.visibility='visible';host.dataset.rideProgress=String(Math.round(t*100));if(t<1)requestAnimationFrame(tick);else{delete host.dataset.rideProgress;delete host.dataset.ridePhase;complete(true);}
   }catch(e){console.warn('R168 camera frame',e);complete(false);}}
   requestAnimationFrame(tick);
  });
 }
