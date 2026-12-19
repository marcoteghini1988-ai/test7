import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';

export function machineRectInBay(stage,img,w,h,position='center bottom'){
 if(!(stage.width>0&&stage.height>0&&img.width>0&&img.height>0&&w>0&&h>0))return null;
 const fit=Math.min(img.width/w,img.height/h), iw=fit*w, ih=fit*h;
 const dx=(img.width-iw)/2, dy=(img.height-ih)*(position.includes('bottom')||/100%$/.test(position)?1:.5);
 return {x:(img.left+dx-stage.left)*1024/stage.width,y:(img.top+dy-stage.top)*1536/stage.height,w:iw*1024/stage.width,h:ih*1536/stage.height};
}
export function servicingPose(side,b,fraction,calm=false){
 const t=Math.max(0,Math.min(1,fraction)), right=side==='mother', axis=right?1:-1;
 const {x,y,w,h}=b, floor=Math.min(1370,y+h+Math.min(95,h*.23));
 const base={x:right?Math.min(832,x+w+120):Math.max(192,x-120),y:floor-93};
 const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
 const a=calm?1:t<.23?ease(t/.23):t>.82?ease((1-t)/.18):1;
 const k=calm?.52:Math.max(0,Math.min(1,(t-.23)/.59));
 const target=right?{x:x+w*(.64+.16*k),y:y+h*(.38+.08*Math.sin(k*Math.PI))}:{x:x+w*(.18+.15*k),y:y+h*(.36+.2*k)};
 const park={x:base.x-61*axis,y:base.y-142};
 const tip={x:park.x+(target.x-park.x)*a,y:park.y+(target.y-park.y)*a};
 const elbow={x:base.x+.46*(tip.x-base.x)+axis*16,y:Math.min(tip.y,base.y)-78-17*a};
 return {base,floor,elbow,tip,axis, a, contact:calm||t>=.23&&t<=.82};
}
function installFulmineTools(){
 const svgNS='http://www.w3.org/2000/svg', inventory=new Map(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,work=null;
 function build(cell,side){
  const stage=cell.querySelector('.bay-hauler');if(!stage)return null;
  const el=document.createElementNS(svgNS,'svg');el.classList.add('fulmine-mechanics');el.dataset.side=side;
  el.setAttribute('viewBox','0 0 1024 1536');el.setAttribute('preserveAspectRatio','none');el.setAttribute('aria-hidden','true');el.setAttribute('focusable','false');
  el.innerHTML=[
   '<defs><linearGradient id="metal-'+side+'" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#9c8b65"/><stop offset=".28" stop-color="#595140"/><stop offset=".76" stop-color="#34312b"/><stop offset="1" stop-color="#6f6658"/></linearGradient></defs>',
   '<ellipse data-part="shadow" class="mf-shadow" rx="70" ry="15"/>',
   '<g data-part="base"><path class="mf-frame" d="M-59 83-42 51-33 31-23 29-20-18 20-18 23 29 33 31 42 51 59 83 63 94H-63Z"/><path class="mf-face" d="M-46 81-34 51-14 40-12 9H12L14 40 34 51 46 81Z"/><path class="mf-wear" d="M-28 67-35 77M-14 66-21 77M0 66-7 77M14 66 7 77M28 66 21 77"/><path class="mf-detail" d="M-17 15H17M-32 49H32"/><circle class="mf-bolt" r="13"/><circle class="mf-axle" r="6"/></g>',
   '<path data-part="first" class="mf-arm"/><path data-part="second" class="mf-arm"/><path data-part="inner1" class="mf-arm-inner"/><path data-part="inner2" class="mf-arm-inner"/><path data-part="piston" class="mf-piston"/><path data-part="guide" class="mf-guide"/>',
   '<g data-part="elbow"><circle class="mf-bolt" r="17"/><circle class="mf-axle" r="7"/></g>',
   '<g data-part="head"><path class="mf-frame" d="M-38-23H-14V-14H-5L0-9V9L-5 14H-14V23H-38Z"/><path class="mf-face" d="M-33-15H-20V15H-33Z"/><path class="mf-detail" d="M-25-10V10M-16-9V9"/></g>',
   '<g data-part="contact" class="mf-contact"><path class="mf-sparks" d="M2-3 15-7M2 3 12 10M5 0 22 1"/><circle class="mf-point" r="4"/></g>'
  ].join('');
  stage.append(el);return {el,stage,p:Object.fromEntries([...el.querySelectorAll('[data-part]')].map(e=>[e.dataset.part,e]))};
 }
 const set=(e,a,v)=>e.setAttribute(a,v), pose=p=>'translate('+p.x+' '+p.y+')', line=(a,b)=>'M'+a.x+' '+a.y+' L'+b.x+' '+b.y;
 function hide(){for(const v of inventory.values())v.el.removeAttribute('data-on');}
 function tick(){
  frame=0;
  if(!work||document.hidden){hide();return;}
  const {cell,side,button,due,total}=work;
  if(cell.dataset.energized!=='true'||cell.getAttribute('aria-hidden')==='true'||button.dataset.empty==='true'||Date.now()>=due){hide();return;}
  let o=inventory.get(cell);if(!o){o=build(cell,side);if(!o)return;inventory.set(cell,o);}
  const img=button.querySelector('img'), b=machineRectInBay(o.stage.getBoundingClientRect(),img.getBoundingClientRect(),img.naturalWidth,img.naturalHeight,getComputedStyle(img).objectPosition);
  if(!b){o.el.removeAttribute('data-on');frame=requestAnimationFrame(tick);return;}
  const v=servicingPose(side,b,(Date.now()-due+total)/total,reduced.matches),p=o.p, a=line(v.base,v.elbow),z=line(v.elbow,v.tip);
  set(o.el,'data-on','true');set(o.el,'data-contact',String(v.contact));
  set(p.base,'transform',pose(v.base));set(p.shadow,'transform',pose({x:v.base.x,y:v.floor}));set(p.elbow,'transform',pose(v.elbow));
  [p.first,p.inner1].forEach(e=>set(e,'d',a));[p.second,p.inner2].forEach(e=>set(e,'d',z));
  set(p.piston,'d',line({x:v.base.x+v.axis*16,y:v.base.y+5},{x:v.elbow.x+v.axis*20,y:v.elbow.y+16}));
  set(p.guide,'d',line({x:v.elbow.x+v.axis*13,y:v.elbow.y+17},{x:v.tip.x+v.axis*12,y:v.tip.y+15}));
  const angle=Math.atan2(v.tip.y-v.elbow.y,v.tip.x-v.elbow.x)*180/Math.PI;
  set(p.head,'transform',pose(v.tip)+' rotate('+angle+')');set(p.contact,'transform',pose(v.tip)+' rotate('+angle+')');
  if(!reduced.matches)frame=requestAnimationFrame(tick);
 }
 function sync(city,cell,side,button,state,due,total){
  if(city!=='fulmine'||state!=='working'||!Number.isFinite(due)||!Number.isFinite(total)||total<=0){
   work=null;if(frame){cancelAnimationFrame(frame);frame=0;}hide();return;
  }
  if(work?.cell!==cell)hide();
  work={cell,side,button,due,total};if(!frame)frame=requestAnimationFrame(tick);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;hide()}else if(work&&!frame)frame=requestAnimationFrame(tick)});
 return sync;
}

const css = `
.fulmine-mechanics{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:hidden;visibility:hidden}
.fulmine-mechanics[data-on=true]{visibility:visible}
.fulmine-mechanics path{stroke-linecap:round;stroke-linejoin:round}
.fulmine-mechanics .mf-shadow{fill:#130e0b;opacity:.53;filter:blur(7px)}
.fulmine-mechanics .mf-frame{stroke:#271d12;stroke-width:2.5}
.fulmine-mechanics[data-side=mother] .mf-frame{fill:url(#metal-mother)}
.fulmine-mechanics[data-side=support] .mf-frame{fill:url(#metal-support)}
.fulmine-mechanics .mf-face{fill:#796e58;stroke:#a09576;stroke-width:1.55}
.fulmine-mechanics .mf-wear{fill:none;stroke:#c3a04d;stroke-width:5.2}
.fulmine-mechanics .mf-detail{fill:none;stroke:#bfb9aa;stroke-width:2.1;opacity:.7}
.fulmine-mechanics .mf-arm{fill:none;stroke:#3a312b;stroke-width:27}
.fulmine-mechanics .mf-arm-inner{fill:none;stroke:#776c57;stroke-width:16}
.fulmine-mechanics[data-side=support] .mf-arm-inner{stroke:#6d766c;stroke-width:15}
.fulmine-mechanics .mf-piston{fill:none;stroke:#b8ae98;stroke-width:6.5}
.fulmine-mechanics .mf-guide{fill:none;stroke:#85755c;stroke-width:4}
.fulmine-mechanics .mf-bolt{fill:#4a4234;stroke:#b2a183;stroke-width:3}
.fulmine-mechanics .mf-axle{fill:#b0a58e;stroke:#241e16;stroke-width:2}
.fulmine-mechanics .mf-contact{opacity:0}
.fulmine-mechanics[data-contact=true] .mf-contact{opacity:1}
.fulmine-mechanics .mf-sparks{fill:none;stroke:#ffe3a3;stroke-width:2.3;stroke-dasharray:3 2;filter:drop-shadow(0 0 3px #f4a66f)}
.fulmine-mechanics .mf-point{fill:#fff0d3;filter:drop-shadow(0 0 4px #f3bb84)}
.fulmine-mechanics[data-side=support] .mf-sparks{display:none}
.fulmine-mechanics[data-side=support] .mf-point{fill:#b9e8d2;filter:none}
@media(prefers-reduced-motion:no-preference){.fulmine-mechanics[data-side=mother][data-contact=true] .mf-sparks{animation:fulmine-contact-sparks .48s ease-out infinite}}
@keyframes fulmine-contact-sparks{0%,100%{opacity:0}34%{opacity:.9}68%{opacity:.35}}
`;
export function integrate(html){
 const marker=' syncAudio(p,job,t);', setup='const $=id=>document.getElementById(id);';
 if(!html.includes(marker)||!html.includes(setup)||!html.includes('</style>')||html.includes('const syncFulmineMechanics='))throw Error('Missing/duplicate exact workshop markers');
 const compiled=[machineRectInBay,servicingPose,installFulmineTools].map(fn=>fn.toString()).join('\n');
 return html.replace('</style>',css+'</style>')
  .replace(setup,setup+'\n'+compiled+'\nconst syncFulmineMechanics=installFulmineTools();')
  .replace(marker," syncFulmineMechanics(id,$(active+'Cell'),active,$(active+'Machine'),p,job.due,jobs(active)[job.job]?.ms);\n"+marker)
  .replace(" inside=false;expanded=false;gesture=null;"," inside=false;expanded=false;gesture=null;syncFulmineMechanics(null);");
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const target=resolve(process.argv[2]||'.');
 if(!/stag|collaud/i.test(basename(target)))throw Error('Use staging output only');
 const file=join(target,'collaudo/officine/index.html');
 await writeFile(file,integrate(await readFile(file,'utf8')));
 console.log('Fulmine workshop mechanical servicing mounted in both bays.');
}
