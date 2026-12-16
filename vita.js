/* Layers share the city plate's 550 x 979 coordinates; no building moves off its plot. */
(() => {
'use strict';
const q=s=>document.querySelector(s), app=q('#app'), stage=q('#stage');
stage.insertAdjacentHTML('afterbegin',`
<svg id="meteo" viewBox="0 0 550 979" preserveAspectRatio="none" aria-hidden="true">
 <defs>
  <linearGradient id="foschia" x2="0" y2="1"><stop stop-color="#b1d0e9" stop-opacity="0"/><stop offset=".5" stop-color="#c1d9e8" stop-opacity=".8"/><stop offset="1" stop-color="#b1d0e9" stop-opacity="0"/></linearGradient>
  <linearGradient id="cielo-lampo" x2="0" y2="1"><stop stop-color="#b2d8ff" stop-opacity=".23"/><stop offset="1" stop-color="#84bfff" stop-opacity="0"/></linearGradient>
  <filter id="morbido"><feGaussianBlur stdDeviation="3.1"/></filter>
  <filter id="alone-vivo" x="-60%" y="-70%" width="220%" height="240%"><feGaussianBlur stdDeviation="2.9"/></filter>
 </defs>
 <g fill="url(#foschia)" filter="url(#morbido)">
  <path class="nuvola" d="M-65 128Q0 110 67 132T138 146Q164 149 199 141Q130 178 63 154T-65 147Z"/>
  <path class="nuvola" d="M146 156Q208 136 244 148T349 149Q409 144 480 156Q409 165 368 165T277 171Q219 160 146 170Z"/>
  <path class="nuvola" d="M305 115Q346 89 387 103T447 120Q500 118 618 102L613 120Q530 140 469 133Q410 113 363 126Z"/>
 </g>
 <g id="scorre-acqua">
  <path d="M479 194Q481 214 462 225T453 244M507 296L496 317Q487 323 478 334M511 340L496 360Q485 368 480 377M544 443L523 457L518 478M544 544L529 571M515 819Q508 836 490 847T449 878Q443 890 466 895T504 904Q510 931 528 940T544 961"/>
  <path d="M489 219Q481 233 464 244M522 298L511 323M506 339L496 359M535 456L529 475M536 820Q527 847 501 857T454 884M462 895T496 917Q503 939 539 954M475 882Q486 879 495 885"/>
 </g>
 <g id="scintille-acqua" fill="#dbf2ff">
   <circle cx="480" cy="376" r="2"/><circle cx="528" cy="477" r="1.5"/><circle cx="457" cy="887" r="2.5"/><circle cx="496" cy="921" r="2"/><circle cx="515" cy="938" r="1.6"/>
 </g>
 <g id="fulmini">
  <rect x="0" y="0" width="550" height="245" fill="url(#cielo-lampo)"/>
  <path id="scarica-alone" d="" fill="none" stroke="#61b9ff" stroke-width="12" opacity=".82" filter="url(#alone-vivo)" />
  <path id="saetta" d="" fill="none" stroke="#f4fbff" stroke-width="4.3" stroke-linecap="round" stroke-linejoin="round"/>
 </g>
</svg>`);
const meteo=q('#meteo');
q('#base').after(meteo);
const storm=q('#fulmini'), paths=[q('#saetta'),q('#scarica-alone')];
const bolts=[
 'M391 1l17 12-6 7 28 8 13 13 13 2 9 18m-35-33 10-12-3-7M455 43l18-15 17-3 9-12 30-8M410 19l-16 0-11 10',
 'M176 35l17 11-2 7 28 7-6 10 19 8 5 19m-24-27 21-15 5-11 20-8m-73 16-18 6-13-3m76 24 11-9 12-1',
 'M370 22l-5 16 4 9-10 15-2 17m3-19-12-7-8-12-9 0m35 9 13-7 10-11',
];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let schedule=0, flashEnd=0, nextBolt=1;
function plan(ms){clearTimeout(schedule);schedule=setTimeout(lightning,ms);}
function stopFlash(){clearTimeout(schedule);clearTimeout(flashEnd);storm.classList.remove('lampo');}
function lightning(){
 if(document.hidden||app.dataset.scena!=='citta'||reduce.matches){plan(4300);return;}
 const i=nextBolt++%bolts.length,d=bolts[i];for(const p of paths)p.setAttribute('d',d);
 storm.classList.remove('lampo');
 // One long fade, never a repeated strobe.
 void storm.getBoundingClientRect(); storm.classList.add('lampo');
 clearTimeout(flashEnd); flashEnd=setTimeout(()=>storm.classList.remove('lampo'),1080);
 app.dispatchEvent(new CustomEvent('fulmine:meteo',{detail:{tipo:'tuono',variante:i}}));
 plan([11200,15400,13300][i]);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFlash();else plan(2400);});
reduce.addEventListener?.('change',()=>{stopFlash();if(!reduce.matches&&!document.hidden)plan(2400);});
plan(2500);
})();
