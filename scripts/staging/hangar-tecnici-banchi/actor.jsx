import React,{useEffect,useRef} from 'react';
import './HangarTecniciLocali.css';
import tessa from './hangar-tecnici/tessa-banco.webp';
import rafi from './hangar-tecnici/rafi-banco.webp';
import nora from './hangar-tecnici/nora-banco.webp';

// Walk along the floor beside the lift, not over the machine or the tracks.
// Coordinates are relative to the painted bay. The last point is its back bench.
const staff=[
 {name:'Tessa',task:'Controlla la diagnostica della Madre e verifica il terminale al banco sul fondo.',art:tessa,route:[[18.2,69,.96],[19.9,62,.89],[24.6,55.8,.72]],offset:0},
 {name:'Rafi',task:'Legge sul tester la pressione del primo Supporto, poi verifica l’alimentazione al banco dietro.',art:rafi,route:[[79.4,72,1],[78.9,63.4,.9],[75.4,55.7,.74]],offset:440},
 {name:'Nora',task:'Verifica il connettore del secondo Supporto e confronta le misure al banco sul fondo.',art:nora,route:[[20.5,72,1],[21.0,64,.91],[25.7,55.8,.74]],offset:830}
];
const mix=(a,b,t)=>a+(b-a)*t;
const pathAt=(track,u)=>{
 const bend=.56, start=u<bend?0:1, k=start?(u-bend)/(1-bend):u/bend;
 return track[start].map((v,i)=>mix(v,track[start+1][i],k));
};
export default function HangarTecniciLocali({index,selected,phase}){
 const ref=useRef(null),target=useRef(null),resident=staff[index];
 useEffect(()=>{
  if(!selected||!resident||phase!=='ready'||!ref.current)return;
  const node=ref.current, reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0,last=null,elapsed=0;
  function paint(u,sprite,flip,where){
   const [x,y,scale]=pathAt(resident.route,u);
   for(const el of [node,target.current])if(el){
    el.style.setProperty('--tech-x',x+'%');
    el.style.setProperty('--tech-y',y+'%');
    el.style.setProperty('--tech-scale',scale);
   }
   node.style.setProperty('--tech-frame',(sprite*25)+'%');
   node.style.setProperty('--tech-look',flip?-1:1);
   if(node.dataset.lavoro!==where)node.dataset.lavoro=where;
  }
  function tick(now){
   if(document.hidden){last=null;return;}
   if(last!==null)elapsed+=Math.min(now-last,45);
   last=now;
   const t=(elapsed+resident.offset)%16400;
   if(t<2650)paint(0,4,index===1,'tester');
   else if(t<6150)paint((t-2650)/3500,Math.floor(t/117)%4,index===1,'verso-banco');
   else if(t<12400)paint(1,4,index!==1,'banco');
   else if(t<15900)paint(1-(t-12400)/3500,Math.floor(t/117)%4,index!==1,'ritorno');
   else paint(0,4,index===1,'tester');
   raf=requestAnimationFrame(tick);
  }
  function refresh(){
   cancelAnimationFrame(raf);last=null;
   if(reduce.matches)paint(1,4,index!==1,'banco');else if(!document.hidden)raf=requestAnimationFrame(tick);
  }
  refresh();document.addEventListener('visibilitychange',refresh);reduce.addEventListener('change',refresh);
  return ()=>{cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',refresh);reduce.removeEventListener('change',refresh);};
 },[index,phase,resident,selected]);
 if(globalThis.__eclissiStageStorage!==true||!resident)return null;
 const guide=()=>{
  if(index!==0||!selected||phase!=='ready')return;
  document.querySelector('.shg-residents[data-room=hangar]>.shg-resident')?.click();
 };
 const anchor={'--tech-x':resident.route[0][0]+'%','--tech-y':resident.route[0][1]+'%'};
 return <>
 <div ref={ref} className="hangar-tecnico-locale" data-posto={index} data-attivo={selected}
  style={{...anchor,'--tech-img':'url('+resident.art+')'}}>
  <span className="hangar-tecnico-sagoma" role={selected?'img':undefined} aria-label={selected?resident.name+' · '+resident.task:undefined} aria-hidden={!selected}/>
 </div>
 {index===0&&selected&&<button ref={target} style={anchor} type="button" className="hangar-tecnico-guida" aria-label="Parla con Tessa, la meccanica" title="Parla con Tessa" onClick={guide}/>}
 </>;
}
