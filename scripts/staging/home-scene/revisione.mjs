import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Modifica riservata al collaudo.');
const base=join(resolve(process.argv[2]||'.'),'src','overhaul');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Home: punto di innesto non univoco: '+a);return s.replace(a,()=>b);};
const patch=async (name,change)=>{const p=join(base,name);return writeFile(p,change(await readFile(p,'utf8')));};
await Promise.all([
 patch('ApprovedVillageHome.jsx',s=>one(s,'return <section className="approved-village-home" aria-label=',"return <section className=\"approved-village-home\" data-home-scenica={['shop','arena','hangar','crypt'].includes(panel)?panel:undefined} aria-label=")),
 patch('HomeMapPull.css',s=>s+`
/* Keep the actual scene behind the same original player HUD. */
.approved-village-home[data-home-scenica] .pull-home-hud{background:none;box-shadow:none;border:0;backdrop-filter:none}
.approved-village-home[data-home-scenica] .thread-interior:not(.thread-kit){top:0}
.approved-village-home[data-home-scenica] .approved-village-panel:has(:is(.market-room,.arena-room,.machine-bay))>.approved-village-panel-head,
.approved-village-home[data-home-scenica=crypt] .crypt-lab>header{top:calc(var(--thread-inset) + 7px)}
.approved-village-home[data-home-scenica=hangar] .approved-village-panel:has(.machine-bay)>.helios-tools{top:calc(var(--thread-inset) + 6px)}
.approved-village-home[data-home-scenica=shop] .market-room:has([data-home-stock=true])>header{
 top:calc(var(--thread-inset) + 6px);background:none;border:0;box-shadow:none;text-shadow:0 1px 3px #20150d,0 1px 6px #21160d
}
.approved-village-home[data-home-scenica=shop] .market-room:has([data-home-stock=true])>.ledger{top:calc(var(--thread-inset) + 60px)}
`),
 patch('ShopTrialRoom.jsx',s=>one(s,
  ' const center=i=>Math.max(width-span,Math.min(0,width/2-span*centers[i]));',
  ' const center=i=>Math.max(width-span,Math.min(0,width/2-span*((i===2 && !market && !shopTrial) ? .644 : centers[i])));')),
 patch('marketStaff.jsx',s=>one(s,"x:70.25,y:87.4,h:39.2,ratio:.667,column:'50%'", "x:71.72,y:87.4,h:39.2,ratio:.667,column:'50%'")),
 patch('marketStaff.css',s=>s+`
/* Apertures measured on the artwork (1983×793), not on the tap targets.
   Equal horizontal gaps including both side margins, one centreline vertically. */
.market-room .market-world[data-home-stock=true] :is([data-stall=decks],[data-stall=singles]) .glass-stock{
 left:var(--case-center);right:auto;top:41.5%;bottom:auto;width:var(--case-width);height:20.3%;
 justify-content:space-evenly;align-items:center;gap:0;transform:translate(-50%,-50%)
}
.market-room .market-world[data-home-stock=true] [data-stall=decks]{--case-center:50.4%;--case-width:67%}
.market-room .market-world[data-home-stock=true] [data-stall=singles]{--case-center:49.4%;--case-width:71%}
.market-room .market-world[data-home-stock=true] [data-stall=decks] .deck-spine,
.market-room .market-world[data-home-stock=true] [data-stall=singles] .glass-stock>.stall-face{flex:0 0 auto;height:100%}
.market-room .market-world[data-home-stock=true] [data-stall=decks] .deck-spine{transform:none;box-shadow:1px 1px #483021,2px 2px #d9b588,3px 2px #342318,3px 3px 2px #140c08}
.market-room .market-world[data-home-stock=true] [data-stall=decks] .deck-spine>.stall-face{width:100%;height:100%}
/* In portrait, move the far edge of the clickable rectangle neither in nor out:
   the physical slot itself is 41 pixels in the panorama, for a 36px card. */
.market-room .market-world[data-home-stock=true] [data-stall=swap] i,
.market-room .market-world[data-home-stock=true] [data-stall=swap] i[data-active=true]{
 top:37.3%;left:36%;right:36%;height:7.8%;background:radial-gradient(ellipse at center,#3d2e23,#3e3025);box-shadow:none;border:0;mask-image:radial-gradient(ellipse 75% 73% at center,#000 58%,transparent 100%)
}
.market-room .market-world[data-home-stock=true] [data-stall=swap] i::after{
 content:"";position:absolute;top:36%;bottom:36%;left:25%;right:25%;border:1px solid #d5ab6a;box-shadow:0 0 3px #f4cd8766;
 box-sizing:border-box;border-radius:20%;background:#160f09
}
.market-room .market-world[data-home-stock=true] [data-stall=swap] i[data-active=true]::after{border-color:#d4cb97}
.market-room .exchange-unit[data-home-exchange=true] .intake{top:25%;left:39.2%;width:21.6%;height:3.1%;z-index:3}
.market-room .exchange-unit[data-home-exchange=true] .press-body::before{
 content:"";position:absolute;top:21%;bottom:71%;left:34.5%;right:34.5%;background:#443120;
 box-shadow:0 0 5px 2px #443120;pointer-events:none
}
.market-room .exchange-unit[data-home-exchange=true] .press-body::after{
 content:"";position:absolute;top:24.6%;height:3%;left:39.1%;width:21.8%;background:#0d0906;border:1px solid #dbad64;
 box-sizing:border-box;border-radius:20%;box-shadow:0 0 4px #a46d3b;pointer-events:none;z-index:2
}
.market-room .exchange-unit[data-home-exchange=true] .feed-card{width:92%}
`),
 patch('ArenaOrbit.jsx',s=>{
  s=one(s,'const actorOffsets={normal:408,wagers:186,arenas:409,daily:405,elite:407};',
   "const attendantSide={normal:1,wagers:-1,arenas:1,daily:1,elite:1};");
  const a=s.indexOf('   const person=workers[gateIndex]'),b=s.indexOf('   if(gateIndex===current&&sourceX',a);
  if(a<0||b<0)throw Error('Proiezione originale degli addetti non trovata.');
  s=s.slice(0,a)+s.slice(b);
  return one(s,'  onPositions?.({actor:actorBoxes,door:doorBoxes});',`
  // Put the attendants on a smaller ring than the portals. Feet and contact
  // shadows project onto the arena floor and move with the orbit.
  const candidates=modes.flatMap((id,i)=>{
   const person=workers[i];if(!person)return [];
   const theta=(i-position)*arc, distance=Math.abs(Math.atan2(Math.sin(theta),Math.cos(theta))/arc);
   if(distance>.72)return [];
   const opacity=Math.min(1,(.72-distance)/.20);
   const lane=.24*(attendantSide[id]??1),radius=.47;
   const depth=eye+radius*Math.cos(theta)-lane*Math.sin(theta);
   if(depth<.83)return [];
   const groundX=mid+focal*(radius*Math.sin(theta)+lane*Math.cos(theta))/depth;
   const groundY=horizon+altitude*focal/depth;
   const height=.30*focal/depth;
   const width=height*(person.width/person.height),left=groundX-width/2,top=groundY-height;
   if(left+width<0||left>w||top>h)return [];
   return [{i,person,depth,groundX,groundY,height,width,left,top,opacity}];
  }).sort((a,b)=>b.depth-a.depth);
  for(const a of candidates){
   ctx.save();ctx.globalAlpha=a.opacity;ctx.save();ctx.translate(a.groundX,a.groundY);
   ctx.scale(a.width*.43,a.height*.055);
   const shade=ctx.createRadialGradient(0,0,0,0,0,1);
   shade.addColorStop(0,'#08070cab');shade.addColorStop(1,'#08070c00');
   ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
   ctx.drawImage(a.person,a.left,a.top,a.width,a.height);ctx.restore();
   if(a.i===current)actorBoxes.push(Math.max(0,a.left+a.width*.15),a.top,Math.min(w,a.left+a.width*.9),a.groundY);
  }
  onPositions?.({actor:actorBoxes,door:doorBoxes});`);
 }),
 patch('HangarTecniciLocali.jsx',s=>{
  for(const [a,b] of [
   ['[[18.2,69,.96],[19.9,62,.89],[24.6,55.8,.72]]','[[12.6,69,1],[11.3,61,.9],[20.7,53.8,.8]]'],
   ['[[79.4,72,1],[78.9,63.4,.9],[75.4,55.7,.74]]','[[87.4,69,1],[88.7,61,.9],[79.3,53.8,.8]]'],
   ['[[20.5,72,1],[21.0,64,.91],[25.7,55.8,.74]]','[[12.2,69,1],[11.1,61,.9],[20.2,53.8,.8]]'],
   ['return track[start].map((v,i)=>mix(v,track[start+1][i],k));','const y=mix(track[0][1],track[2][1],u),x=mix(track[start][0],track[start+1][0],k*k*(3-2*k));\n return [x,y,mix(track[0][2],track[2][2],u)];'],
   ['Math.floor(t/117)%4','Math.floor((t-2650)/175)%4'],
   ['Math.floor(t/117)%4','Math.floor((t-12400)/175)%4'],
  ]){
   if(a==='Math.floor(t/117)%4'){if(!s.includes(a))throw Error('Camminata mancante');s=s.replace(a,b);}
   else s=one(s,a,b);
  }
  return s;
 }),
 patch('HangarTecniciLocali.css',s=>one(s,'position:absolute;z-index:0;left:var(--tech-x);','position:absolute;z-index:2;left:var(--tech-x);')+`
/* Paths stay outside the service lift. Keep both the shadow and feet intact. */
.machine-bay .hangar-tecnico-sagoma{transform-origin:50% 100%}
.machine-bay .hangar-tecnico-locale[data-lavoro=banco] .hangar-tecnico-sagoma{
 animation:tecnico-al-terminale 3.8s ease-in-out infinite
}
@keyframes tecnico-al-terminale{
 0%,35%,100%{transform:scaleX(var(--tech-look,1))}
 50%,68%{transform:scaleX(var(--tech-look,1)) skewX(-2.2deg) scaleY(.988)}
}
@media(prefers-reduced-motion:reduce){.machine-bay .hangar-tecnico-locale[data-lavoro=banco] .hangar-tecnico-sagoma{animation:none}}
`),
 patch('StageCryptCurator.js',s=>one(s,'const height=3.15,width=height*275/768;','const height=3.62,width=height*275/768;'))
]);
await patch('HomeMapPull.css',s=>s+`
.approved-village-home .collaudo2040-stage:has(iframe[data-interno-immersivo]:not([hidden])){inset:0!important}
.approved-village-home:has(.collaudo2040-stage:not([hidden]) iframe[data-interno-immersivo]:not([hidden])) .pull-home-hud{background:none;box-shadow:none;border:0;backdrop-filter:none}
`);
