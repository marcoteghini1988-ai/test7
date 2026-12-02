import {TAU,clamp,portion,mix,fade,local,ellipse,halo,stroke,polygon,curve} from './lightCanvasPrimitives.js';
export function meshShell(c,p,progress,tier,fracture=0){
 if(!p||progress<=0)return;
 const w=clamp((p.radius||22)*1.58,29,53),h=w*.70;
 local(c,p,-.09,()=>{
  c.save();c.beginPath();c.ellipse(0,0,w,h,0,0,TAU);c.clip();
  const top=-h+2*h*(1-progress);
  c.beginPath();c.rect(-w,top,w*2,h-top);c.clip();
  const glaze=c.createLinearGradient(-w,-h,w,h);glaze.addColorStop(0,'#5edac261');glaze.addColorStop(.52,'#1f697c15');glaze.addColorStop(1,'#c7ffe65c');
  c.fillStyle=glaze;c.fillRect(-w,-h,2*w,2*h);
  const gap=11-tier*.55;
  for(let i=-9;i<=9;i++)for(const d of [-1,1]){
   const x=i*gap,split=fracture&&Math.abs(i)<3,breakAt=fracture*h*.75;
   if(split){
    curve(c,[x-d*h*.7,-h],[x,-6],[x+d*3,-breakAt],'#dcfff4',1.7);
    curve(c,[x+d*9,breakAt],[x+d*h*.4,h*.58],[x+d*h*.93,h],'#72bdc3',1.4);
   }else curve(c,[x-d*h*.78,-h],[x+d*6,-h*.15],[x+d*h*.77,h],'#96f1e4',1.35);
  }
  if(progress<.97)stroke(c,[[-w,top],[0,top-3],[w,top]],'#effff3',3);
  c.restore();
  c.save();c.globalAlpha*=Math.min(1,progress*2);ellipse(c,0,0,w,h,'#a4fbe0',1.7,0,-Math.PI/2,-Math.PI/2+TAU*progress);c.restore();
 });
}
function precision(c,t,tier){
 const r=28-13*portion(t,0,.37);
 for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;
  ellipse(c,0,0,r,r,'#372a1e',4,0,a-.245,a+.245);
  ellipse(c,0,0,r,r,'#ffec93',2.2,0,a-.245,a+.245);
  stroke(c,[[Math.cos(a)*(r+2),Math.sin(a)*(r+2)],[Math.cos(a)*(r+6),Math.sin(a)*(r+6)]],'#fff4bf',1.6);
 }
 halo(c,0,0,13*(1-.5*t),'255,218,87',.9);
 ellipse(c,0,0,3.8,3.8,'#ffffdf');
}
function petals(c,t,tier){
 const s=15+11*Math.sin(Math.PI*t)+tier,colors=['#9cefff','#fff0ad','#ffaac6'];
 for(let i=0;i<3;i++){
  const a=i*TAU/3+.26;
  c.save();c.rotate(a);c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(8,-9,s*.88,-10,s,0);c.bezierCurveTo(s*.76,6,6,8,0,0);
  c.fillStyle=colors[i]+'88';c.strokeStyle=colors[i];c.lineWidth=2;c.fill();c.stroke();c.restore();
 }
 ellipse(c,0,0,3.7,3.7,'#fffde4');
}
function engravingMark(c,t,tier){
 const w=22+tier*2.6,pts=[[-w,-w*.46],[w,-w*.46],[-w*.1,w*.77],[-w,-w*.46]],progress=clamp(t/.39)*3;
 if(progress>=2.9)polygon(c,pts,'#392622da','#de6a29',1);
 for(let j=0;j<3;j++){
  const k=clamp(progress-j);if(!k)continue;
  const a=pts[j],b=pts[j+1],e=[mix(a[0],b[0],k),mix(a[1],b[1],k)];
  stroke(c,[a,e],'#2d1f24',7.0);stroke(c,[a,e],'#ee8434',4.6);stroke(c,[a,e],'#fff1a7',1.5);
  if(k<1){halo(c,...e,12,'255,161,53',.85);for(let n=0;n<4+tier;n++){
   const h=(t*4+n*.23)%1,angle=-1.85+n*.54;
   stroke(c,[[e[0]+Math.cos(angle)*h*20,e[1]+Math.sin(angle)*h*20],[e[0]+Math.cos(angle)*(h*20+3),e[1]+Math.sin(angle)*(h*20+3)]],'#ffe08a',1.4);
  }}
 }
}
function apertureContact(c,t,tier){
 const k=clamp(t/.58),r=32*(1-k)+2,ang=t*3;
 for(let i=0;i<6+tier;i++){const a=i*TAU/(6+tier)+ang;
  ellipse(c,0,0,r,r*.75,'#724780',5,0,a,a+.44);
  ellipse(c,0,0,r,r*.75,'#f8dafb',2.6,0,a,a+.44);
 }
 if(k>.80){const b=Math.max(.12,1-Math.abs(t-.60)/.41);
  ellipse(c,0,0,20*b,13*b,'#fff6cff0');halo(c,0,0,36*b,'255,230,177',.9);}
}
function solarContact(c,t,tier,scale){
 const r=(26+7*tier)*(.57+.43*Math.sqrt(scale||1)),q=Math.sin(Math.PI*clamp(t/.85));
 halo(c,0,0,r*(.66+q*.75),'255,148,34',.82);
 ellipse(c,0,0,Math.max(1,r*(.87-t*.57)),Math.max(1,r*(.55-t*.45)),'#ffd678cc');
 ellipse(c,0,0,Math.max(1,r*(.62-t*.43)),Math.max(1,r*(.34-t*.25)),'#fffde2');
 for(let i=0;i<6+tier;i++){const a=i*TAU/(6+tier),rr=r*(.55+.47*t);
  curve(c,[Math.cos(a)*rr*.68,Math.sin(a)*rr*.50],[Math.cos(a+.18)*rr,Math.sin(a+.18)*rr*.8],[Math.cos(a+.36)*rr,Math.sin(a+.36)*rr*.8],'#ffce70',2);}
}
function ripple(c,t,tier){
 for(let i=0;i<3;i++){const k=portion(t,i*.11,1);if(k<=0||k>=1)continue;
  const r=8+k*29;c.save();c.globalAlpha*=1-k;ellipse(c,0,0,r*.86,r,'#ffda80',3.2-i*.45,-.48);c.restore();}
}
function splitFacet(c,t,tier){
 const n=4+tier;
 for(let i=0;i<n;i++){const a=i*2.4,r=(5+25*t)*(i%2?.83:1);
  local(c,{x:Math.cos(a)*r,y:Math.sin(a)*r*.69},a+t,()=>polygon(c,[[7,0],[-4,-3],[-1,0],[-5,4]],i%2?'#ddcaff':'#9689df','#f2eaff',1));}
}
function stitch(c,t,tier){
 for(let i=0;i<4+tier;i++){const a=i*TAU/(4+tier),r=(7+10*Math.sin(t*Math.PI));
  curve(c,[0,0],[Math.cos(a-.68)*r*1.6,Math.sin(a-.68)*r],[Math.cos(a)*r,Math.sin(a)*r],'#aeffe1',2);}
}
const contacts={tracking:precision,fan:petals,engraving:engravingMark,aperture:apertureContact,solar:solarContact,reflection:ripple,deflector:splitFacet,weave:stitch};
export function drawContact(c,g,p,time,kind=g.a.kind){
 if(!p||time<0||time>1000)return;
 const u=time/1000;
 local(c,p,0,()=>{c.globalAlpha*=fade(u,.70);contacts[kind]?.(c,u,g.tier,g.solarScale);});
}
