 // R168 — cabin POV, fixed roof/pillars/floor and genuinely advancing world.
 // Boarding projects the stationary portal along a camera approach in its actual
 // hall. The route and landing move behind the cabin glass: no cabin sticker
 // flying towards or away from the player, and no departure/arrival scene flash.
 async function cable({host,from,to,route,tower,cabin,outbound,valid=()=>host.isConnected,onFinish,duration=10400}){
  if(reduced()){if(valid())onFinish?.();return true;}
  await ready([from,to,route,tower,cabin]);if(!valid())return false;
  const view=sheet(host),ctx=view.ctx;if(!ctx){view.remove();if(valid())onFinish?.();return false;}view.layer.style.visibility='hidden';
  const I=cabin.naturalWidth||cabin.width,J=cabin.naturalHeight||cabin.height;
  const towerW=tower.naturalWidth||tower.width,towerH=tower.naturalHeight||tower.height;
  const silhouette=[[.398,.355],[.425,.355],[.425,.351],[.571,.351],[.572,.355],[.61,.355],[.615,.376],[.596,.397],[.568,.405],[.548,.43],[.545,.64],[.55,.74],[.563,.81],[.587,.89],[.49,.94],[.397,.88],[.431,.80],[.449,.74],[.458,.64],[.46,.43],[.435,.405],[.404,.4],[.382,.382]];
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
   const p=clamp(progress),pos=smooth(p),dir=outbound?1:-1;
   // Distant panorama approaches in perspective; the cable mast is independent
   // and visibly passes along the side of the suspended vehicle.
   const scale=1.03+.60*pos,shift=.010*Math.sin(p*4*Math.PI)*Math.sin(Math.PI*p);
   ctx.save();ctx.translate(W/2,H/2);ctx.rotate(-roll);ctx.translate(-W/2+shift*W,-H/2);
   if(!outbound){ctx.translate(W,0);ctx.scale(-1,1);}
   cover(ctx,route,W,H,scale,.5,.40-.035*pos);
   if(!outbound){ctx.scale(-1,1);ctx.translate(-W,0);}
   const m=clamp(p/.65),d=1.22-m;
   if(p<.65){
    const sc=.25/d,tw=W*sc,th=tw*towerH/towerW;
    const lateral=dir*-1*2.35*W*smooth((m-.45)/.55);
    const dx=W*.5-tw*.5+lateral,dy=H*(.51-.69*m*m)-th*.355;
    ctx.save();ctx.beginPath();silhouette.forEach(([u,v],i)=>i?ctx.lineTo(dx+u*tw,dy+v*th):ctx.moveTo(dx+u*tw,dy+v*th));ctx.closePath();ctx.clip();ctx.drawImage(tower,dx,dy,tw,th);ctx.restore();
   }
   ctx.restore();
  }
  // The destination is viewed first as a far terminal arch, not as a screen cut.
  // Its approach is perspective growth behind the windshield, then its actual
  // hall fills the view continuously as the cabin docks.
  function terminal(W,H,t){
   const q=clamp(t),f=smooth(q),w=W*(.06+1.50*f*f),h=H*(.09+1.48*f*f),x=(W-w)*.5,y=H*(.42+.08*f)-h*.5;
   ctx.save();ctx.globalAlpha=smooth(q/.25);ctx.beginPath();const arch=Math.min(w*.34,h*.25);ctx.moveTo(x,y+h);ctx.lineTo(x,y+arch);ctx.quadraticCurveTo(x,y,x+w*.5,y);ctx.quadraticCurveTo(x+w,y,x+w,y+arch);ctx.lineTo(x+w,y+h);ctx.closePath();ctx.clip();
   ctx.drawImage(to,x,y,w,h);ctx.restore();
   // Last part is already entirely inside the actual hall; the transition matches
   // the exact static landing art at the end of the approach.
   if(q>.85){ctx.globalAlpha=smooth((q-.85)/.15);ctx.drawImage(to,0,0,W,H);ctx.globalAlpha=1;}
  }
  function boarding(W,H,t){
   const q=clamp(t),f=smooth(q),z=1+(1/P-1)*f;
   // Start on exactly the original station image. The portal is fixed in world
   // space and its projection grows because the camera advances towards it.
   const cy=V+Q/2,px=(W-W*z)*.5,py=-H*cy*(z-1)+(H*.5-H*cy)*f;
   ctx.drawImage(from,px,py,W*z,H*z);
   const settle=smooth((q-.76)/.24),x=(px+U*W*z)*(1-settle),y=(py+V*H*z)*(1-settle),w=P*W*z*(1-settle)+W*settle,h=Q*H*z*(1-settle)+H*settle;
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x,y);ctx.scale(w/W,h/H);landscape(W,H,0);ctx.restore();
   // The distant cabin sits in the portal, and its open doorway/pillars grow
   // together with that portal. The final projected doorway meets the view
   // boundaries exactly, without cross-fading a second cabin into existence.
   interior(x,y,w,h,smooth(q/.22)*(1-smooth((q-.68)/.32)));
  }
  let last=null,elapsed=0,phase='',passed=false;
  return new Promise(resolve=>{
   function complete(ok){window.__eclissiR82Local.stop(host,'cable');view.remove();if(ok&&valid())onFinish?.();resolve(ok);}
   function tick(now){
    if(!valid()){complete(false);return;}
    if(last!==null)elapsed+=Math.min(50,Math.max(0,now-last));last=now;
    const t=clamp(elapsed/duration),[W,H]=view.size();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#182a2e';ctx.fillRect(0,0,W,H);
    if(t<.23){boarding(W,H,t/.23);}
    else if(t<.76){const q=(t-.23)/.53,roll=.008*Math.sin(q*5*Math.PI)*Math.sin(q*Math.PI);landscape(W,H,q,roll);interior(0,0,W,H);}
    else if(t<.92){const q=(t-.76)/.16;landscape(W,H,1);terminal(W,H,q);interior(0,0,W,H,smooth((q-.65)/.35));}
    else{const q=smooth((t-.92)/.08);ctx.drawImage(to,0,0,W,H);const z=1+3.0*q;interior((W-W*z)/2,-H*(z-1)*.52,W*z,H*z,1);if(q>.75){ctx.globalAlpha=smooth((q-.75)/.25);ctx.drawImage(to,0,0,W,H);ctx.globalAlpha=1;}}
    const S=window.__eclissiR82Local, p=t<.23?'board':t<.76?'ride':t<.92?'dock':'exit';host.dataset.ridePhase=p;
    if(p!==phase){phase=p;if(p==='board')S.play(host,'stairs',duration*.23/1000,.32);else if(p==='ride')S.play(host,'cable',duration*.69/1000,.56);else if(p==='dock'){S.play(host,'brake',.85,.44)}else{S.stop(host,'cable');S.play(host,'stairs',duration*.08/1000,.28)}}
    if(!passed&&t>.49&&t<.76){passed=true;S.play(host,'chain',.30,.26)}
    view.layer.style.visibility='visible';host.dataset.rideProgress=String(Math.round(t*100));if(t<1)requestAnimationFrame(tick);else{delete host.dataset.rideProgress;delete host.dataset.ridePhase;complete(true);}
   }
   requestAnimationFrame(tick);
  });
 }
