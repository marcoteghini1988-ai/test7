// The painted water is re-sampled only below the boat, never over the quay.
export function mount({app,stage,backdrop,plane}) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=document.createElement('canvas');
  canvas.width=240;canvas.height=120;canvas.dataset.metalloAcqua='true';
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'absolute',left:'68%',top:'85%',width:'32%',height:'15%',
    clipPath:'polygon(21% 0,100% 0,100% 100%,34% 100%)',
    maskImage:'linear-gradient(180deg,transparent 0,#000 22%)',pointerEvents:'none'});
  plane('ambiente').append(canvas);
  const ctx=canvas.getContext('2d',{alpha:true});
  let timer=0,paused=false;
  function paint(){
    if(!ctx||!backdrop.naturalWidth)return;
    const W=backdrop.naturalWidth,H=backdrop.naturalHeight,t=performance.now()/900;
    for(let i=0;i<120;i+=3){
      const offset=Math.sin(i*.22+t)*1.6+Math.sin(i*.08-t*1.1)*.8;
      ctx.drawImage(backdrop,W*.68+offset,H*(.85+i*.15/120),W*.32,H*.15*3/120,0,i,240,3);
    }
  }
  function update(){
    clearInterval(timer);timer=0;
    const go=!paused&&!reduced.matches&&!document.hidden&&app.dataset.scena==='citta'&&!stage.hidden;
    canvas.hidden=!go;
    if(go){paint();timer=setInterval(paint,90);}
  }
  const obs=new MutationObserver(update);
  obs.observe(app,{attributes:true,attributeFilter:['data-scena','hidden']});
  obs.observe(stage,{attributes:true,attributeFilter:['hidden']});
  reduced.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  backdrop.addEventListener('load',update);
  update();
  return {setPaused(x){paused=!!x;update()},destroy(){
    clearInterval(timer);obs.disconnect();reduced.removeEventListener('change',update);
    document.removeEventListener('visibilitychange',update);
    backdrop.removeEventListener('load',update);canvas.remove();
  }};
}
