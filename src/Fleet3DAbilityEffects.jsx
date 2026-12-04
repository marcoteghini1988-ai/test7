import React,{useEffect,useRef} from 'react';
import {fleet3DCues,opponentSide} from './fleet3dAbilityCues.js';
import {livingSkillSupports} from './fleetNext/supportAbilities.js';
import './Fleet3DAbilityEffects.css';
const W=450,H=800,clamp=x=>Math.min(1,Math.max(0,x)),rand=(n,s=0)=>((Math.sin(n*127.1+s*311.7)*43758.5453123)%1+1)%1;
const palette={ionic:'69,207,255',plasma:'255,98,30',refrigerant:'99,223,250',void:'153,91,255',metallic:'231,202,145',aerial:'140,249,216',cryogenic:'102,192,255',radiant:'255,221,134',mineral:'239,158,55',gravity:'178,111,245'};
const sprites=new Map();
function light(c,x,y,rx,ry,color,a){if(a<.005||rx<=0||ry<=0)return;let s=sprites.get(color);if(!s){s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),v=g.createRadialGradient(32,32,0,32,32,32);v.addColorStop(0,`rgba(${color},1)`);v.addColorStop(.18,`rgba(${color},.65)`);v.addColorStop(.45,`rgba(${color},.14)`);v.addColorStop(1,`rgba(${color},0)`);g.fillStyle=v;g.fillRect(0,0,64,64);sprites.set(color,s)}c.save();c.globalCompositeOperation='screen';c.globalAlpha=clamp(a);c.drawImage(s,x-rx,y-ry,rx*2,ry*2);c.restore();}
function bounds(root,el){if(!el)return null;const b=root.getBoundingClientRect(),r=el.getBoundingClientRect();return {x:(r.left+r.width/2-b.left)*W/b.width,y:(r.top+r.height/2-b.top)*H/b.height,w:r.width*W/b.width,h:r.height*H/b.height};}
const fleet=(root,who)=>root.querySelector(`[data-fleet-side="${who}"]`);
const mother=(root,who)=>bounds(root,fleet(root,who)?.querySelector('.official-mother'));
function support(root,battle,cue){const side=battle?.sides?.[cue.who],es=side?.escorts||[];const slot=Number.isInteger(cue.slot)?cue.slot:es.find(e=>e.catalogSupportId===cue.supportId||e.shipModelId===cue.model||(e.supportSkillIds||[e.supportSkillId]).includes(cue.skill))?.slot??0;return bounds(root,fleet(root,cue.who)?.querySelector(`.live-escort--${slot}`))||mother(root,cue.who);}
function path(c,a,b,t,color,{bend=20,density=1,wide=1}={}){const index=String(color).split(',').reduce((n,v)=>n+Number(v),0),count=Math.floor(65*density),amp=Math.min(1,t*6,(1-t)*5);for(let i=0;i<count;i++){const delay=rand(i,index)*.45,u=clamp((t-delay)/.60);if(u<=0||u>=1)continue;const y=a.y+(b.y-a.y)*u+bend*Math.sin(u*Math.PI)+(rand(i,1)-.5)*wide*16*Math.sin(u*Math.PI),x=a.x+(b.x-a.x)*u+(rand(i,7)-.5)*wide*22*Math.sin(u*Math.PI),r=1+rand(i,5)*2;light(c,x,y,r*2.5,r*1.5,color,amp*Math.sin(u*Math.PI)*.9);if(i%4===0)light(c,x,y,1.2,1.2,'245,255,255',amp*.7);}}
function lightning(c,a,b,t,color,seed=1){const alpha=Math.sin(Math.PI*clamp(t))*.9;if(alpha<=0)return;for(let n=0;n<4;n++){let pts=[a];for(let i=1;i<13;i++){const u=i/13,wig=Math.sin(u*Math.PI)*(rand(i,seed+n*9+Math.floor(t*16))-.5)*35;pts.push({x:a.x+(b.x-a.x)*u+wig,y:a.y+(b.y-a.y)*u+wig*.52});}pts.push(b);c.save();c.lineJoin='round';c.lineCap='round';c.shadowBlur=9;c.shadowColor=`rgb(${color})`;c.strokeStyle=`rgba(${color},${alpha*.7})`;c.lineWidth=2.2;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();c.strokeStyle=`rgba(229,251,255,${alpha})`;c.lineWidth=.66;c.stroke();c.restore();}light(c,b.x,b.y,22,13,color,alpha*.72);}
function cloud(c,z,t,color,seed=0,scale=1){if(!z)return;for(let i=0;i<70;i++){const u=(t*.9+rand(i,seed))%1,ang=rand(i,9)*Math.PI*2,x=z.x+Math.cos(ang)*(z.w*.18+u*z.w*.42)*scale,y=z.y+Math.sin(ang)*(z.h*.12+u*z.h*.35)*scale;light(c,x,y,4+u*6,3+u*4,color,Math.sin(u*Math.PI)*.3);}}
function paintCue(c,root,battle,q,t){const a=support(root,battle,q),m=mother(root,q.who),enemy=mother(root,q.targetWho||opponentSide(q.who));if(!a||!m)return;const env=Math.sin(Math.PI*clamp(t));
 switch(q.kind){
 case 'generator':{const color=palette[q.element]||palette.ionic,from={x:m.x,y:m.y+(q.who==='A'?-1:1)*m.h*.20};const motifs={N00:'ion',C01:'fire',C02:'wave',C03:'void',R01:'forge',R02:'ion',R04:'void',E01:'ice',E02:'wind',L01:'light',L03:'earth',L04:'wave'};const motif=motifs[q.model]||'ion';light(c,from.x,from.y,m.w*.31,m.h*.20,color,env*.6);cloud(c,from,t,color,7,1.2);if(enemy){const mid={x:from.x+(enemy.x-from.x)*.18,y:from.y+(enemy.y-from.y)*.18};if(motif==='ion'||motif==='light')lightning(c,from,mid,t,color);else path(c,from,mid,t,color,{bend:motif==='wind'?20:motif==='void'?-20:6,density:motif==='fire'?1.6:1.1,wide:motif==='earth'?2.1:1.1});}break;}
 case 'last-guard':cloud(c,a,t,'255,190,74',1);path(c,a,m,t,'255,200,104',{bend:24,density:1.4});light(c,m.x,m.y,m.w*.29,m.h*.19,'145,255,200',env*.84);break;
 case 'wind':{const to=bounds(root,root.querySelector(`.f3d-vital-strip--${q.targetWho} [data-counter-component="command"]`))||enemy;if(to){path(c,a,to,t,'176,248,227',{bend:-35,density:1.8,wide:2});cloud(c,to,t,'150,255,214',9,.5)}break;}
 case 'scout':{const pile=q.who==='A'?(bounds(root,root.querySelector('.fleet-card-piles'))||{x:345,y:705}):{x:345,y:88,w:30,h:40};path(c,a,pile,t,'176,207,255',{bend:10,density:1.2});light(c,pile.x,pile.y,35,20,'195,230,255',env*.65);break;}
 case 'binaria':{const target=bounds(root,root.querySelector(`[data-weapon-actor="${q.who}"]`))||m;light(c,a.x,a.y,a.w*.45,a.h*.4,'255,174,65',env*.75);path(c,a,target,t,'255,198,103',{bend:20,density:1.5});path(c,a,target,t,'85,235,255',{bend:-15,density:1.3});light(c,target.x,target.y,31,15,'159,232,255',env*.75);break;}
 case 'relay':path(c,a,m,t,'80,219,255',{bend:15,density:1.5});light(c,m.x,m.y,m.w*.2,20,'80,219,255',env*.6);break;
 case 'phoenix':{cloud(c,a,t,'255,99,24',13,1.4);const energy=bounds(root,root.querySelector(`[data-fleet-card-slot="${q.who}-5"]`))||m;path(c,a,energy,t,'255,177,62',{bend:40,density:1.8});light(c,energy.x,energy.y,30,22,'255,214,98',env*.8);break;}
 case 'sacrifice':cloud(c,a,t,'252,224,115',24,1.3);if(enemy){path(c,a,enemy,t,'255,238,158',{bend:-65,density:2.4,wide:1.6});light(c,enemy.x,enemy.y,45,29,'255,221,131',env*.9)}break;
 case 'poison-cast':cloud(c,a,t,'165,78,217',3);if(enemy)path(c,a,enemy,t,'161,68,236',{bend:45,density:1.2});break;
 case 'storm':{cloud(c,a,t,'255,186,77',8,1.3);const f=fleet(root,q.targetWho);const slots=Array.from(root.querySelectorAll(`[data-fleet-card-slot^="${q.targetWho}-"]`)).filter(x=>x.dataset.fleetCardSlot?.endsWith('-0'));for(const el of slots){const b=bounds(root,el);if(b)lightning(c,a,b,t,'194,219,255',Math.floor(b.x))}for(const z of f?.querySelectorAll('[data-combat-kind="machine"]')||[]){const b=bounds(root,z);if(b)lightning(c,a,b,t,'194,219,255',Math.floor(b.x))}break;}
 case 'ark':{const f=fleet(root,q.targetWho);for(const el of [f?.querySelector('.official-mother'),...Array.from(f?.querySelectorAll('.live-escort:not(.live-escort--lost)')||[])]){const b=bounds(root,el);if(b)lightning(c,a,b,t,'86,218,255',Math.floor(b.x))}cloud(c,a,t,'76,207,255',11);break;}
 }
}
export default function Fleet3DAbilityEffects({battle,fx}){
 const ref=useRef(null),state=useRef({battle,fx});state.current={battle,fx};
 useEffect(()=>{const cv=ref.current,root=cv?.closest('.f3d-original-arena');if(!root)return;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;const c=cv.getContext('2d');let frame,last=0,token=null,cues=[],started=0;
  const seen=new Set();let active=[];
  const key=e=>[e.who,e.kind,e.ply,e.round,e.text,e.supportId,e.slot,e.cardId].join('|');
  const add=(events,battle,now,delay=0)=>{for(const e of events||[]){const k=key(e);if(seen.has(k))continue;seen.add(k);const mapped=fleet3DCues([e],battle);for(const q of mapped)active.push({q,started:now+delay});}};
  const draw=now=>{frame=requestAnimationFrame(draw);if(now-last<33)return;last=now;const {battle,fx}=state.current;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
   if(fx&&fx.nonce!==token){token=fx.nonce;add(fx.events,battle,now);for(const who of ['A','B'])if(fx.weaponShots?.some(s=>s.who===who&&s.fires)&&livingSkillSupports(battle.sides[who],'weapon-double',battle.ply).length)active.push({q:{kind:'binaria',who,model:'R01',skill:'weapon-double'},started:now+150});}
   // Immediate abilities and the real turn-start passives may arrive directly
   // in the public battle log rather than the ordinary attack presentation.
   const recent=(battle?.log||[]).slice(-30).filter(e=>e.ply==null||e.ply>=battle.ply-1);add(recent.filter(e=>e.kind?.startsWith('support-')),battle,now);
   active=active.filter(x=>now-x.started<1700);cv.dataset.supportEffects=active.map(x=>x.q.kind).join(',');cv.dataset.supportEffectSides=active.map(x=>x.q.who+':'+x.q.kind).join(',');
   // Persistent passive status never reveals whether a secret trap was attempted.
   for(const who of ['A','B']){const side=battle?.sides?.[who];if(!side)continue;const foe=opponentSide(who),t=now/1000,m=mother(root,who);
    if(livingSkillSupports(side,'trap-silence',battle.ply).length){for(const i of [1,2]){const el=root.querySelector(`[data-fleet-card-slot="${foe}-${i}"]`);if(el?.dataset.cardId&&!el.classList.contains('live-slot--covered'))continue;const z=bounds(root,el);if(z)light(c,z.x,z.y,z.w*.52,z.h*.45,'137,181,245',.15+.05*Math.sin(t*3));}}
    if(['T01','T05','T06','T08'].includes(battle.terrain?.id)&&livingSkillSupports(side,'terrain-immunity',battle.ply).length&&m){cloud(c,m,t*.3,'149,210,255',8,.65);}
    if(side.escorts?.some(e=>e.poisonReadyPly===battle.ply&&e.hp>0)&&battle.turn===foe){const f=fleet(root,foe);for(const el of [f?.querySelector('.official-mother'),...Array.from(f?.querySelectorAll('.live-escort:not(.live-escort--lost)')||[])]){const z=bounds(root,el);if(z)cloud(c,z,t*.3,'154,58,219',4,.60);}}
   }
   for(const x of active){const t=(now-x.started)/1450;if(t>=0&&t<1)paintCue(c,root,battle,x.q,t);}
  };frame=requestAnimationFrame(draw);return()=>cancelAnimationFrame(frame);
 },[]);return <canvas ref={ref} className="fleet3d-ability-canvas" aria-hidden="true"/>;
}
