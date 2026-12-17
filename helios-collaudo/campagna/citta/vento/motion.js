// Vento · the field, market pennant and mill use the existing city artwork.
const clamp = x => Math.max(0,Math.min(1,x));
function sheet(w,h) {
  const c=document.createElement('canvas');
  c.width=w;c.height=h;c.setAttribute('aria-hidden','true');
  c.style.cssText='position:absolute;pointer-events:none;display:block;max-width:none';
  return c;
}
function gust(t,x) {
  const phase=t-x*.0018;
  return .18+.48*Math.sin(phase*2.34)+.21*Math.sin(phase*4.6+.7)+.13*Math.sin(phase*7.9);
}

// Extract the actual illuminated stems. Reconstruct just the slivers of shadow
// hidden by them from dark neighbours. None of the surrounding ground moves.
function clump(source,parent,box,display,wide) {
  const [x,y,w,h,lean,sway]=box, pad=Math.ceil(sway)+2;
  const sample=sheet(w,h),s=sample.getContext('2d',{willReadFrequently:true});
  s.drawImage(source,x,y,w,h,0,0,w,h);
  const image=s.getImageData(0,0,w,h),a=image.data;
  const base=s.createImageData(w,h),blades=s.createImageData(w,h);
  const lum=i=>a[i]*.34+a[i+1]*.56+a[i+2]*.10;
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    const v=j/h,u=(i-w*.50+(v-.5)*lean)/w;
    const f=clamp((.47-Math.abs(u))*12)*clamp(v*10)*clamp((1-v)*15);
    if(!f)continue;
    const k=(j*w+i)*4;
    let under=k,low=lum(k);
    for(const step of [-7,-4,-2,2,4,7]){
      if(i+step<0||i+step>=w)continue;
      const q=k+4*step,l=lum(q);
      if(l<low){under=q;low=l}
    }
    const weight=f*clamp((lum(k)-low-9)/39)*clamp((a[k]-a[k+2]-1)/23);
    if(weight<.025)continue;
    for(let p=0;p<3;p++){
      base.data[k+p]=a[under+p];
      blades.data[k+p]=a[k+p];
    }
    base.data[k+3]=blades.data[k+3]=Math.round(weight*255);
  }
  s.putImageData(blades,0,0);
  const bed=sheet(w,h),canvas=sheet(w+2*pad,h);
  bed.getContext('2d').putImageData(base,0,0);
  const ctx=canvas.getContext('2d');
  for(const [el,margin] of [[bed,0],[canvas,pad]]){
    el.style.left=display.left+(x-margin)*display.sx+'%';
    el.style.top=display.top+y*display.sy+'%';
    el.style.width=(w+2*margin)*display.sx+'%';
    el.style.height=h*display.sy+'%';
    el.dataset.vento=margin?'steli':'sottobosco';
    if(wide)el.style.opacity='.86';
    parent.append(el);
  }
  return {
    draw(t){
      const wind=gust(t,x-(wide?760:0));
      ctx.clearRect(0,0,canvas.width,h);
      for(let j=0;j<h;j+=2){
        const d=1-j/h;
        const feather=wide ? clamp(j/(h*.18)) : 1;
        const shift=feather*sway*d*d*(wind+.09*Math.sin(t*8+d*3+y));
        ctx.drawImage(sample,0,j,w,2,pad+shift,j,w,2);
      }
    },
    remove(){bed.remove();canvas.remove()}
  };
}

// The real strip of fabric is redrawn in the same depth slot as its mast.
// The seam at the staff stays fixed in both the torn and repaired versions.
function pennant(img){
  const w=img.naturalWidth,h=img.naturalHeight;
  const canvas=sheet(w,h),ctx=canvas.getContext('2d'),cloth=sheet(w,h),c=cloth.getContext('2d');
  const left=103,end=img.src.includes('aefa981499')?217:356;
  const boundary=new Path2D();
  boundary.moveTo(left,52);boundary.lineTo(end,52);boundary.lineTo(end,94);
  boundary.lineTo(141,94);boundary.lineTo(left,72);boundary.closePath();
  c.clip(boundary);c.drawImage(img,0,0);
  const fixed=sheet(w,h),f=fixed.getContext('2d');
  f.drawImage(img,0,0);f.globalCompositeOperation='destination-out';f.fill(boundary);
  canvas.style.cssText+= ';'+img.style.cssText+';transition:transform .28s ease';
  canvas.dataset.vento='vessillo';
  const original=img.style.opacity;
  img.after(canvas);img.style.opacity='0';
  return {
    img,
    draw(t){
      ctx.clearRect(0,0,w,h);ctx.drawImage(fixed,0,0);
      const breeze=gust(t,195);
      for(let i=left;i<end;i+=2){
        const u=(i-left)/(end-left);
        const wave=(t*5.7-u*6.7);
        const dy=u*(Math.sin(wave)*10+Math.sin(wave*1.83)*3-7*breeze);
        ctx.drawImage(cloth,i,52,2,42,i,52+dy,2,42);
      }
    },
    remove(){img.style.opacity=original;canvas.remove()}
  };
}

export function mount({app,stage,backdrop,plane,getCentralLevel}) {
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const wide=app.querySelector('#sfondo-largo');
  const grass=plane('ambiente');
  // The folded panorama is wider than the central playfield. The app clips at screen edges.
  const overflow=grass.style.overflow;grass.style.overflow='visible';
  const style=document.createElement('style');
  style.textContent='.edificio[aria-pressed=true] .volume-corpo canvas[data-vento=vessillo]{transform:translate(calc(var(--quota)* -2.15cqw),calc(var(--quota)* 1.05cqw))}';
  stage.append(style);
  let suspended=false,dead=false,inView=true,running=false,frame=0,last=0,time=0;
  let stems=[],flag=null,wheel=null,rotation=null,origin='',angleTime=0,layout='';
  function clearWheel(){
    if(rotation){angleTime=rotation.currentTime||0;rotation.cancel();wheel.style.transformOrigin=origin}
    wheel=null;rotation=null;
  }
  function attach(){
    const mill=stage.querySelector('[data-edificio="production"]');
    const level=Number(getCentralLevel());
    const next=level>0 && Number(mill?.dataset.volume)===level ?
      mill.querySelector('.volume-corpo img[src*="production-vele-"]'):null;
    if(next!==wheel){
      clearWheel();
      if(next){
        wheel=next; origin=wheel.style.transformOrigin;
        // Pivot (245,250) in the 487x649 mill; the sail plane starts at (31,4).
        wheel.style.transformOrigin='50% '+(246.5/503*100)+'%';
        const pose=deg=>({transform:'scaleX(.84) rotate('+deg+'deg) scaleX(1.190476190476)'});
        rotation=wheel.animate([pose(0),pose(360)],{duration:12600,iterations:Infinity,composite:'add'});
        rotation.currentTime=angleTime;
        if(!running)rotation.pause();
      }
    }
    const fabric=stage.querySelector('[data-edificio="shop"] .volume-corpo img[src*="shop-velario-"]');
    if(flag?.img!==fabric){
      flag?.remove();flag=fabric?.naturalWidth?pennant(fabric):null;
      flag?.draw(time);
    }
  }
  function field(){
    if(!running||!backdrop.naturalWidth)return;
    const b=stage.getBoundingClientRect();
    if(!b.width||!b.height)return;
    const expanded=app.dataset.pianoLargo==='true' && wide?.naturalWidth===2500;
    const key=[b.width,b.height,expanded,innerWidth].join('/');
    if(layout===key)return;
    layout=key;stems.forEach(s=>s.remove());stems=[];
    const add=(img,boxes,d,w)=>{
      for(const box of boxes){
        try{stems.push(clump(img,grass,box,d,w))}
        catch(e){if(e.name!=='SecurityError')throw e;break}
      }
    };
    add(backdrop,[
      [0,1570,167,164,50,25],[3,1706,195,141,66,28],
      [171,1776,125,62,9,10],[574,1335,130,113,26,14],
      [674,1372,124,102,38,13],[811,1592,135,111,39,17],
      [889,1701,91,128,22,17],[93,1278,92,96,28,13],
      [30,1160,123,117,35,14],[286,1106,69,64,17,8]
    ],{left:0,top:0,sx:100/980,sy:100/2080},false);
    if(expanded){
      const ab=wide.getBoundingClientRect(),scale=Math.max(ab.width/2500,ab.height/2080);
      const sx=scale*100/b.width,sy=scale*100/b.height;
      add(wide,[
        [139,1306,229,210,55,28],[392,1330,179,224,54,34],
        [588,1512,170,215,47,32],[1816,1664,177,189,46,28],
        [2000,1720,215,315,56,42],[2222,1680,271,378,70,35]
      ],{left:(ab.x-b.x+ab.width/2)*100/b.width-1250*sx,
          top:(ab.y-b.y+ab.height/2)*100/b.height-1040*sy,sx,sy},true);
    }
  }
  function draw(now){
    if(!running)return;
    if(now-last>=40){
      time+=Math.min(.10,(now-last)/1000);last=now;
      stems.forEach(s=>s.draw(time));flag?.draw(time);
      if(rotation)rotation.playbackRate=.97+.22*gust(time,130);
    }
    frame=requestAnimationFrame(draw);
  }
  function sync(){
    if(dead)return;
    const reduce=media.matches;
    const on=!suspended&&!reduce&&inView&&!document.hidden&&app.isConnected&&!app.hidden&&!stage.hidden&&app.dataset.scena==='citta';
    if(reduce){
      clearWheel();flag?.remove();flag=null;stems.forEach(s=>s.remove());stems=[];layout='';
    }
    if(on!==running){
      running=on;cancelAnimationFrame(frame);
      if(on){last=performance.now()-41;rotation?.play();frame=requestAnimationFrame(draw)}
      else rotation?.pause();
    }
    if(on){attach();field()}
  }
  const mo=new MutationObserver(sync);
  mo.observe(app,{attributes:true,attributeFilter:['data-livello','data-scena','hidden','data-piano-largo']});
  mo.observe(stage,{attributes:true,subtree:true,childList:true,attributeFilter:['data-volume','hidden']});
  const ro=new ResizeObserver(sync);ro.observe(stage);
  const io=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync()});io.observe(stage);
  const events=[[document,'visibilitychange'],[media,'change'],[window,'resize'],[backdrop,'load'],[wide,'load']];
  events.forEach(([el,n])=>el?.addEventListener(n,sync));
  sync();
  return {
    setPaused(value){suspended=!!value;sync()},
    destroy(){
      dead=true;running=false;cancelAnimationFrame(frame);mo.disconnect();ro.disconnect();io.disconnect();
      events.forEach(([el,n])=>el?.removeEventListener(n,sync));
      clearWheel();flag?.remove();stems.forEach(s=>s.remove());style.remove();grass.style.overflow=overflow;
    }
  };
}
