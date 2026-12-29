/* The Ghiaccio storm follows the actual campaign phase. Rendered only in
 * the outdoors or through an open arena field; no snowfall in other rooms.
 * Continuous velocity and three physical depth layers; no scrolling decal. */
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=(x,n)=>(x%n+n)%n;
function seeded(seed){return()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};}
export function mountBlizzard(host,getState,{z=4,label='ghiaccio',seed=16381}={}){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:true});
 canvas.dataset.r163Snow=label;canvas.setAttribute('aria-hidden','true');canvas.style.cssText=`position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none;z-index:${z};`;
 host.append(canvas);
 const rand=seeded(seed),particles=Array.from({length:660},(_,i)=>({x:rand(),y:rand(),layer:i%3,r:rand(),a:rand(),phase:rand()*TAU,speed:.65+rand()*.65}));
 const dust=document.createElement('canvas');dust.width=40;dust.height=40;const dc=dust.getContext('2d');const dg=dc.createRadialGradient(20,20,0,20,20,20);dg.addColorStop(0,'rgba(239,249,255,.95)');dg.addColorStop(.38,'rgba(230,245,255,.73)');dg.addColorStop(1,'rgba(222,239,250,0)');dc.fillStyle=dg;dc.fillRect(0,0,40,40);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let dead=false,paused=false,frame=0,last=0,clock=0,count=0,w=0,h=0,ratio=1,mode='',signature='',lastPaint=0;
 function resize(){const W=host.clientWidth,H=host.clientHeight,R=Math.min(1.7,devicePixelRatio||1);if(W!==w||H!==h||R!==ratio){w=W;h=H;ratio=R;canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));ctx.setTransform(ratio,0,0,ratio,0,0);}}
 function current(){if(dead||paused||document.hidden||!host.isConnected)return null;return getState();}
 function paint(now,s){resize();if(!w||!h)return;
  const phase=s.phase==='storm'?'storm':'calm',storm=phase==='storm',clip=s.clip||{x:0,y:0,w,h};if(clip.w<12||clip.h<12){canvas.style.display='none';return;}
  canvas.style.display='block';ctx.clearRect(0,0,w,h);ctx.save();ctx.beginPath();ctx.rect(clip.x,clip.y,clip.w,clip.h);ctx.clip();
  const dt=last?Math.min(.075,Math.max(0,(now-last)/1000)):0;last=now;clock+=dt;
  // Gusts build and subside over several seconds. Distant snow travels
  // slowly; near flakes accelerate and blur slightly in the same wind.
  const gust=storm?.72+.20*Math.sin(clock*.69)+.08*Math.sin(clock*1.77+.8):.10;
  const n=storm?Math.min(particles.length,Math.round(390*Math.sqrt(clip.w*clip.h/(393*852)))):Math.max(5,Math.min(18,Math.round(12*clip.w*clip.h/(393*852))));
  if(storm){
   // Dim only the exposed sky with an overcast blue-grey cloud ceiling;
   // the snow-bleached lower air still retains the actual building textures.
   const cloud=ctx.createLinearGradient(0,clip.y,0,clip.y+clip.h*.48);cloud.addColorStop(0,'rgba(37,54,72,.54)');cloud.addColorStop(.42,'rgba(64,84,101,.44)');cloud.addColorStop(.78,'rgba(114,136,153,.22)');cloud.addColorStop(1,'rgba(140,161,179,0)');ctx.fillStyle=cloud;ctx.fillRect(clip.x,clip.y,clip.w,clip.h*.48);
   const mist=ctx.createLinearGradient(0,clip.y,0,clip.y+clip.h);mist.addColorStop(0,'rgba(192,215,230,.12)');mist.addColorStop(.42,'rgba(196,216,231,.095)');mist.addColorStop(.78,'rgba(207,229,242,.11)');mist.addColorStop(1,'rgba(218,237,248,.17)');ctx.fillStyle=mist;ctx.fillRect(clip.x,clip.y,clip.w,clip.h);
   function haze(cx,cy,r,sy,ink,a){ctx.save();ctx.translate(cx,cy);ctx.scale(1,sy);const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${ink},${a})`);g.addColorStop(.55,`rgba(${ink},${a*.43})`);g.addColorStop(1,`rgba(${ink},0)`);ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();}
   for(let j=0;j<3;j++){const u=wrap(clock*(.022+j*.009)+j*.46,1.8)-.4;haze(clip.x+clip.w*u,clip.y+clip.h*(.06+j*.075),clip.w*.62,.38,'56,75,92',.095+.035*gust);}
   for(let j=0;j<3;j++){const u=wrap(clock*(.075+j*.019)+j*.34,1.6)-.30;haze(clip.x+clip.w*u,clip.y+clip.h*(.69+j*.13),clip.w*.53,.22,'224,241,248',.08+.035*gust);}

  }
  for(let i=0;i<n;i++){
   const p=particles[i],depth=p.layer/2,wind=storm?((54+depth*142)*gust*p.speed):((2+depth*9)*p.speed),down=storm?(35+depth*67)*p.speed:(14+depth*18)*p.speed;
   p.x=wrap(p.x+dt*(wind+(storm?12:2)*Math.sin(clock*1.6+p.phase))/clip.w,1);p.y=wrap(p.y+dt*down/clip.h,1);
   const x=clip.x+p.x*clip.w,y=clip.y+p.y*clip.h,r=(storm?.80+depth*2.35:.55+depth*.92)*(.55+p.r*.68),alpha=storm?(.38+depth*.48)*(.55+p.a*.45):(.35+depth*.2)*(.55+p.a*.45);
   ctx.globalAlpha=alpha;if(storm&&depth>.45){ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(down,wind));const len=r*(1.12+gust*1.6);ctx.drawImage(dust,-len,-r,len*2,r*2);ctx.restore();}else ctx.drawImage(dust,x-r,y-r,2*r,2*r);
  }
  ctx.globalAlpha=1;ctx.restore();canvas.dataset.r163SnowPhase=phase;canvas.dataset.r163SnowCount=String(n);canvas.dataset.r163SnowFrame=String(++count);canvas.dataset.r163WindSpeed=String(storm?Math.round(gust*196):11);mode=phase;
 }
 function tick(now){frame=0;const s=current();if(!s){hide();return;}if(!reduce.matches&&now-lastPaint>=31){paint(now,s);lastPaint=now;}if(!reduce.matches)frame=requestAnimationFrame(tick);}
 function hide(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;mode='';signature='';canvas.style.display='none';ctx.clearRect(0,0,w,h);canvas.dataset.r163SnowPhase='off';canvas.dataset.r163SnowCount='0';canvas.dataset.r163WindSpeed='0';}
 function refresh(){const s=current();if(!s){hide();return;}const k=s.phase+':'+JSON.stringify(s.clip||null);if(reduce.matches){if(frame)cancelAnimationFrame(frame);frame=0;if(k!==signature){signature=k;last=0;paint(performance.now(),s);}return;}if(!frame){last=0;paint(performance.now(),s);frame=requestAnimationFrame(tick);}}
 const timer=setInterval(refresh,140),ro=new ResizeObserver(()=>{signature='';refresh();});ro.observe(host);document.addEventListener('visibilitychange',refresh);reduce.addEventListener('change',refresh);refresh();
 return {canvas,refresh,setPaused(v){paused=!!v;refresh();},destroy(){dead=true;clearInterval(timer);ro.disconnect();document.removeEventListener('visibilitychange',refresh);reduce.removeEventListener('change',refresh);hide();canvas.remove();}};
}
