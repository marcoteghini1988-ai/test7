// Voltèra: station belongs to one native scene; motion stays at the workbench.
const stationsFixed={
 'serrature':{layout:[.69,.67,.193],post:[.25,-.85,.85],visible:d=>d.getAttribute('data-stanza')==='centro'&&!d.querySelector('.f1-world[data-sala=centro][data-fase=apertura],.f1-world[data-sala=centro][data-fase=salita]'),anchor:d=>d.querySelector('.f1-world[data-sala=centro] .f1-plate'),pan:'.f1-stage'},
 'decisioni':{layout:[.44,.635,.217],post:[.235,-.67,.67],visible:d=>!d.querySelector('.fd-panel:not([hidden])'),anchor:d=>d.querySelector('.fd-world')},
 'shop':{layout:[.275,.82,.22],post:[.20,-.81,.81],visible:d=>!!d.querySelector('.market-room[data-page=""] .market-walk[data-stop=packs]'),anchor:d=>d.querySelector('.market-walk'),pan:'.market-walk'},
 'arena':{layout:[.24,.61,.112],post:[.24,-.60,.60],visible:d=>d.getAttribute('data-opponent')==='9'&&d.getAttribute('data-fase')==='aperta'&&!d.querySelector('.fa-rules:not([hidden])'),anchor:d=>d.querySelector('.fa-panorama'),pan:'.fa-panorama'},
};
function contactFor(id,wrap,host,doc,character,work){
 const config=stationsFixed[id];if(!config)return;
 const station=el(doc,'div','vt-work-station');station.setAttribute('aria-hidden','true');
 const prop=el(doc,'img','');prop.alt='';prop.src=abs('arte/postazione-'+id+'.webp');station.append(prop);
 wrap.dataset.operator=id;wrap.append(station);
 const body=work.cloneNode();body.className='vt-work-body';const upper=work.cloneNode();upper.className='vt-work-upper';character.append(body,upper);
 let observer,drag=false,start=0,pointer=null,timer;
 const frame=doc.defaultView;
 function visibility(){
  const show=config.visible(host)&&!drag;
  if(show===wrap.hidden)wrap.hidden=!show;
 }
 function watch(layout){
  observer=new frame.MutationObserver(layout);
  observer.observe(host,{subtree:true,attributes:true,childList:true,attributeFilter:['data-stanza','data-opponent','data-fase','data-stop','data-page','hidden']});
  if(config.pan){
   host.addEventListener('pointerdown',down,true);
   host.addEventListener('pointermove',move,{passive:true,capture:true});
   host.addEventListener('pointerup',up,true);host.addEventListener('pointercancel',up,true);
  }
  function down(e){if(!e.isPrimary||!e.target.closest(config.pan))return;pointer=e.pointerId;start=e.clientX;}
  function move(e){if(pointer===e.pointerId&&Math.abs(start-e.clientX)>12){drag=true;visibility();}}
  function up(e){if(pointer!==e.pointerId)return;pointer=null;if(!drag)return;
   frame.clearTimeout(timer);timer=frame.setTimeout(()=>{drag=false;layout();},410);
  }
  observersClean=()=>{host.removeEventListener('pointerdown',down,true);host.removeEventListener('pointermove',move,true);host.removeEventListener('pointerup',up,true);host.removeEventListener('pointercancel',up,true);};
 }
 let observersClean=()=>{};
 return {layout:config.layout,anchor:()=>config.anchor(host),visibility,watch,size(h){
  const [x,y,scale]=config.post;
  wrap.style.setProperty('--tool-h',h*scale+'px');
  wrap.style.setProperty('--station-x',h*x+'px');
  wrap.style.setProperty('--station-y',h*y+'px');
 },clean(){observer?.disconnect();observersClean();frame.clearTimeout(timer);}};
}
