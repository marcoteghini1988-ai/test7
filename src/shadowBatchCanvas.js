const TAU=Math.PI*2;
const clamp=n=>Math.min(1,Math.max(0,n));
const random=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
const tones=['#b5b4ce','#d7a47c','#bddbee','#e7c7ff'];
const ink='#100c1d';
function oval(c,x,y,rx,ry,fill,angle=0,stroke='',lw=1){
 c.beginPath();c.ellipse(x,y,Math.max(.05,rx),Math.max(.05,ry),angle,0,TAU);
 if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
}
function line(c,points,color,width){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function polygon(c,points,fill,stroke='',lw=1){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
 c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
}
function aura(c,x,y,r,tone){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tone);g.addColorStop(1,'#23152e00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
const curved=(a,b,u,bend=0)=>{const dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy)),shift=Math.sin(u*Math.PI)*bend;return {x:a.x+dx*u-dy/len*shift,y:a.y+dy*u+dx/len*shift};};
function coal(c,x,y,r,tier,t){
 c.save();c.translate(x,y);c.rotate(t*1.6);const n=7+tier;
 const pts=Array.from({length:n},(_,i)=>{const a=i/n*TAU,s=r*(.80+.20*random(i+1));return [Math.cos(a)*s,Math.sin(a)*s*.83];});
 polygon(c,pts,'#1c1625','#8c778a',1.5);
 for(let i=0;i<n;i++)polygon(c,[[r*.11,-r*.15],pts[i],pts[(i+1)%n]],['#403847','#514253','#26212e','#211a27'][i%4]);
 for(let i=0;i<=tier;i++){const p=pts[(i*2)%n];line(c,[[p[0],p[1]],[p[0]*.45+2,p[1]*.45-2],[2,-1]],'#d79af7',1.2);}
 c.restore();
}
function ash(c,a,b,u,h,tier,t){
 const p=curved(a,b,u,32);
 if(h===null){
  for(let i=24+tier*5;i>0;i--){const q=curved(a,b,clamp(u-i*.007),32),j=random(i)*TAU+t;
   const rad=(i/28)*(9+tier*3);oval(c,q.x+Math.cos(j)*rad,q.y+Math.sin(j)*rad,4+random(i+6)*9,3+i*.18,i%5?'#332a3f86':'#b38cb682');}
  coal(c,p.x,p.y,11+tier*4,tier,t);
 }else{
  const count=30+tier*12;
  for(let i=0;i<count;i++){const ang=random(i)*TAU,dist=(16+random(i+81)*(34+tier*10))*Math.sqrt(h),x=b.x+Math.cos(ang)*dist+i%3*h*7,y=b.y+Math.sin(ang)*dist*.77-h*13;
   c.globalAlpha=(1-h)*(.39+.61*random(i+13));
   if(i%5===0)coal(c,x,y,2+(1-h)*4,tier,t+i);else oval(c,x,y,2+(1-h)*(6+random(i)*6),2+(1-h)*5,i%6===0?'#d49feb':'#453849',ang);}
 }
}
function crescent(c,x,y,size,rot,tier,fade=1){
 c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha*=fade;
 const n=4+tier*2;
 for(let j=0;j<n;j++){
  const a=-1.24+j*2.50/n+.012,b=-1.24+(j+1)*2.50/n-.012;
  const inner=angle=>1-.34*Math.pow(Math.max(0,Math.cos(angle*1.20)),.7);
  const pts=[];
  for(let i=0;i<=5;i++){const g=a+(b-a)*i/5;pts.push([size*Math.cos(g),size*Math.sin(g)]);}
  for(let i=5;i>=0;i--){const g=a+(b-a)*i/5;pts.push([size*inner(g)*Math.cos(g),size*inner(g)*Math.sin(g)]);}
  polygon(c,pts,j%2?'#151124':'#302b3e',tones[tier],1.3);
 }
 c.restore();
}
function blade(c,a,b,u,h,tier){
 const p=curved(a,b,u,-62),rot=Math.atan2(b.y-a.y,b.x-a.x)-.55+.9*u,s=29+tier*6;
 if(h===null){for(let j=tier+1;j>=0;j--){const q=curved(a,b,clamp(u-j*.028),-62);crescent(c,q.x,q.y,s*(1-j*.06),rot-.20*j,tier,j? .28/j:1);}}
 else{for(let i=0;i<10+tier*4;i++){const angle=-1.6+i/(9+tier*4)*3.2+rot,rr=(14+random(i+6)*48)*Math.sqrt(h);
   c.save();c.translate(b.x+Math.cos(angle)*rr,b.y+Math.sin(angle)*rr);c.rotate(angle+h*(i%2?3:-3));c.globalAlpha=1-h;
   polygon(c,[[-3,-2],[9+i%7,0],[-1,4]],i%2?tones[tier]:'#3a2f47','#c4bed5',.8);c.restore();}}
}
function rifle(c,a,b,u,h,tier,negative){
 const p=curved(a,b,u);
 if(h===null){
  const angle=Math.atan2(b.y-a.y,b.x-a.x);c.save();c.translate(p.x,p.y);c.rotate(angle);
  for(let i=0;i<tier+1;i++){c.beginPath();c.moveTo(-26-i*9,-3-i*2);c.quadraticCurveTo(-4,-7-i*2,8,0);c.quadraticCurveTo(-4,7+i*2,-26-i*9,3+i*2);c.strokeStyle=i===0?'#dce4f6c2':'#908fa876';c.lineWidth=1.2;c.stroke();}c.restore();
 }else{
  const size=(34+tier*13)*Math.sin(Math.PI*h)**.35;
  Object.assign(negative.style,{opacity:String(Math.min(1,(1-h)*2)),left:(b.x-size)+'px',top:(b.y-size*.75)+'px',width:(size*2)+'px',height:(size*1.5)+'px',transform:'rotate('+(-17+8*h)+'deg)'});
  for(let i=0;i<tier;i++){c.beginPath();c.ellipse(b.x,b.y,size*(1+.12*i),size*(.55+.15*i),-.28,3.55,5.55);c.strokeStyle=i?'#bccfe485':'#eef1f1cc';c.lineWidth=1.2;c.stroke();}
 }
}
function eclipseDisc(c,x,y,r,tier,t){
 aura(c,x,y,r*1.8,'#ce96e298');const g=c.createRadialGradient(x-r*.35,y-r*.25,0,x,y,r);
 g.addColorStop(0,'#2d253b');g.addColorStop(.8,'#0c0914');g.addColorStop(1,'#020206');
 oval(c,x,y,r,r,g,0,'#efcbe6',1.2);
 for(let i=0;i<tier;i++){c.beginPath();c.ellipse(x,y,r*(1.15+.16*i),r*(.43+.06*i),t*.72+i,2.4,6.1);c.strokeStyle=i===1?'#e1efff':tones[tier];c.lineWidth=1.2;c.stroke();}
}
function eclipse(c,a,b,u,h,tier,act,t){
 if(act.action==='hide'){
  if(h===null){const p=curved(a,b,u,46);eclipseDisc(c,p.x,p.y,10+tier*3+u*5,tier,t);}
  else{const r=(21+5*tier)*Math.max(.02,1-h);eclipseDisc(c,b.x,b.y,r,tier,t);oval(c,b.x,b.y,3+(1-h)*37,1+6*(1-h),'#aaa3d4a9',-.28);}
 }else if(h===null){const jump=clamp((u-.22)/.78),p=curved(a,b,jump,-35);
  eclipseDisc(c,p.x,p.y,(12+tier*4)*Math.min(1,.2+u*5),tier,t);
 }else{const r=8+Math.sin(Math.PI*h)**.55*(22+tier*7)*(act.returnInfo?.correct?.82:1.10);
  c.globalAlpha=1-h; eclipseDisc(c,b.x,b.y,r,tier,t);c.beginPath();c.arc(b.x+r*.27,b.y,r*1.02,-1.7,1.63);c.strokeStyle='#e9c2ee';c.lineWidth=2.2;c.stroke();}
}
function inversion(c,a,b,u,h,tier,act){
 const extra=Math.max(0,(act.nominalDamage||0)-act.variant.damage),amp=11+extra*.11;
 if(h===null){const p=curved(a,b,u);c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
  for(let k=0;k<2;k++){const pts=[];for(let i=0;i<=36;i++){
    const s=i/36,omega=s*TAU*(1+tier*.35)+u*9+k*Math.PI;pts.push([-58+60*s,Math.sin(omega)*amp*(.4+.6*s)]);}
   line(c,pts,k?'#161123':'#c3a9d8',k?5:3);const [x,y]=pts.at(-1);oval(c,x,y,k?7+extra*.045:5,5,k?'#281c36':'#e9c2ec',0,'#d7c6de',1);}
  c.restore();
 }else{const pulse=Math.sin(h*Math.PI),r=(15+tier*5+extra*.13)*pulse;c.globalAlpha=1-h;
  for(let k=0;k<2;k++){const phase=h*Math.PI+k*Math.PI;
   oval(c,b.x+Math.cos(phase)*r*.6,b.y+Math.sin(phase)*r*.45,r*(k?.59:1),r*.55,k?'#221524cc':'#cab3debb',phase,tones[tier],1.7);}
  for(let i=0;i<tier;i++){c.beginPath();c.arc(b.x,b.y,r+4+i*4,h*4+i,h*4+i+Math.PI*.78);c.strokeStyle=tones[tier];c.stroke();}}
}
function bug(c,x,y,size,tier,t,full=0){
 c.save();c.translate(x,y);c.scale(size/18,size/18);c.rotate(-.30);c.lineJoin='round';
 for(let i=0;i<3+(tier===3?1:0);i++)for(const s of [-1,1]){
  const y0=-8+7*i,dance=Math.sin(t*7+i)*2;
  line(c,[[s*6,y0],[s*(14+i),y0-5+dance],[s*(20-i),y0+2+dance],[s*(18-i),y0+5]],'#1b1624',3.3);
  line(c,[[s*6,y0-1],[s*(14+i),y0-6+dance],[s*(19-i),y0+1+dance]],tones[tier],1);
 }
 oval(c,0,0,8.5,13,'#232130',0,tones[tier],1.6);oval(c,0,1.8,5+full*2,6+full*3,full?'#c3789d':'#71587d',0,'#d6a7cd',1);
 for(let i=1;i<=tier;i++)line(c,[[-5,-5+i*4],[0,-4+i*4],[5,-5+i*4]],'#d2b1d5',.9);
 oval(c,0,-12,4,3.4,'#352438',0,'#e1bddb',1);c.restore();
}
function drone(c,a,b,u,h,tier,act,t){
 const anchor={x:b.x+9,y:b.y-9};
 if(h===null&&act.stage===1){const p=curved(a,anchor,u,65+tier*7);bug(c,p.x,p.y,10+u*(8+tier*2),tier,t);}
 else{const progress=h??u;for(let j=0;j<3+tier;j++){
   const k=(progress*1.9+j/(3+tier))%1,q=curved({x:b.x-12,y:b.y+10},anchor,k,5);
   oval(c,q.x,q.y,1.4+j%2,2.3,'#d293b1');}
  bug(c,anchor.x,anchor.y,17+tier*2,tier,t,Math.min(1,((act.stage||1)-1+progress)/3));
  if(h!==null){c.globalAlpha=(1-h)*.75;oval(c,b.x,b.y,7+14*h,4+8*h,'',-.4,'#ca95b4',1.4);}
 }
}
function torus(c,x,y,r,tier,t,pearls=true){
 c.save();c.translate(x,y);c.rotate(t*.8);aura(c,0,0,r*1.6,'#a49fc984');
 for(let i=0;i<tier+2;i++){c.save();c.rotate(i*TAU/(tier+2));c.beginPath();c.moveTo(2,-r);c.bezierCurveTo(r*.9,-r*.8,r*1.05,-r*.2,r*.66,r*.2);c.bezierCurveTo(r*.75,-r*.32,r*.3,-r*.52,0,-r*.52);c.closePath();c.fillStyle=i%2?'#65556f':'#201c2b';c.fill();c.strokeStyle=tones[tier];c.lineWidth=1.1;c.stroke();c.restore();}
 if(pearls)oval(c,0,0,r*.29,r*.29,'#090815',0,'#c7abd0',1);c.restore();
}
function extractor(c,a,b,u,h,tier,act,t){
 if(act.action==='heal'){
  const travel=h===null?u:1;
  for(let i=0;i<11+tier*3;i++){const k=clamp(travel*1.55-i*.045);if(!k||k>=1)continue;
   const q=curved(a,b,k,-64);aura(c,q.x,q.y,6,'#c5c6e7c4');oval(c,q.x,q.y,2+i%2,2+i%2,'#d5e0dc');}
  if(h===null)torus(c,a.x,a.y,13+tier*2,tier,t,false);
  else{c.globalAlpha=1-h;for(let i=0;i<tier+2;i++){const angle=t*.6+i*TAU/(tier+2),rr=7+(1-h)*29;
    const x=b.x+Math.cos(angle)*rr,y=b.y+Math.sin(angle)*rr*.63;line(c,[[x-3,y],[x+3,y]],'#d3f0e2',1.5);line(c,[[x,y-3],[x,y+3]],'#d3f0e2',1.5);}
   oval(c,b.x,b.y,9+28*h,4+14*h,'',-.15,'#bfdacdac',1.3);}
 }else if(h===null){const q=curved(a,b,u,19);torus(c,q.x,q.y,12+tier*3,tier,t);}
 else{c.globalAlpha=1-h; const r=6+(1-h)*(24+6*tier);torus(c,b.x,b.y,r,tier,t,false);
  for(let i=0;i<7+tier*3;i++){const angle=random(i)*TAU+h*2,rr=(1-h)*(10+random(i+20)*42);oval(c,b.x+Math.cos(angle)*rr,b.y+Math.sin(angle)*rr,2+(i%3),2,'#c9b8da',angle);}}
}
const brushes={ash,blade,rifle,eclipse,inversion,drone,extractor};
export function paintShadowAction(c,a,b,act,elapsed,negative,reduced){
 negative.style.opacity='0';c.clearRect(0,0,450,800);
 if(elapsed<1200)return;
 const t=elapsed/1000,tier=act.variant.tier,key=act.variant.key;
 let u=clamp((elapsed-1320)/800),h=elapsed>=2120?clamp((elapsed-2120)/730):null;
 if(reduced){if(h===null)return;h=Math.min(.99,h*.75+.15);u=1;}
 if(act.defenseBlocked&&h!==null){c.save();c.globalAlpha=1-h;oval(c,b.x,b.y,16+18*h,9+12*h,'#444a6855',-.15,'#babbdf',2);c.restore();return;}
 c.save();c.lineCap='round';c.lineJoin='round';
 if(key==='rifle')brushes[key](c,a,b,u,h,tier,negative);
 else if(key==='ash')ash(c,a,b,u,h,tier,t);
 else if(key==='blade')blade(c,a,b,u,h,tier);
 else brushes[key](c,a,b,u,h,tier,act,t);
 c.restore();
}
export {bug as drawAttachedShadowDrone};
