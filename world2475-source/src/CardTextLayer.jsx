import React,{createContext,useContext,useId,useSyncExternalStore} from 'react';
import {getCardTextLocale,subscribeCardTextLocale} from './cardTextLocale.js';
import {cardTextSvgContents} from './cardTextPresentation.js';
import {robotAttackMarks} from './robotAttackArt.js';
import './CardTextLayer.css';
export const useCardTextLocale=()=>useSyncExternalStore(subscribeCardTextLocale,getCardTextLocale,()=> 'en');
const RobotPilotTextContext=createContext(false);
export const useRobotPilotCardText=()=>useContext(RobotPilotTextContext);
export function RobotPilotCardTextProvider({enabled=false,children}){return <RobotPilotTextContext.Provider value={!!enabled}>{children}</RobotPilotTextContext.Provider>;}
export default function CardTextLayer({cardId,className='',style,independentHits}){
 const inherited=useContext(RobotPilotTextContext),pilot=independentHits==null?inherited:!!independentHits;
 const locale=useCardTextLocale(),unique=useId();
 return <svg className={'weapon-salvo-marks card-text-layer '+className} style={style}
  viewBox="0 0 3072 4608" preserveAspectRatio="none" aria-hidden="true" focusable="false"
  data-card-text-id={cardId} data-card-text-locale={locale}>
  <g dangerouslySetInnerHTML={{__html:robotAttackMarks(cardId)}}/>
  <g data-card-translatable-text="true" dangerouslySetInnerHTML={{__html:cardTextSvgContents(cardId,locale,unique,{independentHits:pilot})}}/>
 </svg>;
}
