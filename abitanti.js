/* Three decorative workers with articulated joints and independently animated
 * props. Coordinates are rooted on the reference painting (550 × 979).
 * No hit areas, game state, audio, network assets or layout reads per frame. */
(() => {
 'use strict';
 const NS='http://www.w3.org/2000/svg';
 let nextId=0;
 const mix=(a,b,t)=>a+(b-a)*t, unit=(t)=>Math.max(0,Math.min(1,t));
 const ease=t=>unit(t)**2*(3-2*unit(t));
 const f=n=>Math.round(n*100)/100;
 const node=(name,attrs={})=>{const el=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;};
 const mov=(el,x,y)=>el.setAttribute('transform','translate('+f(x)+' '+f(y)+')');
 const rot=(el,angle,x=0,y=0)=>el.setAttribute('transform','rotate('+f(angle)+' '+f(x)+' '+f(y)+')');
 const paths=(a)=>a.map(f).join(' ');
 // The knee/elbow is placed by two-bone inverse kinematics, choosing the bend side.
 function solve(x,y,tx,ty,l1,l2,bend){
   const dx=tx-x,dy=ty-y,h=Math.max(.001,Math.hypot(dx,dy));
   const d=Math.min(h,l1+l2-.03),along=(d*d+l1*l1-l2*l2)/(2*d);
   const elbow=Math.sqrt(Math.max(0,l1*l1-along*along))*bend;
   return [x+along*dx/h-elbow*dy/h,y+along*dy/h+elbow*dx/h];
 }
 const kit={
   ponte:{dark:'#293237',mid:'#44504b',light:'#7c8a78',trim:'#758371',belt:'#372e2c',hair:'#594a35',skin:'#967b62',boots:'#252c31'},
   casse:{dark:'#3b3028',mid:'#6c5040',light:'#9d7c58',trim:'#a98b63',belt:'#514235',hair:'#302c24',skin:'#9b755c',boots:'#252a2b'},
   officina:{dark:'#26313a',mid:'#415563',light:'#778d91',trim:'#7b8583',belt:'#4a413b',hair:'#423a32',skin:'#94745b',boots:'#26323b'}
 };
 function grad(id,colors){
   return '<linearGradient id="'+id+'" x1="0" x2="1" y1="0" y2=".21" gradientUnits="objectBoundingBox">'+
   '<stop offset="0" stop-color="'+colors[0]+'"/><stop offset=".47" stop-color="'+colors[1]+'"/><stop offset=".68" stop-color="'+colors[2]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient>';
 }
 function limb(group,kind,c,far){
   const coat=kind==='arm',outer=node('path',{fill:'none','stroke-width':coat?8.6:11.2,'stroke-linecap':'round','stroke-linejoin':'round',stroke:c.dark,opacity:.88});
   const upper=node('path',{fill:'none','stroke-width':coat?7.8:10.1,'stroke-linecap':'round',stroke:far?c.dark:c.mid});
   const bottom=node('path',{fill:'none','stroke-width':coat?6.6:8,'stroke-linecap':'round',stroke:far?c.dark:c.mid});
   const glint=node('path',{fill:'none','stroke-width':coat?1.1:1.55,'stroke-linecap':'round',stroke:c.light,opacity:far?.36:.74});
   const tip=coat?node('ellipse',{rx:3.2,ry:4.15,fill:c.skin,stroke:'#302a23','stroke-width':.85}):node('path',{d:'M-4 -5 Q-2 -8 3 -6 L5 -3 8 -1.5 8 1.15 -5 1.15 Z',fill:c.boots,stroke:'#171c21','stroke-width':1.3});
   group.append(outer,upper,bottom,glint,tip);
   return (p0,p1,p2,angle=0)=>{
     const [a,b]=p0,[d,e]=p1,[x,y]=p2;
     outer.setAttribute('d','M'+paths([a,b])+' L'+paths([d,e])+' L'+paths([x,y]));
     upper.setAttribute('d','M'+paths([a,b])+' L'+paths([d,e]));
     bottom.setAttribute('d','M'+paths([d,e])+' L'+paths([x,y]));
     glint.setAttribute('d','M'+paths([a+1.6,b+1.6])+' L'+paths([d+1.55,e+1.4])+' L'+paths([x+1.55,y-1.6]));
     tip.setAttribute('transform','translate('+f(x)+' '+f(y)+') rotate('+f(angle)+')');
   };
 }
 function crate(isTool=false){
   const p=node('g');
   p.innerHTML=isTool?'<path d="M-13 3L-9-9 12-9 17-3 15 3Z" fill="#27353d" stroke="#1b2128" stroke-width="2"/><path d="M-9-9L-4-13 9-13 12-9ZM-8-4H12V0H-8Z" fill="#657477"/><path d="M0-12v-5h6v5M-6-4v4m13-4v4" fill="none" stroke="#bc9e72" stroke-width="1.5"/>'
   :'<path d="M-17-13-10-19 18-19 22-13 18 7-16 7Z" fill="#59412f" stroke="#3c3028" stroke-width="1.3"/><path d="m-14-12 30 1L16 6h-31Z" fill="#796043"/><path d="m-16-13 7-5 25 0 3 6Z" fill="#9c7d52"/><path d="M-15-6h31m-31 6h31" stroke="#392d24" opacity=".8"/><path d="M-11-13v19m24-19v19" stroke="#b48e63" stroke-width="2.3" opacity=".8"/><path d="M-13-14q-3-7 1-7m31 8q5-6 2-8" fill="none" stroke="#bd9b73" stroke-width="1.2"/>';
   return p;
 }
 function lantern(glow){
   const el=node('g');
   el.innerHTML='<ellipse cx="0" cy="5" rx="19" ry="17" fill="url(#'+glow+')" opacity=".77"/>'+
     '<path d="M-3.6-2V-5Q0-8 3-5L4-2" stroke="#353027" stroke-width="1.9" fill="none"/>'+
     '<path d="M-7 0-5-3 5-3 7 0 6 11-6 11Z" fill="#383024" stroke="#221e1b" stroke-width="1.2"/>'+
     '<path d="M-4 0H4L3.8 9H-4Z" fill="#ecb466"/>'+
     '<path d="M-1.5 8q-1.5-2 2-6 3.2 4.1 1 6Z" fill="#ffdfa1"/>'+
     '<path d="M-7 9h14m-7-10v11" stroke="#594432" stroke-width="1.3"/>';
   return el;
 }
 function actor(svg,defs,name){
   const id='fulmine-abitante-'+ (++nextId), c=kit[name];
   defs.insertAdjacentHTML('beforeend',grad(id,[c.dark,c.mid,c.light]));
   const root=node('g',{'data-abitante':name});
   const shadow=node('ellipse',{cx:3,cy:-.35,rx:22,ry:5.7,fill:'url(#fulmine-ombra-'+svg.dataset.id+')'});
   const figure=node('g'),backLeg=node('g'),frontLeg=node('g'),rearArm=node('g'),body=node('g'),face=node('g'),nearArm=node('g'),props=node('g'),upper=node('g');
   root.append(shadow,figure);figure.append(backLeg,frontLeg,upper);upper.append(rearArm,body,face,props,nearArm);
   svg.append(root);
   body.innerHTML='<path d="M-6-79Q-18-77-22-70L-19-60-15-57-14-37-17-32Q-9-27 4-29L16-33 13-54 16-62 19-69 14-74 7-78Z" fill="url(#'+id+')" stroke="'+c.dark+'" stroke-width="1.15"/>'+
   '<path d="M-8-75-2-65 6-76 9-75 4-64 4-41 1-39-2-49-2-63-11-75Z" fill="'+c.trim+'" opacity=".65"/>'+
   '<path d="M-12-52l8 1-1 6-7 1Zm18 1 8-2 1 6-7 1Z" fill="'+c.dark+'" opacity=".7"/>'+
   '<path d="M-16-39-4-36 13-39 14-35-4-31-16-35Z" fill="'+c.belt+'"/>'+
   '<path d="M-6-35H0V-33H-6Z" fill="#be9c72"/>'+
   '<path d="M-19-67q.8-7 10-8m19 21 3 11" fill="none" stroke="'+c.light+'" stroke-width="1.45" opacity=".65"/>'+
   '<path d="M-17-49q-1 9-.5 17l-5 1 1-10Z" fill="'+c.dark+'" stroke="#2b2a25" stroke-width="1"/>';
   face.insertAdjacentHTML('beforeend','<path d="m-6-81-1 5 4 2h10l2-4-2-7Z" fill="'+c.skin+'"/>'+
   '<path d="M-9-93Q-7-102 3-101 12-98 13-92l1 5-3 5-5 3-9-1-6-5Z" fill="'+c.hair+'" stroke="'+c.dark+'" stroke-width="1.2"/>'+
   '<path d="M-4-93Q0-97 8-94l4 4 2 3-3 1-.7 4-5 2-6-2-4-5Z" fill="'+c.skin+'"/>'+
   '<path d="M-3-98q8-3 14 4M2-79l5 1" stroke="'+c.light+'" opacity=".85" stroke-width="1.4" fill="none"/>'+
   '<path d="M-9-92Q-10-99-2-101q9-2 14 6-4-.4-7 1-7-1-10 3Z" fill="'+c.mid+'" stroke="'+c.dark+'" stroke-width="1.2"/>'+
   '<path d="M8-88h2m-5 6 4-.5" stroke="#3d3228" stroke-width="1.1" opacity=".9"/>');
   const setLeg=[limb(backLeg,'leg',c,true),limb(frontLeg,'leg',c,false)];
   const setArm=[limb(rearArm,'arm',c,true),limb(nearArm,'arm',c,false)];
   function pose({x,y,scale,turn=1,lean=0,hip=0,stepA=[-9,-.6],stepB=[9,-.2],handA=[-16,-38],handB=[18,-41],head=0,prop=null,back=false}){
     const n=scale*turn;
     root.setAttribute('transform','translate('+f(x)+' '+f(y)+') scale('+scale.toFixed(4)+')');
     figure.setAttribute('transform','scale('+(n<0?'-1':'1')+' 1)');
     mov(upper,0,hip);rot(body,lean,0,-36);
     const rad=lean*Math.PI/180;
     const bend=(x0,y0)=>[x0*Math.cos(rad)-(y0+36)*Math.sin(rad),x0*Math.sin(rad)+(y0+36)*Math.cos(rad)-36];
     const h=bend(0,-79);
     face.setAttribute('transform','translate('+f(h[0])+' '+f(h[1]+79)+') rotate('+f(head+lean*.42)+' 0 -87)');
     face.style.opacity=back?.87:1;
     const legs=[stepA,stepB],hands=[handA,handB];
     for(let i=0;i<2;i++){
       const side=i===0?-1:1;
       const start=[side*8,-37+hip], foot=legs[i];
       setLeg[i](start,solve(...start,...foot,20.5,20.5,-side*.82),foot,i===0?-8:3);
       const shoulder=bend(side*15.8,i===0?-69.5:-68.5), hand=hands[i];
       setArm[i](shoulder,solve(...shoulder,...hand,17,17,i===0?-1:1),hand,i===0?-24:18);
     }
     if(prop)prop(props);
   }
   return {root,props,pose};
 }
 function create(container){
   if(!container?.append) return null;
   const media=matchMedia('(prefers-reduced-motion: reduce)');
   const svg=node('svg',{viewBox:'0 0 550 979',preserveAspectRatio:'none','aria-hidden':'true',focusable:'false'});
   svg.style.cssText='display:block;width:100%;height:100%;overflow:hidden;pointer-events:none';
   container.setAttribute('aria-hidden','true');
   if(getComputedStyle(container).position==='static') Object.assign(container.style,{position:'absolute',inset:'0',pointerEvents:'none'});
   else container.style.pointerEvents='none';
   svg.dataset.id=String(++nextId);
   const defs=node('defs');
   const glowId='fulmine-lampada-'+svg.dataset.id;
   defs.innerHTML='<radialGradient id="fulmine-ombra-'+svg.dataset.id+'"><stop stop-color="#131a20" stop-opacity=".76"/><stop offset=".61" stop-color="#14191c" stop-opacity=".36"/><stop offset="1" stop-color="#161c22" stop-opacity="0"/></radialGradient>'+
   '<radialGradient id="'+glowId+'"><stop stop-color="#eab470" stop-opacity=".56"/><stop offset="1" stop-color="#e5a056" stop-opacity="0"/></radialGradient>';
   svg.append(defs);
   // Upper worker: opens the small tool case and tunes a copper contact on the curb.
   const tech=actor(svg,defs,'officina'), tools=crate(true), probe=node('path',{d:'M-3 0L6 -3 11-3',stroke:'#c19d66','stroke-width':1.9,'stroke-linecap':'round',fill:'none'});
   tools.setAttribute('transform','translate(288 275.7) scale(.248)');
   svg.insertBefore(tools,tech.root);tech.props.append(probe);
   // Bridge entrance: the lamplighter wipes and inspects a lantern, both feet planted.
   const keeper=actor(svg,defs,'ponte'), light=lantern(glowId);
   keeper.props.append(light);
   // Lower approach: a porter carries a crate and sets it down at each stop.
   const courier=actor(svg,defs,'casse'), box=crate();
   courier.props.append(box);
   container.append(svg);
   const app=container.closest('[data-scena]');
   let raf=0,prev=0,age=0,disposed=false;
   const cycle=(t,length)=>((t%length)+length)%length;
   function draw(t){
     let a=cycle(t+2.7,8.2);
     const gather=ease((a-.6)/1.15)-ease((a-5.8)/1);
     const tap=(ease((a-2.0)/.4)-ease((a-5.0)/.6))*Math.sin(a*12.7);
     const hx=18+11*gather,hy=-41+9*gather+3.6*tap;
     tech.pose({x:279,y:277,scale:.254,lean:3+29*gather,hip:7*gather,head:5+19*gather,handA:[10+12*gather,-47+15*gather],handB:[hx,hy],
       prop:()=>probe.setAttribute('transform','translate('+f(hx)+' '+f(hy)+') rotate('+f(-30+tap*13)+')')});
     a=cycle(t+.1,10.8);
     const raise=ease((a-.8)/1.5)-ease((a-7.6)/1.5);
     const wipe=(ease((a-3.0)/.65)-ease((a-6.7)/.6));
     const h1=[20+11*raise,-39-22*raise],h2=[-13+37*wipe,-38-18*wipe+3.3*wipe*Math.sin(a*13.8)];
     keeper.pose({x:276,y:754,scale:.307,lean:2+10*raise,hip:1.7*raise,head:6*raise,handA:h2,handB:h1,
       prop:()=>light.setAttribute('transform','translate('+f(h1[0])+' '+f(h1[1]+3)+') rotate('+f(3.2*Math.sin(a*3.1)*raise)+')')});
     a=cycle(t+1.4,19.5);
     const down=a>=9.75;
     const half=a-(down?9.75:0);
     const lifting=ease(half/1.3)-ease((half-7.65)/1.4);
     const moving=ease((half-1.35)/.50)-ease((half-7.05)/.60);
     const progress=unit((half-1.55)/5.85);
     const walk=down?1-progress:progress;
     const q=(half-1.53)*1.59, phase=q*2*Math.PI;
     const stride=Math.sin(phase)*moving, side=down?1:-1;
     const footA=[-8+4.4*stride,-2-8*Math.max(0,Math.cos(phase))*moving+3*stride*side];
     const footB=[8-4.4*stride,-2-8*Math.max(0,-Math.cos(phase))*moving-3*stride*side];
     const px=mix(213,238,walk),py=mix(932,841,walk);
     const kneel=11.2*(1-lifting);
     const bx=15+(1-lifting)*2,by=-44+24*(1-lifting)+1.4*stride;
     courier.pose({x:px,y:py,scale:mix(.36,.312,walk),turn:side,lean:leanFor(moving,lifting),hip:kneel-.9*Math.abs(stride),back:!down,
       stepA:footA,stepB:footB,handA:[-11,by+2],handB:[bx,by],
       prop:()=>box.setAttribute('transform','translate('+f(2+1.3*stride)+' '+f(by+9)+') rotate('+f(3.5*stride)+')')});
   }
   function leanFor(moving,load){return 6.5*moving+18*(1-load);}
   function visible(){return !disposed&&!document.hidden&&(!app||app.dataset.scena==='citta');}
   function tick(now){
     raf=0;if(!visible()||media.matches)return;
     if(!prev||now-prev>=30){
       if(prev)age+=Math.min(.10,(now-prev)/1000);
       prev=now;draw(age);
     }
     raf=requestAnimationFrame(tick);
   }
   function refresh(){
     container.hidden=app?.dataset.scena?app.dataset.scena!=='citta':false;
     if(visible()&&!media.matches){
       if(!raf)raf=requestAnimationFrame(tick);
     }else{
       cancelAnimationFrame(raf);raf=0;prev=0;
       if(visible())draw(0);
     }
   }
   const observer=app?new MutationObserver(refresh):null;
   observer?.observe(app,{attributes:true,attributeFilter:['data-scena']});
   document.addEventListener('visibilitychange',refresh);media.addEventListener('change',refresh);
   draw(0);refresh();
   return {draw,destroy(){disposed=true;cancelAnimationFrame(raf);observer?.disconnect();document.removeEventListener('visibilitychange',refresh);media.removeEventListener('change',refresh);svg.remove();}};
 }
 globalThis.FulmineAbitanti={create};
})();
