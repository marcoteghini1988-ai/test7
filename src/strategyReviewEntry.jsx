import React from 'react';
import {createRoot} from 'react-dom/client';
import OfficialFleetBattle3D from './OfficialFleetBattle3D.jsx';
import {strategyReviewBattle,STRATEGY_REVIEW_CASES} from './strategyReviewScenario.js';
import {card} from './fleetNext/rules.js';
import {cardTextName} from './cardTextPresentation.js';
import './index.css';

const query=new URLSearchParams(location.search);
const requested=query.get('case');
const selected=STRATEGY_REVIEW_CASES.find(i=>String(i)===requested)??1;
const capture=query.has('capture');
document.body.style.cssText='margin:0;background:#050a12;color:#f7d8af;font-family:system-ui;';
const root=document.querySelector('#root');
root.style.cssText='display:flex;flex-direction:column;align-items:center;min-height:100vh;';
const title=document.createElement('header');
title.style.cssText='box-sizing:border-box;width:min(100%,900px);padding:10px 15px;display:flex;justify-content:space-between;align-items:center;gap:12px;';
title.innerHTML=`<strong>OFFICIAL BATTLE · STRATEGY ${String(selected).padStart(2,'0')}</strong>`;
if(!capture){const picker=document.createElement('select');picker.setAttribute('aria-label','Strategy to review');
 for(const i of STRATEGY_REVIEW_CASES){const o=document.createElement('option');o.value=i;o.textContent=`${i}. ${cardTextName(card(`strategy-${String(i).padStart(2,'0')}`))}`;picker.append(o);}
 picker.value=selected;picker.onchange=()=>location.assign('?case='+picker.value);title.append(picker);}
root.append(title);
const view=document.createElement('div');
view.style.cssText='width:min(100vw,900px);height:min(calc(100vh - 45px),1600px);min-height:700px;';
root.append(view);
window.__strategyReviewCase=selected;
createRoot(view).render(<OfficialFleetBattle3D key={selected}
 nickname="Player" opponentNickname="Opponent" gameMode="pvp"
 initialBattle={strategyReviewBattle(selected)} onExit={()=>{}} onResult={()=>{}}/>);
