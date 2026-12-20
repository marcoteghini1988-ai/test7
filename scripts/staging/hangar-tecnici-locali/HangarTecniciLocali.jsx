import React from 'react';
import './HangarTecniciLocali.css';
import ma from './hangar-tecnici/centrale.webp';
import maStill from './hangar-tecnici/centrale-ridotto.webp';
import left from './hangar-tecnici/sinistra.webp';
import leftStill from './hangar-tecnici/sinistra-ridotto.webp';
import right from './hangar-tecnici/destra.webp';
import rightStill from './hangar-tecnici/destra-ridotto.webp';
const staff=[
 {name:'Tessa',task:'Controlla sulla console la diagnostica della Madre.',image:ma,still:maStill},
 {name:'Rafi',task:'Avvolge il cavo di alimentazione per il primo Supporto.',image:left,still:leftStill},
 {name:'Nora',task:'Verifica il connettore sul banco di prova del secondo Supporto.',image:right,still:rightStill}
];
export default function HangarTecniciLocali({index,selected,phase}){
 if(globalThis.__eclissiStageStorage!==true)return null;
 const resident=staff[index];if(!resident)return null;
 const guide=()=>{
  if(index!==0||!selected||phase!=='ready')return;
  document.querySelector('.shg-residents[data-room=hangar]>.shg-resident')?.click();
 };
 return <div className="hangar-tecnico-locale" data-posto={index} data-attivo={selected}>
  <picture>
   <source srcSet={resident.still} media="(prefers-reduced-motion: reduce)"/>
   <img alt={selected?resident.name+' · '+resident.task:''} draggable="false" src={resident.image}/>
  </picture>
  {index===0&&selected&&<button type="button" className="hangar-tecnico-guida" aria-label="Parla con Tessa, la meccanica" title="Parla con Tessa" onClick={guide}/>}
 </div>;
}
