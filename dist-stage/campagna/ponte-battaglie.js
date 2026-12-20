(() => {
 'use strict';
 const active=parent!==window&&new URLSearchParams(location.search).get('battaglie')==='ufficiali';
 const empty={available:[],won:[],bossAvailable:false,bossDefeated:false};
 const valid=id=>Number.isInteger(id)&&id>=1&&id<=9;
 let status={...empty};
 function send(type,value={}){
  if(active)parent.postMessage({type,...value},location.origin);
 }
 function subscribe(render){
  if(!active)return;
  addEventListener('message',e=>{
   if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='campagna2040:stato-battaglie')return;
   const source=e.data.status||empty;
   status={
    available:Array.isArray(source.available)?[...new Set(source.available.filter(valid))]:[],
    won:Array.isArray(source.won)?[...new Set(source.won.filter(valid))]:[],
    stars:Object.fromEntries(Object.entries(source.stars||{}).filter(([id,n])=>valid(Number(id))&&Number.isInteger(n)&&n>=0&&n<=3)),
    bossAvailable:source.bossAvailable===true,bossDefeated:source.bossDefeated===true,bossPending:source.bossPending===true
   };
   render(status);
  });
  send('campagna2040:richiesta-stato');
 }
 window.CampagnaPonte=Object.freeze({
  active,subscribe,bossPending:()=>status.bossPending===true,available:id=>id==='boss'?status.bossAvailable:status.available.includes(id),
  challenge:id=>{if(id==='boss'||valid(id))send('campagna2040:sfida',{opponent:id});}
 });
})();
