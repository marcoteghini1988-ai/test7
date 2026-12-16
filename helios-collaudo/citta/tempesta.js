/*
 * Foreground weather for Città Fulmine. Transparent, with no markings in the
 * river: rain sits in air and the electrical channels are rooted in the skyline.
 * Coordinates are from the registered 550 × 979 plate.
 */
(() => {
  'use strict';
  const W = 550, H = 979;
  const rods = [[237,88],[355,102],[465,64]];
  const starts = [[294,6],[312,0],[505,-8]];
  const states = new WeakMap();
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
  function buildStrike(index, seed) {
    const rng=random(seed), rod=rods[index], base=starts[index];
    const origin=[base[0]+(rng()-.5)*70,base[1]+(rng()-.5)*15];
    const trunk=arc(origin,rod,6,36+24*rng(),rng);
    const forks=[];
    for (let i=0;i<5;i++){
      const n=Math.floor(8+i*8+rng()*6), a=trunk[n];
      const side=i%2===0?-1:1;
      const end=[bounded(a[0]+side*(38+rng()*49),2,W-2), Math.max(-13,a[1]-(i>1?12:21)-rng()*29)];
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
  const closeDrops=Array.from({length:154},()=>[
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
  function rain(ctx,t,flash) {
    const blow=23+12*Math.sin(t*.51)+6*Math.sin(t*.97);
    // Air perspective: distant rainfall softly lowers contrast, but is not a grey film.
    const center=292+82*Math.sin(t*.096);
    ctx.save();ctx.translate(center,144);ctx.rotate(.20);
    const veil=ctx.createLinearGradient(-177,0,177,0);
    veil.addColorStop(0,'rgba(151,187,209,0)');veil.addColorStop(.45,'rgba(151,187,209,.076)');
    veil.addColorStop(.68,'rgba(140,179,203,.048)');veil.addColorStop(1,'rgba(151,187,209,0)');
    ctx.fillStyle=veil;ctx.globalAlpha=.62+.24*Math.sin(t*.23)+flash*.24;
    ctx.fillRect(-177,-117,354,215);ctx.restore();
    const tex=sprite();
    ctx.save();
    // Draw in wind-aligned axes to avoid rotating each particle per frame.
    ctx.transform(1,0,-.235 - .028*Math.sin(t*.8),1,0,0);
    for(const [x0,y0,depth,phase,light] of drops){
      const speed=190+depth*415;
      const y=mod(y0+t*speed,H+30)-15;
      const x=mod(x0+t*blow+phase*57,W+256);
      const pulse=.70+.30*Math.sin(phase*6+t*3.1+y*.032);
      const r=.90+depth*2.60, l=6.5+depth*depth*20.8;
      ctx.globalAlpha=(.25+light*.35)*(depth*.44+.66)*pulse*(y<300?1.18:1)*(1+flash*.45);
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
    ctx.transform(1,0,-.26-.043*gust,1,0,0);
    for(const [x0,y0,depth,phase,light] of closeDrops){
      const y=mod(y0+t*(540+depth*330),H+72)-36;
      const x=mod(x0+drift,W+315);
      const sheet=.76+.24*Math.cos((x-y*.14)/108+t*.58+phase*.75);
      const r=2.8+1.65*depth, length=28+depth*25;
      ctx.globalAlpha=(.50+light*.37)*sheet*(.86+.14*Math.sin(y*.026+phase*6.28));
      ctx.drawImage(tex,x-r*.5,y-length*.5,r,length);
    }
    ctx.restore();
  }
  function electric(ctx,strike,t) {
    const pulse=t<.045?t/.045:t<.13?1:Math.exp(-(t-.13)*3.65);
    if(pulse<.022)return;
    const limit=bounded(t/.039,.09,1);
    ctx.save();ctx.globalCompositeOperation='screen';
    const {origin,rod,trunk,forks}=strike;
    haze(ctx,mix(origin[0],rod[0],.25),Math.max(14,origin[1]+7),155,pulse*.43);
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
  function draw(ctx,t,width,height,app) {
    if (!width || !height || !Number.isFinite(t)) return;
    const owner=app||ctx;
    let state=states.get(owner);
    if(!state||t<state.t-1) {
      state={t,start:2.27,next:2.27,flash:-10,strike:null,count:0};
      states.set(owner,state);
    }
    state.t=t;state.app=app;lastWeather=state;
    if(!state.ground&&!reduced?.matches && app?.querySelector){
      try{state.ground=groundMaps(app.querySelector('#base'));}catch(e){if(e.name!=='SecurityError')throw e;}
    }
    if(t>=state.next){
      const index=state.count%rods.length;
      state.flash=t;state.strike=buildStrike(index,0x913b745e + state.count*2777);
      state.count++; state.next=t+[8.8,11.6,7.9,10.2][(state.count-1)%4];
      if(app&&typeof CustomEvent==='function'){
        app.dispatchEvent(new CustomEvent('fulmine:meteo',{detail:{tipo:'tuono',variante:index}}));
      }
    }
    const since=t-state.flash,light=state.strike&&since<1.17 ? Math.exp(-since*3.55) : 0;
    ctx.save();
    ctx.setTransform(width/W,0,0,height/H,0,0);
    ctx.clearRect(0,0,W,H);
    if(!reduced?.matches)reflectGround(ctx,since,state,app);
    rain(ctx,t,light);
    if(state.strike && since<1.17){
      electric(ctx,state.strike,since);
      if(!reduced?.matches)sparks(ctx,since,state.strike);
    }
    ctx.restore();
  }
  globalThis.FulmineTempesta=Object.freeze({draw,foreground});
})();
