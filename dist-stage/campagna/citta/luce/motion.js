// Coordinate system of each original volume. Inserts follow the same depth
// transform as the adjacent image, before the layers that occlude the glass.
let serial = 0;
const panes = [
  'M24 250V181Q30 161 38 175V250Z M55 251V173Q61 163 68 171V251Z M87 251V171Q93 163 100 170V251Z',
  'M138 196V156Q140 141 154 137V192Z M157 191V135Q168 131 178 135V191Z M182 192V136Q194 142 198 154V202Z',
  'M242 250V170Q251 147 263 166V250Z M275 249V162Q286 146 296 161V249Z M314 248V158Q321 146 327 159V248Z'
].join(' ');
const triangles = 'M149 65L157 79H141Z M126 114L133 129H119Z M172 114L180 129H165Z';
const lamps = [
  ['faro','M122 47L131 42V90L122 93Z M136 42Q151 38 164 42V89H136Z M169 43L175 47V91L169 89Z',118,179],
  ['ponente','M58 78L65 75V112H58Z M70 74H92V112H70Z M96 76L101 80V112H96Z',55,103],
  ['levante','M201 134H206V155H201Z M210 132H222V155H210Z M225 134H228V156H225Z',199,230]
];
function svg(tag,attrs) {
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  return el;
}
export function mount({app,stage,getCentralLevel,weather}) {
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const uid='luce-vetro-'+(++serial);
  const style=document.createElement('style');
  style.textContent='.'+uid+'{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;transition:transform .28s ease}.edificio[aria-pressed=true] .'+uid+'{transform:translate(calc(var(--quota) * -2.15cqw),calc(var(--quota) * 1.05cqw))}';
  document.head.append(style);
  const tracks=new Map();
  let paused=false,visible=true,dead=false,index=0;
  function attach(body,part,view,d,start,end,width,period,phase,alpha,cool=false){
    const source=body.querySelector('img[src*="-'+part+'-"]');
    if(!source)return;
    const id=uid+'-'+(++index);
    const root=svg('svg',{viewBox:'0 0 '+view,class:uid,'aria-hidden':true,focusable:false,preserveAspectRatio:'none'});
    root.style.setProperty('--quota',source.style.getPropertyValue('--quota'));
    const defs=svg('defs',{}),clip=svg('clipPath',{id}),grad=svg('linearGradient',{id:id+'g'});
    clip.append(svg('path',{d}));
    const tint=cool?'#88ebff':'#ffdf98';
    for(const [offset,a] of [[0,0],[.28,.34],[.44,.56],[.51,1],[.59,.74],[.72,.23],[.85,.18],[1,0]])
      grad.append(svg('stop',{offset,'stop-color':a>.7?'#fffef2':tint,'stop-opacity':a*alpha}));
    defs.append(clip,grad);
    const plane=svg('g',{'clip-path':'url(#'+id+')'});
    const band=svg('g',{});
    band.append(svg('rect',{x:-width/2,y:-155,width,height:310,transform:'translate(0 '+(part==='atrio'?186:95)+') skewX('+(part==='atrio'?-17:cool?-26:-5)+')',fill:'url(#'+id+'g)'}));
    plane.append(band);root.append(defs,plane);source.after(root);
    const sweep=band.animate([{transform:'translateX('+(start-width*.74)+'px)'},{transform:'translateX('+(end+width*.74)+'px)'}],
      {duration:period,iterations:Infinity,delay:-phase,easing:'cubic-bezier(.38,.23,.69,.83)'});
    tracks.set(root,sweep);
  }
  function sync(){
    if(dead)return;
    const stop=paused||media.matches||!visible||document.hidden||stage.hidden||app.hidden||app.dataset.scena!=='citta'||!stage.isConnected;
    for(const [root,a] of tracks){
      if(!stage.contains(root)){a.cancel();tracks.delete(root);continue;}
      root.style.visibility=media.matches?'hidden':'';
      const power=weather.stable()?.30:1;a.playbackRate=.46+.64*power;root.style.opacity=String(.46+.54*power);
      if(stop && a.playState!=='paused')a.pause();
      if(!stop && a.playState==='paused')a.play();
    }
  }
  const seen=new WeakSet();
  function bind(){
    for(const type of ['landmark','locks','production']){
      const node=stage.querySelector('[data-edificio="'+type+'"]');
      const body=node?.querySelector('.volume-corpo');
      if(!body||seen.has(body))continue;
      seen.add(body);
      if(type==='landmark')attach(body,'atrio','389 293',panes,13,345,116,6640,2190,node.dataset.volume==='ruin'?.72:.86);
      if(type==='locks')attach(body,'chiavi','255 175',triangles,111,184,52,4870,3750,.95,true);
      if(type==='production'){
        const level=node.dataset.volume==='ruin'?0:Number(node.dataset.volume||getCentralLevel());
        lamps.slice(0,level).forEach(([p,d,x,x2],i)=>attach(body,p,'252 277',d,x,x2,(x2-x)*.92,5280,1920-i*650,.87));
      }
    }
    sync();
  }
  const structure=new MutationObserver(bind);
  structure.observe(stage,{childList:true,subtree:true});
  const visibility=new MutationObserver(sync);
  for(const n of [stage,app])visibility.observe(n,{attributes:true,attributeFilter:['hidden','data-scena','data-r86-weather']});
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});
  io.observe(stage);
  media.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  bind();
  const shimmer=setInterval(()=>{if(paused||dead||!visible||media.matches||stage.hidden)return;for(const [root,a] of tracks){const t=a.effect?.getComputedTiming()?.progress;if(t>.46&&t<.55){weather.cue('glass',weather.strength());break;}}},140);
  return {setPaused(value){paused=!!value;sync()},destroy(){
    dead=true;clearInterval(shimmer);structure.disconnect();visibility.disconnect();io.disconnect();
    media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);
    for(const [root,a] of tracks){a.cancel();root.remove()}
    tracks.clear();style.remove();
  }};
}
