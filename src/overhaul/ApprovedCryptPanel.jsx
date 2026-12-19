import React,{useRef,useState} from 'react';
import {CryptRoom} from './CryptLab.jsx';
import {approvedCryptView} from './cryptProgression.js';
import {readShipCollection} from '../shipCollection.js';
import {purchaseApprovedCryptRestoration,installApprovedCryptMother,openApprovedCryptPortal} from '../fleetNext/collection.js';
import {useApprovedVillageInventory,ApprovedAccelerationButton} from './VillagePanels.jsx';

const copy={
 it:['Sconfiggi il Guardiano del territorio','Madre non posseduta','Torna al villaggio per seguire la luce','Ruota per rivelare il portale','Entra nel territorio segreto'],
 en:['Defeat the territory guardian','Mother not owned','Return to the village to follow the light','Rotate to reveal the portal','Enter the secret territory'],
 de:['Besiege den Gebietswächter','Mutterschiff fehlt','Kehre ins Dorf zurück und folge dem Licht','Drehe die Ansicht, um das Portal zu öffnen','Geheimes Gebiet betreten'],
 es:['Derrota al guardián del territorio','Falta la nave nodriza','Vuelve al pueblo para seguir la luz','Gira para revelar el portal','Entra en el territorio secreto'],
 fr:['Bats le gardien du territoire','Vaisseau mère manquant','Retourne au village pour suivre la lumière','Tourne pour révéler le portail','Entrer dans le territoire secret'],
 zh:['击败领地守护者','尚未拥有母舰','返回村庄追随光芒','旋转以显示传送门','进入秘密领地']
};

export default function ApprovedCryptPanel({onOpenSecret,words,...room}){
 const {inventory,now}=useApprovedVillageInventory();
 const view=approvedCryptView(inventory,readShipCollection(),now);
 const [notice,setNotice]=useState(null);
 const readyAtEntry=useRef(false);
 React.useLayoutEffect(()=>{
  if(room.inside)readyAtEntry.current=view.secretTerritoryUnlocked;
 },[room.inside]);
 const text=copy[words.lang]||copy.en;
 function perform(operation,element){
  try{
   const result=operation(readShipCollection(),element);
   if(!result.ok){setNotice({element,message:result.reason==='minerals'?words.minerals:words.locked});return}
   setNotice(null);
   window.dispatchEvent(new Event('eclissi-shop-changed'));
  }catch{setNotice({element,message:words.failed})}
 }
 function blocked(st,t){
  if(st.guardian.designPending)return t[11];
  if(!st.territoryUnlocked)return t[10]+' '+view.stations.find(s=>!s.completed).order;
  if(!st.bossDefeated)return text[0];
  if(!st.owned)return text[1];
 }
 function action(st){
  if(!st.territoryUnlocked||st.guardian.designPending||!st.bossDefeated||!st.owned||st.job||st.motherPlaced)return;
  perform(st.restored?installApprovedCryptMother:purchaseApprovedCryptRestoration,st.element);
 }
 function settled(){
  if(readyAtEntry.current&&view.secretTerritoryUnlocked&&!view.portalRevealed)
   perform(c=>openApprovedCryptPortal(c));
 }
 function controls(st,t,button){
  const lock=blocked(st,t),mins=Math.ceil(st.remainingMs/60000);
  return <>
   {lock?<p>{lock}</p>:st.job?<div key={st.element}>{t[5]} · {Math.floor(mins/60)} h {mins%60} min{' '}
    <ApprovedAccelerationButton kind="crypt" id={st.element} locale={words.lang}/></div>:
    st.restored?button:<>
     <small>{st.plan.minerals} {words.mineral} · {st.plan.minutes/60} {words.hours}</small>
     {inventory.minerals>=st.plan.minerals?button:<p>{words.minerals}</p>}
    </>}
   {view.secretTerritoryUnlocked&&(view.portalRevealed?<button onClick={onOpenSecret}>{text[4]}</button>:<p>{text[readyAtEntry.current?3:2]}</p>)}
   {notice&&(!notice.element||notice.element===st.element)&&<small role="alert">{notice.message}</small>}
  </>;
 }
 return <CryptRoom {...room} words={words} stations={view.stations.map(s=>s.guardian.designPending&&s.motherPlaced?{...s,motherPlaced:false}:s)} action={action} controls={controls} onSettled={settled}/>;
}
