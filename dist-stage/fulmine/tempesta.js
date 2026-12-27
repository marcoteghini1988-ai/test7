/*
 * Foreground weather for Città Fulmine. Transparent, with no markings in the
 * river: rain sits in air and the electrical channels are rooted in the skyline.
 * Coordinates are from the registered 550 × 979 plate.
 */
(() => {
  'use strict';
  const W = 550, H = 979;
  const rods = [[237,88],[355,102],[465,64]];
  const distant = [[239,334],[439,343],[525,329]];
  const starts = [[294,6],[312,0],[505,-8]];
  const states = new WeakMap();
  const appNode=document.querySelector('#app');
  function syncPhase(){if(!appNode)return;const snap=window.VolteraEconomia?.snapshot?.();const done=snap?.arenaTrialPhase?snap.boss===true:(appNode.dataset.boss==='true'||appNode.dataset.dialoghi==='dopo');const phase=done?'stabile':'instabile';if(appNode.dataset.r86Weather!==phase)appNode.dataset.r86Weather=phase;}
  if(appNode){new MutationObserver(syncPhase).observe(appNode,{attributes:true,attributeFilter:['data-boss','data-dialoghi']});appNode.addEventListener('fulmine:arena-progress',()=>queueMicrotask(syncPhase));syncPhase();}
  function dry(app){return app?.dataset.r86Weather==='stabile';}
  const bounded = (x, a, b) => Math.max(a, Math.min(b, x));
  const mix = (a,b,t) => a+(b-a)*t;
  const mod = (x,n) => ((x%n)+n)%n;
  // Stable physical channels: the plasma lights a single, textured path, it does not
  // redraw a new zigzag every frame. Reproducible across phone and desktop.
  function random(seed) {
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function channel(a, b, depth, roughness, rng, points = []) {
    if (!depth) { points.push(a); return points; }
    const dx=b[0]-a[0], dy=b[1]-a[1];
    const spread = (rng()-.5)*roughness;
    const dist = Math.max(1, Math.hypot(dx,dy));
    const u = .39+rng()*.22;
    const middle = [mix(a[0],b[0],u)+dy/dist*spread, mix(a[1],b[1],u)-dx/dist*spread];
    channel(a,middle,depth-1,roughness*.58,rng,points);
    channel(middle,b,depth-1,roughness*.58,rng,points);
    return points;
  }
  function arc(a,b,depth,rough,rng) {
    const points=channel(a,b,depth,rough,rng);
    points.push(b); return points;
  }
  function buildStrike(index, seed, tower, count) {
    const rng=random(seed), rod=(tower?distant:rods)[index];
    const base=tower?[rod[0]-(index===0?-1:1)*(70+rng()*106),95+rng()*97]
                    :count%2?[rod[0]-(index===0?-1:1)*(103+rng()*60),9+rng()*31]:starts[index];
    const origin=[base[0]+(rng()-.5)*70,base[1]+(rng()-.5)*15];
    const trunk=arc(origin,rod,6,(tower?71:36)+24*rng(),rng);
    const forks=[];
    for (let i=0;i<5;i++){
      const n=Math.floor(8+i*8+rng()*6), a=trunk[n];
      const side=i%2===0?-1:1;
      const end=[bounded(a[0]+side*(38+rng()*49),2,W-2), bounded(a[1]+(i%3?-1:1)*(18+rng()*38),0,rod[1]-11)];
      const points=arc(a,end,5,20+rng()*16,rng);
      forks.push([points,.55+rng()*.62]);
      if(i!==4){
        const off=points[Math.floor(10+rng()*11)];
        const small=[bounded(off[0]+side*(13+rng()*25),0,W),off[1]-9-rng()*17];
        forks.push([arc(off,small,3,13,rng),.29+rng()*.31]);
      }
    }
    return { rod, origin, trunk, forks };
  }
  function trace(ctx, pts, limit=1) {
    const last=Math.max(2,Math.ceil(pts.length*limit));
    ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<last;i++)ctx.lineTo(pts[i][0],pts[i][1]);
    ctx.stroke();
  }
  function haze(ctx,x,y,r,a) {
    const light=ctx.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,'rgba(118,179,255,'+a+')');
    light.addColorStop(.42,'rgba(98,153,219,'+(a*.48)+')');
    light.addColorStop(1,'rgba(94,149,218,0)');
    ctx.fillStyle=light;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  const weatherRand=random(0xe5ff76c1);
  // Tiny softened rain beads and sheets of rain mist. No straight decorative lines.
  const drops=Array.from({length:580},()=>[
    weatherRand()*(W+256),weatherRand()*H,weatherRand(),weatherRand(),weatherRand()
  ]);
  const vicinoRand=random(0xd94e0071);
  const closeDrops=Array.from({length:177},()=>[
    vicinoRand()*(W+315),vicinoRand()*H,vicinoRand(),vicinoRand(),vicinoRand()
  ]);
  let raindrop;
  function sprite() {
    if (raindrop) return raindrop;
    const bitmap=document.createElement('canvas');bitmap.width=16;bitmap.height=36;
    const c=bitmap.getContext('2d');
    c.save();c.translate(8,18);c.scale(4.5,15);
    const light=c.createRadialGradient(0,.15,0,0,0,1.12);
    light.addColorStop(0,'rgba(231,244,255,1)');light.addColorStop(.31,'rgba(208,231,247,.68)');
    light.addColorStop(1,'rgba(194,219,238,0)');
    c.fillStyle=light;c.fillRect(-1.6,-1.2,3.2,2.4);c.restore();
    return (raindrop=bitmap);
  }
  function rain(ctx,t,flash,tower=false) {
    const blow=13*t+12*Math.sin(t*.51)+6*Math.sin(t*.97);
    // Air perspective: distant rainfall softly lowers contrast, but is not a grey film.
    const center=292+82*Math.sin(t*.096);
    ctx.save();ctx.translate(center,144);ctx.rotate(.20);
    ctx.scale(1,.76);
    const veil=ctx.createRadialGradient(0,0,0,0,0,177);
    veil.addColorStop(0,'rgba(151,187,209,.086)');
    veil.addColorStop(.6,'rgba(140,179,203,.048)');veil.addColorStop(1,'rgba(151,187,209,0)');
    ctx.fillStyle=veil;ctx.globalAlpha=.62+.24*Math.sin(t*.23)+flash*.24;
    ctx.fillRect(-177,-177,354,354);ctx.restore();
    const tex=sprite();
    ctx.save();
    // Draw in wind-aligned axes to avoid rotating each particle per frame.
    ctx.transform(1,0,-.235 - .035*Math.sin(t*.66),1,0,0);
    for(const [x0,y0,depth,phase,light] of drops){
      const speed=190+depth*415;
      const y=mod(y0+t*speed,H+30)-15;
      const x=mod(x0+blow+phase*57,W+256);
      const pulse=.70+.30*Math.sin(phase*6+t*3.1+y*.032);
      const r=.90+depth*2.60, l=6.5+depth*depth*20.8;
      ctx.globalAlpha=Math.min(1,(.33+light*.43)*(depth*.44+.66)*pulse*(tower?.69:y<300?1.18:1)*(1+flash*.45));
      ctx.drawImage(tex,x-r*.5,y-l*.5,r,l);
    }
    ctx.restore();
  }
  // The closest drops cross the roofs too, not the HUD. A slow gust changes
  // their tilt and carries one sheet through the scene without a pulsing overlay.
  function foreground(ctx,t,width,height,app) {
    if(!width||!height||!Number.isFinite(t))return;
    const gust=Math.sin(t*.66), drift=41*t+18*Math.sin(t*.79), tex=sprite();
    ctx.save();ctx.setTransform(width/W,0,0,height/H,0,0);
    ctx.clearRect(0,0,W,H);
    const state=(app&&states.get(app))||lastWeather;
    if(state&&!reduced?.matches)illuminateRoofs(ctx,t,state,app||state.app);
    if(dry(app)){ctx.restore();return;}
    roofDrops(ctx,t,app,state);
    ctx.transform(1,0,-.26-.043*gust,1,0,0);
    for(const [x0,y0,depth,phase,light] of closeDrops){
      const y=mod(y0+t*(540+depth*330),H+72)-36;
      const x=mod(x0+drift,W+315);
      const sheet=.76+.24*Math.cos((x-y*.14)/108+t*.58+phase*.75);
      const r=2.82+1.39*depth, length=26+depth*22;
      ctx.globalAlpha=Math.min(1,(.54+light*.37)*sheet*(.88+.12*Math.sin(y*.026+phase*6.28))*(1+.35*lightWave(t-(state?.flash??-10),.04)));
      ctx.drawImage(tex,x-r*.5,y-length*.5,r,length);
    }
    ctx.restore();
  }
  function electric(ctx,strike,t) {
    const peak=.136+.057*Math.abs(Math.sin(strike.origin[0]));
    const pulse=t<.046?t/.046:t<peak?1:Math.exp(-(t-peak)*3.75);
    if(pulse<.022)return;
    const limit=bounded(t/.039,.09,1);
    ctx.save();ctx.globalCompositeOperation='screen';
    const {origin,rod,trunk,forks}=strike;
    haze(ctx,mix(origin[0],rod[0],.25),Math.max(14,origin[1]+7),170,pulse*.53);
    // Cold sheet of light spreads along the cloud shelf before fading.
    ctx.save();ctx.translate(origin[0],origin[1]+19);ctx.scale(1,.38);
    haze(ctx,-36*t,0,211+t*75,pulse*.42);ctx.restore();
    haze(ctx,mix(origin[0],rod[0],.67),mix(origin[1],rod[1],.62),80,pulse*.34);
    if(limit>.91)haze(ctx,rod[0],rod[1],29,pulse*.49);
    ctx.lineJoin='round';ctx.lineCap='round';
    ctx.strokeStyle='rgba(72,148,255,'+(pulse*.17)+')';ctx.lineWidth=13;trace(ctx,trunk,limit);
    ctx.strokeStyle='rgba(104,177,255,'+(pulse*.39)+')';ctx.lineWidth=7.1;trace(ctx,trunk,limit);
    if(limit>.65){
      for(const [branch,width] of forks){
        ctx.strokeStyle='rgba(123,186,255,'+(pulse*.41)+')';ctx.lineWidth=width*3.8;trace(ctx,branch);
        ctx.strokeStyle='rgba(207,231,255,'+(pulse*.86)+')';ctx.lineWidth=width*1.5;trace(ctx,branch);
      }
    }
    ctx.strokeStyle='rgba(162,211,255,'+(pulse*.98)+')';ctx.lineWidth=3.8;trace(ctx,trunk,limit);
    ctx.strokeStyle='rgba(246,252,255,'+bounded((pulse-.12)*1.23,0,1)+')';ctx.lineWidth=2.05;
    trace(ctx,trunk,limit);
    ctx.restore();
  }
  // Flash reflection maps contain the original lithograph/sprite pixels,
  // not freehand strokes or a full-screen flash. Colors relight the texture
  // only on patches with an already present specular wet surface.
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const baseMaps=new WeakMap(), roofs=new WeakMap();
  let lastWeather;
  const wetStone=[
    [349,228,19,4,.37,.45],[271,225,22,10,-.27,.64],[286,259,22,14,.24,.68],
    [283,287,18,14,-.38,.75],[246,325,20,13,.13,.92],
    [288,375,18,14,.40,.82],[263,421,21,14,-.53,.81],
    [250,458,22,15,.20,.89],[243,504,24,15,-.15,.85],
    [164,589,50,21,-.05,.63],[380,612,32,14,.09,.55],
    [251,678,27,17,0,.62],[242,754,18,25,.07,.63],
    [232,816,20,30,.19,.87],[219,873,17,28,.14,.95],
    [214,944,22,24,.05,.89],
  ];
  const roofBands={
    centrale:[.13,.53,.85],torre:[.24,.43,.70],hangar:[.29,.50,.96],shop:[.22,.39,1],
    serrature:[.24,.42,.84],recupero:[.28,.45,.77],arena:[.51,.64,.68],
  };
  function smooth(a,b,z){
    const x=bounded((z-a)/(b-a),0,1);return x*x*(3-2*x);
  }
  function bitmap(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function paintMap(c, sample, weight, tint){
    const ctx=c.getContext('2d',{willReadFrequently:true});sample(ctx);
    const img=ctx.getImageData(0,0,c.width,c.height),p=img.data;
    const w=c.width,h=c.height;
    for(let i=0;i<p.length;i+=4){
      if(p[i+3]===0)continue;
      const x=(i/4%w+.5)/w,y=(Math.floor(i/4/w)+.5)/h;
      const r=p[i],g=p[i+1],b=p[i+2], light=.2126*r+.7152*g+.0722*b;
      const a=weight(x,y,r,g,b,light);
      p[i]=r+(255-r)*tint[0];p[i+1]=g+(255-g)*tint[1];p[i+2]=b+(255-b)*tint[2];
      p[i+3]*=a;
    }
    ctx.putImageData(img,0,0);return c;
  }
  function groundMaps(base){
    if(!base?.complete||!base.naturalWidth)return null;
    const url=base.currentSrc||base.src, old=baseMaps.get(base);
    if(old?.url===url)return old.maps;
    const sx=base.naturalWidth/W, sy=base.naturalHeight/H;
    const maps=wetStone.map(([x,y,a,b,angle,amt])=>{
      const rx=Math.ceil(Math.max(a,b)+1),rw=rx*2;
      const c=bitmap(rw,rw), cs=Math.cos(angle),sn=Math.sin(angle);
      paintMap(c,g=>g.drawImage(base,(x-rx)*sx,(y-rx)*sy,rw*sx,rw*sy,0,0,rw,rw),
        (u,v,r,g,bv,l)=>{
          const dx=(u-.5)*rw,dy=(v-.5)*rw;
          const i=(dx*cs+dy*sn)/a,j=(dy*cs-dx*sn)/b;
          const d=Math.hypot(i,j), damp=1-smooth(.20,1,d);
          // Keep the density strongly irregular and favor already shiny stone.
          const wet=smooth(62,142,l)*(.57+.43*smooth(-34,4,bv-r));
          const grain=.80+.20*Math.sin(dx*.43+dy*.31)*Math.sin(dx*.73-dy*.61);
          return damp*wet*grain;
        },[.31,.60,.92]);
      return {c,x,y,rx,amt};
    });
    baseMaps.set(base,{url,maps});return maps;
  }
  function lightWave(since,delay){
    const q=since-delay;
    return q<=0||q>.66?0:smooth(0,.067,q)*(1-smooth(.092,.66,q));
  }
  function reflectGround(ctx,since,state,app){
    const maps=state.ground;
    if(!maps||!state.strike||since>.78)return;
    const [rodX]=state.strike.rod;
    ctx.save();
    for(const {c,x,y,rx,amt} of maps){
      // A 60ms perceived sweep across specular patches, never a drawn bolt.
      const distance=Math.abs(x-rodX)/W;
      const power=lightWave(since,.038+.035*y/H+.033*distance);
      if(power<.015)continue;
      ctx.globalAlpha=power*amt*(1-distance*.49)*.87;
      ctx.drawImage(c,x-rx,y-rx);
    }
    ctx.restore();
  }
  function litRoof(element){
    const url=element.currentSrc||element.src, old=roofs.get(element);
    if(old?.url===url)return old.c;
    const [fadeFrom,fadeTo,power]=roofBands[element.dataset.edificio]||roofBands.hangar;
    const w=Math.min(250,element.naturalWidth),h=Math.max(1,Math.round(w*element.naturalHeight/element.naturalWidth));
    const c=paintMap(bitmap(w,h),g=>g.drawImage(element,0,0,w,h),
      (x,y,r,g,b,l)=>{
        const shadow=1-smooth(fadeFrom,fadeTo,y);
        const sheen=.29+.71*smooth(23,136,l);
        return shadow*sheen*power;
      },[.28,.56,.88]);
    roofs.set(element,{url,c});return c;
  }
  function illuminateRoofs(ctx,t,state,app){
    const since=t-state.flash;
    if(!app?.querySelector||!state.strike||since<.029||since>.79)return;
    const bounds=ctx.canvas.getBoundingClientRect();
    if(!(bounds.width&&bounds.height))return;
    const [rodX]=state.strike.rod, sx=W/bounds.width,sy=H/bounds.height;
    const list=[...app.querySelectorAll('#strutture img.edificio')];
    // Match the native selected-building stack order, whose sprite changes
    // size/position in CSS and must keep the reflection attached.
    list.sort((a,b)=>(a.dataset.inRilievo==='true')-(b.dataset.inRilievo==='true'));
    ctx.save();
    for(const img of list){
      if(!img.complete||!img.naturalWidth)continue;
      const r=img.getBoundingClientRect();
      if(!(r.width&&r.height))continue;
      const x=(r.left-bounds.left)*sx,y=(r.top-bounds.top)*sy,
        w=r.width*sx,h=r.height*sy;
      const dist=Math.abs(x+w*.5-rodX)/W;
      const strength=lightWave(since,.036+.052*dist+.03*y/H);
      if(strength<.015)continue;
      ctx.globalAlpha=strength*.74*(1-.38*dist);
      try{ctx.drawImage(litRoof(img),x,y,w,h);}catch(e){if(e.name!=='SecurityError')throw e;}
    }
    ctx.restore();
  }
  function sparks(ctx,since,{rod}){
    if(since<.052||since>.29)return;
    const q=(since-.052)/.238, [x,y]=rod;
    const rng=random((x*163+y*977)|0);
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let n=0;n<5;n++){
      const dx=(rng()-.5)*13,dy=-3.3-rng()*6.4;
      const pX=x+dx*q,pY=y+dy*q+10*q*q;
      const a=(1-q)*(1-q)*(.34+rng()*.51);
      ctx.fillStyle='rgba(185,221,255,'+a.toFixed(3)+')';
      ctx.beginPath();ctx.ellipse(pX,pY,.61+.30*rng(),.55,0,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  // A falling droplet has a particular impact, not an independent splash decal.
  // These impacts use the surveyed pavers and the visible alpha edge of the
  // *current* roof, so they also move when that building lifts or is restored.
  const ledges=new WeakMap();
  const rainSeed=random(0xd23e43a1);
  const fall=Array.from({length:92},()=>[rainSeed(),rainSeed(),rainSeed(),rainSeed()]);
  function contact(ctx,t,n,x,y,k,stone,light){
    const [u,v,w,z]=fall[n%fall.length], cycle=.79+z*.91;
    const age=mod(t+u*cycle,cycle)-.39;
    if(age<-.179||age>.245)return;
    const intensity=(.61+.28*v)*(.74+light*.24);
    if(age<0){
      const length=(15+w*16)*k;
      ctx.save();ctx.translate(x,y);ctx.transform(1,0,-.26-.043*Math.sin(t*.66),1,0,0);
      ctx.globalAlpha=intensity*smooth(-.179,-.089,age);
      ctx.drawImage(sprite(),-1.6*k,age*687-length*.78,3.2*k,length);ctx.restore();
      return;
    }
    const a=age/.245,spread=k*(3.3+2.7*w),depth=k*(2.5+3*v);
    ctx.globalAlpha=intensity*(1-a);
    if(stone){
      // Narrow wet cobble ripple in foreshortening, not on the water plate.
      ctx.strokeStyle='#c0d8e9';ctx.lineWidth=.82*k;
      ctx.beginPath();ctx.ellipse(x,y,spread*(.25+a),k*(.3+a*1.10),0,.22,5.63);ctx.stroke();
    }
    ctx.fillStyle='#eef9ff';
    for(let i=-1;i<=1;i++){
      const rise=Math.max(0,1.05-a*(i===0?1.66:1.28))*a*5;
      const xx=x+spread*a*(i-.24),yy=y-depth*rise*(i===0?1:.67);
      ctx.beginPath();ctx.ellipse(xx,yy,k*(.61+.4*z),k*(.75+.48*w),i*.62,0,Math.PI*2);ctx.fill();
    }
  }
  function streetDrops(ctx,t,light){
    ctx.save();
    for(let i=1;i<wetStone.length;i++){
      const [x,y,a,b]=wetStone[i];
      for(let j=0;j<3;j++){
        const n=i*3+j,[u,v,,z]=fall[n];
        const f=Math.floor((t+u*(.79+z*.91))/(.79+z*.91));
        contact(ctx,t,n,x+.76*a*Math.sin(f*3.4+u*67),y+.86*b*Math.sin(f*4.9+v*88),.66+y*.00069,true,light);
      }
    }
    ctx.restore();
  }
  function contours(img){
    const key=img.currentSrc||img.src, old=ledges.get(img);
    if(old?.key===key)return old.points;
    const w=140,h=Math.round(w*img.naturalHeight/img.naturalWidth);
    const c=bitmap(w,h).getContext('2d',{willReadFrequently:true});
    c.drawImage(img,0,0,w,h);
    const points=[];
    try{
      const data=c.getImageData(0,0,w,h).data;
      for(let x=14;x<w-14;x+=2){
        for(let y=0;y<h*.66;y++){
          const a=(x+w*y)*4+3;
          if(data[a]>190&&data[a+4*w]>180&&data[a+8*w]>180){
            points.push([x/w,y/h]);break;
          }
        }
      }
    }catch(err){if(err.name!=='SecurityError')throw err;}
    ledges.set(img,{key,points});return points;
  }
  function roofDrops(ctx,t,app,state){
    if(!app?.querySelector||!state||reduced?.matches)return;
    const b=ctx.canvas.getBoundingClientRect();if(!(b.width&&b.height))return;
    const sx=W/b.width,sy=H/b.height,light=lightWave(t-state.flash,.04);
    ctx.save();
    let n=48;
    for(const img of app.querySelectorAll('#strutture img.edificio')){
      if(!img.complete||!img.naturalWidth)continue;
      const profile=contours(img);if(profile.length<5)continue;
      const r=img.getBoundingClientRect();
      if(!(r.width&&r.height))continue;
      for(let j=0;j<6;j++,n++){
        const [u,v,,z]=fall[n%fall.length];
        const f=Math.floor((t+u*(.79+z*.91))/(.79+z*.91));
        const [x,y]=profile[Math.floor((j+mod(v+f*.39,1))*profile.length/6)];
        contact(ctx,t,n,(r.left-b.left+x*r.width)*sx,(r.top-b.top+y*r.height)*sy,.82+v*.32,false,light);
      }
    }
    ctx.restore();
  }
  function flanks(ctx,t,width,height,ratio,app){
    const span=W*(width/height)/ratio,side=(span-W)/2;
    ctx.save();ctx.setTransform(width/span,0,0,height/H,0,0);ctx.clearRect(0,0,span,H);
    const state=states.get(app);if(!state){ctx.restore();return;}const since=t-state.flash;
    const slope=.255+.038*Math.sin(t*.66);
    // Only the two margins receive rain. The map has its own near and far layers.
    ctx.beginPath();ctx.rect(0,0,side+20,H);ctx.rect(side+W-20,0,side+20,H);ctx.clip();
    if(since<1.17&&state.strike){
      haze(ctx,side+state.strike.rod[0],48,525,.43*Math.exp(-since*3.25));
    }
    if(dry(app)){ctx.restore();return;}
    ctx.transform(1,0,-slope,1,0,0);
    for(let i=0,total=Math.min(1940,Math.ceil(span*.91));i<total;i++){
      const [x0,y0,d,u,l]=drops[i%drops.length];
      const y=mod(y0+t*(198+630*d)+i*13,H+30)-15;
      const x=mod(x0*1.7+u*span+t*20+i*168,span+310);
      const screen=x-y*slope;if(screen>side+21&&screen<side+W-21)continue;
      ctx.globalAlpha=.22+l*.41;
      ctx.drawImage(sprite(),x,y,1.2+d*2.7,7+d*29);
    }
    ctx.restore();
  }
  function draw(ctx,t,width,height,app,tower=false) {
    if (!width || !height || !Number.isFinite(t)) return;
    const owner=app||ctx;
    let state=states.get(owner);
    if(!state||t<state.t-1) {
      state={t,next:t+1.8,flash:-10,strike:null,count:0,tower};
      states.set(owner,state);
    }
    state.t=t;state.app=app;lastWeather=state;
    if(state.tower!==tower){
      state.tower=tower;
      if(state.strike)state.strike=buildStrike(state.index,state.seed,tower,state.count-1);
    }
    if(!state.ground&&!reduced?.matches && app?.querySelector){
      try{state.ground=groundMaps(app.querySelector('#base'));}catch(e){if(e.name!=='SecurityError')throw e;}
    }
    const stable=dry(app);if(state.stable!==stable){state.stable=stable;state.next=t+(stable?2.4:1.8);if(stable){state.flash=-10;state.strike=null;}}
    if(t>=state.next){
      const index=state.index=[0,1,0,2,1][state.count%5];
      state.flash=t;state.seed=0x913b745e + state.count*2777;state.strike=buildStrike(index,state.seed,tower,state.count);
      state.count++; state.next=t+(stable?[9.2,12.4,8.6,11.3]:[6.1,8.2,5.4,7.6])[(state.count-1)%4];
      if(app&&typeof CustomEvent==='function'){
        app.dispatchEvent(new CustomEvent('fulmine:meteo',{detail:{tipo:'tuono',variante:index}}));
      }
    }
    const since=t-state.flash,light=state.strike&&since<1.17 ? Math.exp(-since*3.55) : 0;
    ctx.save();
    ctx.setTransform(width/W,0,0,height/H,0,0);
    ctx.clearRect(0,0,W,H);
    if(!tower&&!reduced?.matches){
      if(!stable){reflectGround(ctx,since,state,app);streetDrops(ctx,t,light);}
    }
    if(!stable)rain(ctx,t,light,tower);
    if(state.strike && since<1.17){
      electric(ctx,state.strike,since);
      if(!reduced?.matches)sparks(ctx,since,state.strike);
    }
    ctx.restore();
  }
  globalThis.FulmineTempesta=Object.freeze({draw,foreground,flanks,snapshot:()=>{const s=states.get(appNode);return {phase:appNode?.dataset.r86Weather||null,raining:!dry(appNode),strikes:s?.count||0,nextIn:s?Math.max(0,s.next-s.t):null};}});
})();
