(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const here=new URL('./',document.currentScript.src), ids=['crediti','energia'];
const materials={
 acqua:['#9af2ed','Vasche di decantazione','Turbina idraulica','Camera di pressione',72,0.8],
 fuoco:['#ffbd77','Crogioli di fusione','Camere di fusione','Modulo di fusione',87,1.3],
 ghiaccio:['#b8e4ff','Condensatori criogenici','Scambiatori del disgelo','Modulo criogenico',104,0.6],
 gravita:['#ddc9ff','Cestelli dei contrappesi','Camere di massa sospesa','Modulo gravitazionale',48,0.5],
 metallo:['#ffca91','Cassette della colata','Recupero termico','Modulo di colata',58,1.1],
 ombra:['#dfb5ff','Celle della penombra','Alimentatore schermato','Cella schermata',65,0.35],
 terra:['#ffdf95','Vene minerali','Camere geotermiche','Modulo del sottosuolo',53,0.65],
 vento:['#d0f1ce','Accumulatori di pressione','Turbine delle pale','Modulo eolico',126,0.9],
};
const fmt=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}), n=v=>fmt.format(v);
const svg='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
const el=(tag,cls,label='')=>{const a=document.createElement(tag);if(cls)a.className=cls;a.textContent=label;return a;};
const put=(a,t)=>{if(a.textContent!==t)a.textContent=t;};
function key(label,classes,fn){
 const b=el('button','jade-key cgc-button '+classes,label);b.type='button';b.addEventListener('click',fn);return b;
}
function createAudio(d,theme){
 let ctx,nodes,tuned=false;
 const permitted=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return false;}};
 function sync(){
  if(!nodes)return;
  const [master,engine,water]=nodes, on=d.open&&!document.hidden&&permitted()&&d.dataset.phase!=='spento';
  if(on){void ctx.resume().catch(()=>{});}
  else {void ctx.suspend().catch(()=>{});return;}
  const t=ctx.currentTime, chamber=d.dataset.chamber==='energia';
  master.gain.setTargetAtTime(0,t,.12); // R83 regional plant ambience owns the continuous bed; native completion kept
  engine.frequency.setTargetAtTime(theme[4]*(chamber?1.16:1),t,.3);
  water.frequency.setTargetAtTime((chamber?360:190)*(1+theme[5]),t,.2);
 }
 function arm(){
  if(tuned||!permitted()||!navigator.userActivation?.isActive)return;
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  try{
   ctx=new Audio();const master=ctx.createGain(), engine=ctx.createOscillator(), engineGain=ctx.createGain();
   const water=ctx.createBiquadFilter(), waterGain=ctx.createGain(), texture=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
   const v=texture.getChannelData(0);let last=0;
   for(let i=0;i<v.length;i++){last=.86*last+.14*(2*Math.random()-1);v[i]=last;}
   const source=ctx.createBufferSource();source.buffer=texture;source.loop=true;
   engine.type='sine';engineGain.gain.value=.18;water.type='lowpass';waterGain.gain.value=.68;master.gain.value=0;
   source.connect(water).connect(waterGain).connect(master);engine.connect(engineGain).connect(master);master.connect(ctx.destination);
   source.start();engine.start();nodes=[master,engine,water];tuned=true;sync();
  }catch{void ctx?.close().catch(()=>{});}
 }
 function finished(){
  if(!ctx||ctx.state!=='running'||!permitted())return;
  const pulse=ctx.createOscillator(),volume=ctx.createGain(),t=ctx.currentTime;
  pulse.frequency.setValueAtTime(theme[4]*3,t);pulse.frequency.exponentialRampToValueAtTime(theme[4]*5,t+.24);
  volume.gain.setValueAtTime(.035,t);volume.gain.exponentialRampToValueAtTime(.001,t+.35);
  pulse.connect(volume).connect(ctx.destination);pulse.start();pulse.stop(t+.36);
  pulse.onended=()=>{pulse.disconnect();volume.disconnect();};
 }
 const change=e=>{if(e.key==='eclissi_muted_sfx'||e.key===null)sync();};
 window.addEventListener('storage',change);document.addEventListener('visibilitychange',sync);d.addEventListener('pointerdown',arm,{passive:true});
 return {arm,sync,finished,close(){
  window.removeEventListener('storage',change);document.removeEventListener('visibilitychange',sync);d.removeEventListener('pointerdown',arm);
  void ctx?.close().catch(()=>{});
 }};
}
// Fluid is drawn in the coordinates of the actual glass and channels.
// No copy of the room or moving image is used.
function fluidLayer(id,shapes){
 const canvas=el('canvas','cdt-hyd-fluid');
 const ctx=canvas.getContext('2d');
 const polygons=shapes.map(shape=>shape.split(',').map(p=>p.trim().split(/\s+/).map(parseFloat)));
 let state={level:0,fill:0}, time=0,last=0;
 const mix=(a,b,t)=>a+(b-a)*t;
 const phase=(a)=>a-Math.floor(a);
 function render(now){
  if(!ctx)return;
  const w=Math.min(1150,Math.round(canvas.clientWidth*1.35)),h=Math.min(1150,Math.round(canvas.clientHeight*1.35));
  if(!w||!h)return;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  if(state.running&&!state.reduced&&!document.hidden)time+=Math.min(.055,last?(now-last)/1000:0);
  last=now;
  ctx.setTransform(w/100,0,0,h/100,0,0);ctx.clearRect(0,0,100,100);
  if(!state.active)return;
  const stroke=(color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();};
  polygons.forEach((p,i)=>{
   if(i>=state.level&&!(i===state.level&&state.installing))return;
   const work=i===state.level;
   ctx.save();ctx.globalAlpha=work?.27+.15*Math.sin(time*4):1;
   ctx.beginPath();p.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();
   if(id==='crediti'){
    const left=p[7][0],right=p[2][0], width=right-left;
    const surface=45.2-state.fill*12.1, bottom=53.8;
    const wave=x=>surface+.39*Math.sin(x*1.48+time*3+i)+.22*Math.sin(x*.77-time*1.9);
    ctx.beginPath();ctx.moveTo(left,wave(left));
    for(let x=left;x<right+.35;x+=.3)ctx.lineTo(x,wave(x));
    ctx.lineTo(right,bottom);ctx.lineTo(left,bottom);ctx.closePath();
    const g=ctx.createLinearGradient(0,surface,0,bottom);
    g.addColorStop(0,'rgba(101,201,187,.36)');g.addColorStop(.24,'rgba(25,92,86,.31)');g.addColorStop(1,'rgba(3,40,43,.56)');
    ctx.fillStyle=g;ctx.fill();
    ctx.beginPath();
    for(let x=left+.25;x<right-.2;x+=.25)x===left+.25?ctx.moveTo(x,wave(x)):ctx.lineTo(x,wave(x));
    stroke('rgba(214,255,235,.73)',.23);
    for(let j=0;j<20;j++){
     const age=phase(time*(.17+(j%5)*.045)+j*.371+i*.13);
     const y=mix(bottom,surface,age),x=left+width*(.12+.76*phase(j*.619)+.048*Math.sin(j+age*7));
     const r=.075+(j%4)*.03;
     ctx.beginPath();ctx.ellipse(x,y,r,r*.75,0,0,Math.PI*2);
     stroke('rgba(208,255,233,'+ (.13+.48*Math.sin(age*Math.PI))+')',.088);
    }
    for(let j=0;j<5;j++){
     const y=surface+2+j*1.21;
     ctx.beginPath();
     for(let k=0;k<19;k++){
      const x=left+.47+k*(width-.94)/18,dy=.48*Math.sin(k*.5+j+time*1.8);
      k?ctx.lineTo(x,y+dy):ctx.moveTo(x,y+dy);
     }
     stroke('rgba(135,242,219,.17)',.12);
    }
   }else{
    // The foreshortened channels narrow behind the turbine.
    const project=(u,z)=>[mix(mix(p[0][0],p[3][0],z),mix(p[1][0],p[2][0],z),u),mix(p[0][1],p[2][1],z)];
    const g=ctx.createLinearGradient(0,p[0][1],0,p[2][1]);
    g.addColorStop(0,'rgba(7,46,46,.82)');g.addColorStop(.3,'rgba(20,88,84,.72)');g.addColorStop(1,'rgba(37,103,103,.67)');
    ctx.fillStyle=g;ctx.fillRect(0,56,100,24);
    for(let j=0;j<79;j++){
     const start=phase(time*(.42+.04*(j%4))+j*.381+i*.091);
     const u=.04+.92*phase(j*.6187), z=.12*start+.88*start*start;
     ctx.beginPath();
     for(let k=0;k<5;k++){
      const v=z+k*.018*(.3+z), q=u+.025*Math.sin(k+j+time*2);
      const xy=project(q,v);k?ctx.lineTo(...xy):ctx.moveTo(...xy);
     }
     const alpha=(.08+(j%6)*.052)*Math.sin(start*Math.PI);
     stroke(j%7===0?'rgba(234,248,231,'+(alpha+.14)+')':'rgba(144,230,221,'+alpha+')',.105+z*.22);
    }
    for(let j=0;j<32;j++){
     const a=phase(time*.43+j*.618+i*.091),z=a*a;
     const u=.13+.63*phase(j*.723),width=.05+.19*phase(j*.344);
     ctx.beginPath();
     for(let k=0;k<8;k++){
      const bend=.018*Math.sin(k*.8+j+time*2.9)+.005*k;
      const xy=project(u+k*width/7,z+bend);k?ctx.lineTo(...xy):ctx.moveTo(...xy);
     }
     stroke('rgba(192,244,224,'+(.34*Math.sin(a*Math.PI)**2)+')',.077+z*.10);
    }
    for(let j=0;j<23;j++){
     const a=phase(time*.68+j*.719+i*.13),u=.19+.62*phase(j*.481),z=a*.21;
     const [x,y]=project(u,z);ctx.beginPath();
     ctx.ellipse(x,y,.10+a*.11,.05+a*.06,0,0,Math.PI*2);
     ctx.fillStyle='rgba(225,252,238,'+(.43*(1-a))+')';ctx.fill();
    }
   }
   ctx.restore();
  });
 }
 return {canvas,update:s=>{state=s;},render};
}
/* R7: two physically separate layers sampled from the original rotor plate.
   Stationary glass, radial ribs and centre hub remain registered; only the
   three light blades, extracted through their own angular mattes, revolve. */
function ventoBladeLayers(source,width,height,cx,cy){
 const still=new Uint8ClampedArray(source),blades=new Uint8ClampedArray(source.length);
 const tau=Math.PI*2,axes=[-75,43,171].map(d=>d*Math.PI/180);
 const radius=Math.min(width,height)*.5,clamp=x=>Math.max(0,Math.min(1,x));
 const distance=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 const near=(a)=>Math.min(...axes.map(b=>distance(a,b)));
 const sample=(r,a)=>{
  const sx=Math.max(0,Math.min(width-1,Math.round(cx+r*Math.cos(a))));
  const sy=Math.max(0,Math.min(height-1,Math.round(cy+r*Math.sin(a))));
  const k=4*(sy*width+sx);return [source[k],source[k+1],source[k+2]];
 };
 const lum=p=>.2126*p[0]+.7152*p[1]+.0722*p[2];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const dx=x-cx,dy=y-cy,r=Math.hypot(dx,dy),rn=r/radius;
  if(rn<.17||rn>.95)continue; // keep the hub and outer glass/rim immobile
  const a=Math.atan2(dy,dx),da=near(a);if(da>.36)continue;
  // Sample the *same* radial stratum from adjacent unaffected glass on both
  // sides. The fixed concentric grooves therefore stay at their real radius.
  const samples=[];
  for(const off of [-.60,-.48,-.38,.38,.48,.60]){
   const ang=a+off;if(near(ang)>.34)samples.push(sample(r,ang));
  }
  if(samples.length<2)continue;
  samples.sort((u,v)=>lum(u)-lum(v));
  const lo=samples[Math.floor((samples.length-1)/2)],hi=samples[Math.ceil((samples.length-1)/2)];
  const base=lo.map((v,j)=>(v+hi[j])*.5),k=4*(y*width+x),p=[source[k],source[k+1],source[k+2]];
  const lb=lum(base),lp=lum(p),contrast=lp-lb;
  if(contrast<12||lp<73)continue;
  // Bright pale blades differ from the deep teal glass. The angular limit
  // and a gentle edge taper leave the fixed glazing's ribs and rings alone.
  const edge=clamp((.36-da)/.075)*clamp((.95-rn)/.045)*clamp((rn-.17)/.035);
  const pale=clamp((Math.min(p[0],p[1],p[2])-44)/45);
  const alpha=clamp(contrast/Math.max(42,205-lb))*edge*pale;
  if(alpha<.025)continue;
  for(let j=0;j<3;j++){
   still[k+j]=base[j];
   blades[k+j]=Math.round(Math.max(0,Math.min(255,(p[j]-(1-alpha)*base[j])/alpha)));
  }
  blades[k+3]=Math.round(alpha*255);
 }
 return {still,blades};
}
function ventoRotorArtwork(cell,drawing,bounds,origin){
 const [x,y,w,h]=bounds,glass=document.createElement('canvas'),rotor=document.createElement('canvas');
 glass.className='cdt-vento-glass';rotor.className='cdt-vento-blades';
 glass.setAttribute('aria-hidden','true');rotor.setAttribute('aria-hidden','true');
 rotor.style.transformOrigin=((origin[0]-x)/w*100)+'% '+((origin[1]-y)/h*100)+'%';
 cell.append(glass,rotor);
 function coat(src){
  try{
   if(!src.naturalWidth||!src.naturalHeight)return;
   const px=Math.round(x/100*src.naturalWidth),py=Math.round(y/100*src.naturalHeight);
   const pw=Math.max(8,Math.round(w/100*src.naturalWidth)),ph=Math.max(8,Math.round(h/100*src.naturalHeight));
   glass.width=rotor.width=pw;glass.height=rotor.height=ph;
   const gc=glass.getContext('2d',{willReadFrequently:true}),rc=rotor.getContext('2d');
   if(!gc||!rc)return;
   gc.drawImage(src,px,py,pw,ph,0,0,pw,ph);
   const input=gc.getImageData(0,0,pw,ph);
   const cx=(origin[0]-x)/w*pw,cy=(origin[1]-y)/h*ph;
   const output=ventoBladeLayers(input.data,pw,ph,cx,cy);
   gc.putImageData(new ImageData(output.still,pw,ph),0,0);
   rc.putImageData(new ImageData(output.blades,pw,ph),0,0);
   cell.dataset.ventoRotorReady='true';
  }catch{ /* Same static artwork is the safe fallback if canvas is unavailable. */ }
 }
 const source=new Image();source.crossOrigin='anonymous';source.onload=()=>coat(source);source.src=drawing.src;
}

let active;
function open({slug,element,title,eco,onClose,onUpdate,payment}){
 const theme=materials[slug],plant=eco?.plantDeposits;
 if(!theme||!plant||active||!payment)return false;
 const d=el('dialog','cgc-room cdt-room');d.dataset.city=slug;
 d.setAttribute('aria-label',title);d.style.setProperty('--cdt-element',theme[0]);
 const art=el('div','cdt-art');art.setAttribute('aria-hidden','true');
 const rail=el('div','cdt-rail');art.append(rail);
 const panes=ids.map(id=>{
  const pane=el('div','cdt-pane'), im=el('img','cdt-paint'), reflected=el('img','cdt-current');
  pane.dataset.view=id;
  for(const image of [im,reflected]){
   image.src=new URL('arte/'+slug+'-'+id+'.webp',here).href;
   image.alt='';image.draggable=false;
  }
  const machine=el('div','cdt-machine');
  const sites=id==='crediti'?[[49,41],[49,46],[49,51],[49,56]]:[[43,36],[50,29],[57,36],[50,42]];
  const lamps=sites.map(([x,y])=>{const dot=el('i','cdt-machine-lamp');dot.style.setProperty('--x',x+'%');dot.style.setProperty('--y',y+'%');return dot;});
  /* Ombra R1: chamber artwork */
  if(slug==='ombra'){
   const drawing=el('img','cdt-paint');drawing.src=new URL('arte/ombra-v2-'+id+'.webp',here).href;drawing.alt='';drawing.draggable=false;
   const overlay=el('div','cdt-shadow-register');
   const shapes={"crediti":["13.125% 47.708%,26.562% 47.708%,27.344% 48.542%,27.344% 56.667%,25.938% 57.188%,13.125% 57.188%,12.188% 56.250%,12.188% 48.438%","33.438% 47.604%,46.875% 47.604%,47.656% 48.542%,47.656% 56.667%,46.250% 57.083%,33.438% 57.083%,32.500% 56.250%,32.500% 48.438%","53.906% 47.812%,67.344% 47.812%,68.281% 48.646%,68.281% 56.667%,67.031% 57.188%,53.750% 57.188%,52.969% 56.354%,52.969% 48.542%","73.906% 47.708%,87.344% 47.708%,88.281% 48.542%,88.281% 56.667%,86.719% 57.188%,73.906% 57.188%,72.969% 56.250%,72.969% 48.438%"],"energia":["19.062% 39.062%,27.656% 39.062%,28.594% 39.583%,28.594% 53.125%,27.812% 53.646%,18.906% 53.646%,18.281% 53.125%,18.281% 39.583%","36.875% 39.062%,45.312% 39.062%,46.250% 39.583%,46.250% 53.125%,45.469% 53.646%,36.719% 53.646%,36.094% 53.125%,36.094% 39.583%","54.688% 39.062%,63.125% 39.062%,63.906% 39.583%,63.906% 53.125%,63.125% 53.646%,54.531% 53.646%,53.906% 53.125%,53.906% 39.583%","72.500% 39.062%,81.094% 39.062%,81.875% 39.583%,81.875% 53.125%,81.094% 53.646%,72.500% 53.646%,71.719% 53.125%,71.719% 39.583%"]}[id];
   const lamps=shapes.map((shape,i)=>{
    const cell=el('div','cdt-shadow-cell');
    cell.style.clipPath='polygon('+shape+')';cell.style.setProperty('--cdt-offset',(-i*.69)+'s');
    cell.append(el('span','cdt-shadow-vapour'),el('span','cdt-shadow-energy'));
    overlay.append(cell);return cell;
   });
   pane.append(drawing,overlay);rail.append(pane);return {pane,lamps};
  }
  /* Metallo R1: Fonderia chamber artwork */
  if(slug==='metallo'){
   const drawing=el('img','cdt-paint cdt-foundry-paint');drawing.src=new URL('arte/metallo-v2-'+id+'.webp',here).href;drawing.alt='';drawing.draggable=false;
   const overlay=el('div','cdt-foundry-register');
   const shapes={"crediti":["15.137% 51.237%,26.074% 51.237%,26.465% 51.497%,26.465% 57.617%,26.074% 57.878%,15.137% 57.878%,14.746% 57.617%,14.746% 51.497%","36.035% 51.237%,46.680% 51.237%,47.070% 51.497%,47.070% 57.617%,46.680% 57.878%,36.035% 57.878%,35.645% 57.617%,35.645% 51.497%","56.543% 51.302%,67.383% 51.302%,67.773% 51.562%,67.773% 57.617%,67.383% 57.878%,56.543% 57.878%,56.152% 57.617%,56.152% 51.562%","77.246% 51.302%,87.891% 51.302%,88.281% 51.562%,88.281% 57.617%,87.891% 57.878%,77.246% 57.878%,76.855% 57.617%,76.855% 51.562%"],"energia":["15.137% 48.438%,25.879% 48.438%,26.270% 49.023%,26.270% 65.365%,25.879% 65.951%,15.137% 65.951%,14.746% 65.365%,14.746% 49.023%","35.645% 48.438%,45.898% 48.438%,46.289% 49.023%,46.289% 65.365%,45.898% 65.951%,35.645% 65.951%,35.254% 65.365%,35.254% 49.023%","55.469% 48.438%,65.918% 48.438%,66.309% 49.023%,66.309% 65.365%,65.918% 65.951%,55.469% 65.951%,55.078% 65.365%,55.078% 49.023%","75.781% 48.438%,85.840% 48.438%,86.230% 49.023%,86.230% 65.365%,85.840% 65.951%,75.781% 65.951%,75.391% 65.365%,75.391% 49.023%"]}[id];
   const lamps=shapes.map((shape,i)=>{
    const cell=el('div','cdt-foundry-cell');cell.style.clipPath='polygon('+shape+')';cell.style.setProperty('--cdt-offset',(-i*.69)+'s');
    cell.append(el('span','cdt-foundry-melt'),el('span','cdt-foundry-pulse'));
    overlay.append(cell);return cell;
   });
   pane.append(drawing,overlay);rail.append(pane);return {pane,lamps};
  }
  /* Elementi R1: chamber artwork */
  if(['ghiaccio','vento','gravita','fuoco','terra'].includes(slug)){
   const drawing=el('img','cdt-paint cdt-element-paint');drawing.src=new URL('arte/'+slug+'-hd-r1-'+id+'.webp',here).href;drawing.alt='';drawing.draggable=false;
   const overlay=el('div','cdt-element-register');
   const shapes={"ghiaccio":{"energia":[{"shape":"5.479% 0.000%, 94.521% 0.000%, 100.000% 5.970%, 100.000% 94.030%, 94.521% 100.000%, 5.479% 100.000%, 0.000% 94.030%, 0.000% 5.970%","bounds":[12.1094,50.5208,14.2578,8.724]},{"shape":"5.634% 0.000%, 94.366% 0.000%, 100.000% 5.970%, 100.000% 94.030%, 94.366% 100.000%, 5.634% 100.000%, 0.000% 94.030%, 0.000% 5.970%","bounds":[33.0078,50.5208,13.8672,8.724]},{"shape":"5.634% 0.000%, 94.366% 0.000%, 100.000% 5.970%, 100.000% 94.030%, 94.366% 100.000%, 5.634% 100.000%, 0.000% 94.030%, 0.000% 5.970%","bounds":[53.9062,50.5208,13.8672,8.724]},{"shape":"5.714% 0.000%, 94.286% 0.000%, 100.000% 5.970%, 100.000% 94.030%, 94.286% 100.000%, 5.714% 100.000%, 0.000% 94.030%, 0.000% 5.970%","bounds":[74.6094,50.5208,13.6719,8.724]}],"crediti":[{"shape":"5.882% 0.000%, 94.118% 0.000%, 100.000% 4.762%, 100.000% 95.238%, 94.118% 100.000%, 5.882% 100.000%, 0.000% 95.238%, 0.000% 4.762%","bounds":[12.6953,47.526,13.2812,10.9375]},{"shape":"5.970% 0.000%, 94.030% 0.000%, 100.000% 4.762%, 100.000% 95.238%, 94.030% 100.000%, 5.970% 100.000%, 0.000% 95.238%, 0.000% 4.762%","bounds":[33.5938,47.526,13.0859,10.9375]},{"shape":"6.061% 0.000%, 93.939% 0.000%, 100.000% 4.762%, 100.000% 95.238%, 93.939% 100.000%, 6.061% 100.000%, 0.000% 95.238%, 0.000% 4.762%","bounds":[54.4922,47.526,12.8906,10.9375]},{"shape":"6.061% 0.000%, 93.939% 0.000%, 100.000% 4.762%, 100.000% 95.238%, 93.939% 100.000%, 6.061% 100.000%, 0.000% 95.238%, 0.000% 4.762%","bounds":[75.3906,47.526,12.8906,10.9375]}]},"vento":{"crediti":[{"shape":"5.556% 0.000%, 94.444% 0.000%, 100.000% 5.263%, 100.000% 94.737%, 94.444% 100.000%, 5.556% 100.000%, 0.000% 94.737%, 0.000% 5.263%","bounds":[11.7188,49.349,14.0625,9.8958]},{"shape":"5.714% 0.000%, 94.286% 0.000%, 100.000% 5.263%, 100.000% 94.737%, 94.286% 100.000%, 5.714% 100.000%, 0.000% 94.737%, 0.000% 5.263%","bounds":[33.0078,49.349,13.6719,9.8958]},{"shape":"5.882% 0.000%, 94.118% 0.000%, 100.000% 5.263%, 100.000% 94.737%, 94.118% 100.000%, 5.882% 100.000%, 0.000% 94.737%, 0.000% 5.263%","bounds":[54.2969,49.349,13.2812,9.8958]},{"shape":"5.714% 0.000%, 94.286% 0.000%, 100.000% 5.263%, 100.000% 94.737%, 94.286% 100.000%, 5.714% 100.000%, 0.000% 94.737%, 0.000% 5.263%","bounds":[75.3906,49.349,13.6719,9.8958]}],"energia":[{"shape":"100.000% 50.000%, 98.296% 62.941%, 93.301% 75.000%, 85.355% 85.355%, 75.000% 93.301%, 62.941% 98.296%, 50.000% 100.000%, 37.059% 98.296%, 25.000% 93.301%, 14.645% 85.355%, 6.699% 75.000%, 1.704% 62.941%, 0.000% 50.000%, 1.704% 37.059%, 6.699% 25.000%, 14.645% 14.645%, 25.000% 6.699%, 37.059% 1.704%, 50.000% 0.000%, 62.941% 1.704%, 75.000% 6.699%, 85.355% 14.645%, 93.301% 25.000%, 98.296% 37.059%","bounds":[11.7188,46.0938,14.2578,9.2448],"rotor":[18.8477,50.7161]},{"shape":"100.000% 50.000%, 98.296% 62.941%, 93.301% 75.000%, 85.355% 85.355%, 75.000% 93.301%, 62.941% 98.296%, 50.000% 100.000%, 37.059% 98.296%, 25.000% 93.301%, 14.645% 85.355%, 6.699% 75.000%, 1.704% 62.941%, 0.000% 50.000%, 1.704% 37.059%, 6.699% 25.000%, 14.645% 14.645%, 25.000% 6.699%, 37.059% 1.704%, 50.000% 0.000%, 62.941% 1.704%, 75.000% 6.699%, 85.355% 14.645%, 93.301% 25.000%, 98.296% 37.059%","bounds":[33.3984,46.0938,14.0625,9.2448],"rotor":[40.4297,50.7161]},{"shape":"100.000% 50.000%, 98.296% 62.941%, 93.301% 75.000%, 85.355% 85.355%, 75.000% 93.301%, 62.941% 98.296%, 50.000% 100.000%, 37.059% 98.296%, 25.000% 93.301%, 14.645% 85.355%, 6.699% 75.000%, 1.704% 62.941%, 0.000% 50.000%, 1.704% 37.059%, 6.699% 25.000%, 14.645% 14.645%, 25.000% 6.699%, 37.059% 1.704%, 50.000% 0.000%, 62.941% 1.704%, 75.000% 6.699%, 85.355% 14.645%, 93.301% 25.000%, 98.296% 37.059%","bounds":[55.0781,46.0938,13.8672,9.2448],"rotor":[62.0117,50.7161]},{"shape":"100.000% 50.000%, 98.296% 62.941%, 93.301% 75.000%, 85.355% 85.355%, 75.000% 93.301%, 62.941% 98.296%, 50.000% 100.000%, 37.059% 98.296%, 25.000% 93.301%, 14.645% 85.355%, 6.699% 75.000%, 1.704% 62.941%, 0.000% 50.000%, 1.704% 37.059%, 6.699% 25.000%, 14.645% 14.645%, 25.000% 6.699%, 37.059% 1.704%, 50.000% 0.000%, 62.941% 1.704%, 75.000% 6.699%, 85.355% 14.645%, 93.301% 25.000%, 98.296% 37.059%","bounds":[75.7812,46.0938,14.0625,9.2448],"rotor":[82.8125,50.7161]}]},"terra":{"energia":[{"shape":"5.479% 0.000%, 94.521% 0.000%, 100.000% 5.714%, 100.000% 94.286%, 94.521% 100.000%, 5.479% 100.000%, 0.000% 94.286%, 0.000% 5.714%","bounds":[10.3516,50.0,14.2578,9.1146]},{"shape":"5.479% 0.000%, 94.521% 0.000%, 100.000% 5.714%, 100.000% 94.286%, 94.521% 100.000%, 5.479% 100.000%, 0.000% 94.286%, 0.000% 5.714%","bounds":[32.4219,50.0,14.2578,9.1146]},{"shape":"5.556% 0.000%, 94.444% 0.000%, 100.000% 5.714%, 100.000% 94.286%, 94.444% 100.000%, 5.556% 100.000%, 0.000% 94.286%, 0.000% 5.714%","bounds":[54.4922,50.0,14.0625,9.1146]},{"shape":"5.634% 0.000%, 94.366% 0.000%, 100.000% 5.714%, 100.000% 94.286%, 94.366% 100.000%, 5.634% 100.000%, 0.000% 94.286%, 0.000% 5.714%","bounds":[76.3672,50.0,13.8672,9.1146]}],"crediti":[{"shape":"2.817% 0.000%, 97.183% 0.000%, 100.000% 3.226%, 100.000% 96.774%, 97.183% 100.000%, 2.817% 100.000%, 0.000% 96.774%, 0.000% 3.226%","bounds":[11.9141,52.7344,13.8672,8.0729]},{"shape":"2.857% 0.000%, 97.143% 0.000%, 100.000% 3.226%, 100.000% 96.774%, 97.143% 100.000%, 2.857% 100.000%, 0.000% 96.774%, 0.000% 3.226%","bounds":[33.0078,52.7344,13.6719,8.0729]},{"shape":"2.857% 0.000%, 97.143% 0.000%, 100.000% 3.226%, 100.000% 96.774%, 97.143% 100.000%, 2.857% 100.000%, 0.000% 96.774%, 0.000% 3.226%","bounds":[53.9062,52.7344,13.6719,8.0729]},{"shape":"2.857% 0.000%, 97.143% 0.000%, 100.000% 3.226%, 100.000% 96.774%, 97.143% 100.000%, 2.857% 100.000%, 0.000% 96.774%, 0.000% 3.226%","bounds":[74.8047,52.7344,13.6719,8.0729]}]},"fuoco":{"crediti":[{"shape":"6.452% 0.000%, 93.548% 0.000%, 100.000% 7.018%, 100.000% 92.982%, 93.548% 100.000%, 6.452% 100.000%, 0.000% 92.982%, 0.000% 7.018%","bounds":[14.8438,50.9115,12.1094,7.4219]},{"shape":"6.452% 0.000%, 93.548% 0.000%, 100.000% 7.018%, 100.000% 92.982%, 93.548% 100.000%, 6.452% 100.000%, 0.000% 92.982%, 0.000% 7.018%","bounds":[34.375,50.9115,12.1094,7.4219]},{"shape":"6.452% 0.000%, 93.548% 0.000%, 100.000% 7.018%, 100.000% 92.982%, 93.548% 100.000%, 6.452% 100.000%, 0.000% 92.982%, 0.000% 7.018%","bounds":[54.2969,50.9115,12.1094,7.4219]},{"shape":"6.557% 0.000%, 93.443% 0.000%, 100.000% 7.018%, 100.000% 92.982%, 93.443% 100.000%, 6.557% 100.000%, 0.000% 92.982%, 0.000% 7.018%","bounds":[73.8281,50.9115,11.9141,7.4219]}],"energia":[{"shape":"5.479% 0.000%, 94.521% 0.000%, 100.000% 5.970%, 100.000% 94.030%, 94.521% 100.000%, 5.479% 100.000%, 0.000% 94.030%, 0.000% 5.970%","bounds":[11.9141,50.5208,14.2578,8.724]},{"shape":"5.714% 0.000%, 94.286% 0.000%, 100.000% 5.970%, 100.000% 94.030%, 94.286% 100.000%, 5.714% 100.000%, 0.000% 94.030%, 0.000% 5.970%","bounds":[33.0078,50.5208,13.6719,8.724]},{"shape":"5.634% 0.000%, 94.366% 0.000%, 100.000% 5.970%, 100.000% 94.030%, 94.366% 100.000%, 5.634% 100.000%, 0.000% 94.030%, 0.000% 5.970%","bounds":[54.1016,50.5208,13.8672,8.724]},{"shape":"5.797% 0.000%, 94.203% 0.000%, 100.000% 5.970%, 100.000% 94.030%, 94.203% 100.000%, 5.797% 100.000%, 0.000% 94.030%, 0.000% 5.970%","bounds":[75.3906,50.5208,13.4766,8.724]}]},"gravita":{"crediti":[{"shape":"9.231% 0.000%, 90.769% 0.000%, 100.000% 8.571%, 100.000% 91.429%, 90.769% 100.000%, 9.231% 100.000%, 0.000% 91.429%, 0.000% 8.571%","bounds":[14.8438,50.7812,12.6953,9.1146]},{"shape":"9.231% 0.000%, 90.769% 0.000%, 100.000% 8.571%, 100.000% 91.429%, 90.769% 100.000%, 9.231% 100.000%, 0.000% 91.429%, 0.000% 8.571%","bounds":[34.5703,50.7812,12.6953,9.1146]},{"shape":"9.231% 0.000%, 90.769% 0.000%, 100.000% 8.571%, 100.000% 91.429%, 90.769% 100.000%, 9.231% 100.000%, 0.000% 91.429%, 0.000% 8.571%","bounds":[54.1016,50.7812,12.6953,9.1146]},{"shape":"9.375% 0.000%, 90.625% 0.000%, 100.000% 8.571%, 100.000% 91.429%, 90.625% 100.000%, 9.375% 100.000%, 0.000% 91.429%, 0.000% 8.571%","bounds":[73.6328,50.7812,12.5,9.1146]}],"energia":[{"shape":"7.692% 0.000%, 92.308% 0.000%, 100.000% 7.407%, 100.000% 92.593%, 92.308% 100.000%, 7.692% 100.000%, 0.000% 92.593%, 0.000% 7.407%","bounds":[8.5938,52.9948,15.2344,10.5469]},{"shape":"7.692% 0.000%, 92.308% 0.000%, 100.000% 7.407%, 100.000% 92.593%, 92.308% 100.000%, 7.692% 100.000%, 0.000% 92.593%, 0.000% 7.407%","bounds":[31.0547,52.9948,15.2344,10.5469]},{"shape":"7.595% 0.000%, 92.405% 0.000%, 100.000% 7.407%, 100.000% 92.593%, 92.405% 100.000%, 7.595% 100.000%, 0.000% 92.593%, 0.000% 7.407%","bounds":[53.9062,52.9948,15.4297,10.5469]},{"shape":"7.692% 0.000%, 92.308% 0.000%, 100.000% 7.407%, 100.000% 92.593%, 92.308% 100.000%, 7.692% 100.000%, 0.000% 92.593%, 0.000% 7.407%","bounds":[76.3672,52.9948,15.2344,10.5469]}]}}[slug][id];
   const lamps=shapes.map(({shape,bounds,rotor},i)=>{
    const cell=el('div','cdt-element-cell'), [x,y,w,h]=bounds;
    Object.assign(cell.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%',right:'auto',bottom:'auto',clipPath:'polygon('+shape+')'});
    cell.style.setProperty('--cdt-offset',(-i*.73)+'s');
    const charge=el('span','cdt-element-charge'), pulse=el('span','cdt-element-pulse');
    const origin=rotor||[x+w/2,y+h/2];
    // Move only the artwork already behind this physical window; the building and frame stay still.
    const material=el('img',rotor?'cdt-element-rotor':'cdt-element-material');material.src=drawing.src;material.alt='';material.draggable=false;
    Object.assign(material.style,{left:(-x/w*100)+'%',top:(-y/h*100)+'%',width:(100/w*100)+'%',height:(100/h*100)+'%',right:'auto',bottom:'auto',transformOrigin:origin[0]+'% '+origin[1]+'%'});
    if(rotor&&slug==='vento'){cell.dataset.rotor='true';ventoRotorArtwork(cell,drawing,bounds,origin);}else{cell.append(material);if(rotor)cell.dataset.rotor='true';}
    cell.append(charge,pulse);overlay.append(cell);return cell;
   });
   pane.append(drawing,overlay);rail.append(pane);return {pane,lamps};
  }
  if(slug==='acqua'){
   const artVariant=el('picture','cdt-hyd-art');
   const portrait=el('source');portrait.media='(max-aspect-ratio:3/4)';
   portrait.srcset=new URL('arte/acqua-'+id+'-verticale.webp',here).href;
   artVariant.append(portrait,im);
   const alignCells=el('div','cdt-hyd-register');
   const picture=el('div','cdt-hyd-picture');
   const shapes=id==='crediti'
    ?['27.5% 27%,36.2% 27%,36.7% 29%,36.7% 52.3%,35.2% 53.6%,28.7% 53.6%,27.2% 52.1%,27.2% 29%',
      '43.6% 27.1%,52.3% 27.1%,52.8% 29%,52.8% 52.3%,51.3% 53.4%,44.6% 53.4%,43% 52%,43% 29%',
      '59.2% 27%,67.9% 27%,68.4% 29%,68.4% 52%,67.1% 53.2%,60.3% 53.2%,58.7% 52%,58.7% 29%',
      '74.9% 27.5%,83.6% 27.5%,84.2% 29.5%,84.2% 52%,82.8% 53.4%,75.8% 53.4%,74.4% 52%,74.4% 29%']
    :['35.4% 57.4%,41.8% 57.4%,27.2% 78%,10.3% 78%',
      '46.1% 57.4%,53.1% 57.4%,52.8% 78%,33.2% 78%',
      '57% 57.4%,64.3% 57.4%,77.4% 78%,57.2% 78%',
      '69.4% 57.4%,76% 57.4%,97.8% 76.6%,97.8% 78%,82.6% 78%'];
   const fluid=fluidLayer(id,shapes);
   alignCells.append(fluid.canvas);picture.append(artVariant,alignCells);pane.append(picture);rail.append(pane);
   return {pane,lamps:[],fluid};
  }
  machine.append(...lamps);pane.append(im,reflected,machine);rail.append(pane);return {pane,lamps};
 });
 const top=el('header','cdt-top'), head=el('h2','',title);
 const back=key('','cgc-exit eclissi-room-return eclissi-room-return-corner',()=>d.close());
 back.innerHTML=svg;back.setAttribute('aria-label','Torna al villaggio');top.append(back,head);
 const section=el('section','cdt-console'), title2=el('h3',''), structure=el('p','cdt-structure');
 const racks=el('div','cdt-rack');racks.setAttribute('role','img');
 if(['acqua','ombra','metallo','ghiaccio','vento','gravita','fuoco','terra'].includes(slug))racks.hidden=true;
 const units=Array.from({length:4},()=>el('span','cdt-module'));racks.append(...units);
 const amount=el('p','cdt-amount'), rate=el('p','cdt-rate'), plan=el('p','cdt-plan'), timer=el('p','cdt-timer');
 const upgrade=key('Migliora il deposito','cdt-button',()=>void begin('start'));
 const speed=key('Accelera','cdt-button',()=>void begin('speed'));
 const max=key('Livello max','cdt-button',()=>{});max.disabled=true;
 if(slug==='acqua')for(const button of [upgrade,speed,max])button.classList.add('jade-key','cgc-button');
 const points=el('p','cdt-pager'), notice=el('p','cdt-notice');notice.setAttribute('role','status');
 section.append(title2,structure,racks,amount,rate,plan,timer,upgrade,speed,max,notice,points);
 d.append(art,top,section);document.body.append(d);
 // Regional technicians reuse accepted whole-body plant animation; this
 // presentation layer never changes the native deposit state or payment.
 void import(new URL('r134-crew.mjs',here).href).then(m=>m.mountRegionalCrews(d,panes.map(x=>x.pane),slug)).catch(error=>{d.dataset.r134CrewError=String(error);console.warn('Tecnici della centrale',error)});
 let index=0, gesture, obs, ticker, flash, previousLevels, previousAudio='';
 const audio=createAudio(d,theme);
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,painted=0;
 function animate(now){
  if(!d.open)return;
  if(now-painted>=30){panes.forEach(({fluid},p)=>{if(p===index)fluid?.render(now);});painted=now;}
  frame=requestAnimationFrame(animate);
 }
 function draw(){
  const s=plant.snapshot(), id=ids[index], r=s.deposits[id], name=id==='crediti'?'Crediti '+element:'Energia '+element;
  const phase=!s.active?'spento':r.remaining?'lavori':r.balance>=r.capacity?'pieno':'produzione';
  d.dataset.phase=phase;d.dataset.chamber=id;
  rail.dataset.index=String(index);
  const levels=ids.map(k=>s.deposits[k].level);
  if(previousLevels&&levels[index]>previousLevels[index]&&previousLevels[index]>0){
   put(notice,'Miglioramento completato · livello '+r.level+'.');
   clearTimeout(flash);d.dataset.installato='';flash=setTimeout(()=>delete d.dataset.installato,2200);audio.finished();requestAnimationFrame(()=>window.EclissiImprovementVeil?.play(racks,'deposito-'+id));
   onUpdate?.();
  }
  previousLevels=levels;
  racks.setAttribute('aria-label',theme[3]+': '+r.level+' moduli installati su 4'+(r.remaining?', installazione in corso':''));
  const updateLamps=(list,deposit)=>list.forEach((v,i)=>{
   v.toggleAttribute('data-alimenta',i<deposit.level);
   v.toggleAttribute('data-innesto',!!deposit.remaining&&i===deposit.level);
  });
  updateLamps(units,r);
  panes.forEach(({pane,lamps,fluid},p)=>{
   const deposit=s.deposits[ids[p]];
   pane.dataset.r134Level=String(deposit.level);
   pane.dataset.r134Build=deposit.remaining&&s.active?String(deposit.level):'';
   pane.dataset.r134Current=String(p===index);
   updateLamps(lamps,deposit);
   if(['ombra','metallo','ghiaccio','vento','gravita','fuoco','terra'].includes(slug))lamps.forEach((v,i)=>{
    const portion=deposit.capacity?Math.max(0,Math.min(1,deposit.balance/(deposit.capacity/4)-i)):0;
    v.style.setProperty('--cdt-fill',String(portion));v.toggleAttribute('data-spento',!s.active);
   });
   if(fluid){
    const fill=deposit.capacity?Math.min(1,deposit.balance/deposit.capacity):0;
    fluid.update({active:s.active,running:s.active&&p===index,level:deposit.level,fill,installing:!!deposit.remaining,reduced:motion.matches});
    if(d.open)fluid.render(performance.now());
   }
  });
  put(title2,'Deposito '+(index===0?'Crediti':'Energia')+' · '+r.level+'/4');
  put(structure,theme[index+1]);
  put(amount,name+' · '+n(r.balance)+' / '+n(r.capacity));
  put(rate,!s.active?'Centrale da ricostruire':r.balance>=r.capacity?'Deposito pieno':n(r.rate)+' / ora'+(id==='crediti'?' · 4 giorni da vuoto':''));
  put(plan,r.nextCapacity?'Capienza '+n(r.capacity)+' → '+n(r.nextCapacity)+' · '+n(r.nextRate)+' / ora':'');
  if(r.remaining){const sec=Math.ceil(r.remaining/1000);put(timer,'Lavori in corso · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'));}
  else put(timer,r.nextMinutes?r.nextCost+' Crediti '+element+' · '+r.nextMinutes+' min':'');
  const q=r.remaining?plant.quoteSpeed(id):null;
  upgrade.hidden=!(s.active&&!r.remaining&&r.nextCost!==null);
  upgrade.setAttribute('aria-label','Migliora '+(id==='crediti'?'deposito Crediti':'deposito Energia'));
  speed.hidden=!q?.ok;
  if(q?.ok)put(speed,'Accelera · '+q.prisms+' Prismi');
  max.hidden=!(s.active&&!r.remaining&&r.nextCost===null);
  put(points,(index+1)+' / 2 · Scorri lateralmente');
  const audioState=id+'-'+phase;if(audioState!==previousAudio){previousAudio=audioState;audio.sync();}
 }
 function change(i){
  if(i<0||i>1||i===index||payment.openNow)return;
  index=i;put(notice,'');draw();
 }
 function quote(id,mode){
  const q=(mode==='speed'?plant.quoteSpeed:plant.quote)(id);
  if(!q.ok)return null;
  if(mode==='speed')return {ok:true,total:[[q.prisms===1?'Prisma':'Prismi',q.prisms]],paid:[],short:[],prisms:q.prisms,revision:q.revision,raw:q,detail:'Completa il miglioramento in corso.'};
  const credits='Crediti '+element;
  return {ok:true,total:[[credits,q.cost]],paid:[[credits,q.credits]],short:[[credits,q.missing]],prisms:q.prisms,revision:q.revision,raw:q,detail:'Livello '+q.from+' → '+(q.from+1)+' · '+q.minutes+' min.'};
 }
 async function begin(mode){
  const id=ids[index];
  const receipt=await payment.open({id:'centrale-'+slug+'-'+mode,title:mode==='speed'?'Accelera il deposito':'Migliora il deposito',
   read:()=>quote(id,mode),valid:()=>d.open&&ids[index]===id,
   onInvalid:()=>{put(notice,'Potenziamento non disponibile.');draw();}});
  if(!receipt||!d.open||ids[index]!==id)return;
  const result=(mode==='speed'?plant.speed:plant.start)(id,receipt);
  put(notice,result.ok?(mode==='speed'?'Miglioramento completato.':'Miglioramento iniziato.'):'Il preventivo è cambiato. Controlla il costo aggiornato.');
  if(result.ok)onUpdate?.();
  draw();
  if(result.ok&&mode==='start'&&d.dataset.phase==='lavori'&&d.dataset.chamber===id)window.__eclissiR84RegionalPhysical?.fire(d,slug,'central-start',.55);
 }
 const clear=()=>{gesture=null;delete rail.dataset.drag;rail.style.removeProperty('--cdt-drag');};
 d.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||e.target.closest('button')||payment.openNow)return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,lock:false};
 });
 d.addEventListener('pointermove',e=>{
  if(e.pointerId!==gesture?.id)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!gesture.lock){
   if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)){clear();return;}
   if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.25)return;
   gesture.lock=true;rail.dataset.drag='';try{d.setPointerCapture(e.pointerId);}catch{}
  }
  const between=index===0?Math.min(0,dx):Math.max(0,dx);
  rail.style.setProperty('--cdt-drag',Math.max(-d.clientWidth,Math.min(d.clientWidth,between))+'px');
 });
 d.addEventListener('pointerup',e=>{
  if(e.pointerId!==gesture?.id)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;clear();
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25)change(index+(dx<0?1:-1));
 });
 d.addEventListener('pointercancel',clear);d.addEventListener('lostpointercapture',clear);
 d.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();d.close();}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();change(index+(e.key==='ArrowLeft'?-1:1));}
 });
 const align=()=>{
  try{
   const frame=window.frameElement,hud=frame?.ownerDocument.querySelector('.pull-home-hud .helios-thread');
   if(!frame||!hud)return;
   const update=()=>d.style.setProperty('--cdt-hud',Math.max(0,hud.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');
   obs=new ResizeObserver(update);obs.observe(hud);obs.observe(frame);update();
  }catch{}
 };
 d.addEventListener('close',()=>{active=null;cancelAnimationFrame(frame);clearInterval(ticker);clearTimeout(flash);obs?.disconnect();audio.close();payment.close();d.remove();onClose?.();},{once:true});
 try{draw();d.showModal();active=d;if(slug==='acqua')frame=requestAnimationFrame(animate);align();ticker=setInterval(draw,750);audio.arm();back.focus({preventScroll:true});return true;}
 catch{audio.close();d.remove();return false;}
}
window.CentraleDepositiTerritori=Object.freeze({open});
})();

