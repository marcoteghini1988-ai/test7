import React from 'react';
import {createRoot} from 'react-dom/client';
import OfficialFleetBattle3D from './OfficialFleetBattle3D.jsx';
import {counterReviewBattle,COUNTER_REVIEW_CASES,counterReviewDefinition} from './counterReviewScenario.js';
import './index.css';
import {cardPreviewFacePath} from './fleetNext/rules.js';
const query=new URLSearchParams(location.search);
const selected=COUNTER_REVIEW_CASES.includes(query.get('case'))?query.get('case'):COUNTER_REVIEW_CASES[0];
const capture=query.has('capture');
const opponent=query.get('view')==='opponent';
document.body.style.cssText='margin:0;background:#050a12;color:#d5f5ff;font-family:system-ui;';
const root=document.querySelector('#root');
root.style.cssText='display:flex;flex-direction:column;align-items:center;min-height:100vh;';
const title=document.createElement('header');
title.style.cssText='box-sizing:border-box;width:min(100%,900px);padding:10px 15px;display:flex;justify-content:space-between;align-items:center;gap:12px;';
title.textContent='OFFICIAL BATTLE · COUNTER · '+counterReviewDefinition(selected).name;
if(!capture){const picker=document.createElement('select');picker.setAttribute('aria-label','Counter da collaudare');
 for(const id of COUNTER_REVIEW_CASES){const o=document.createElement('option');o.value=id;o.textContent=counterReviewDefinition(id).name+' · '+counterReviewDefinition(id).rarita;picker.append(o);}
 picker.value=selected;picker.onchange=()=>location.assign('?case='+picker.value);title.append(picker);}
root.append(title);
const view=document.createElement('div');
view.style.cssText='width:min(100vw,900px);height:min(calc(100vh - 45px),1600px);min-height:700px;';
root.append(view);
const face=new Image();face.src=cardPreviewFacePath(selected);
face.decode().catch(()=>{}).finally(()=>createRoot(view).render(<OfficialFleetBattle3D key={selected} nickname="Player" opponentNickname="Opponent" gameMode="pvp"
 initialBattle={counterReviewBattle(selected,Date.now(),opponent)} reviewAutoPlayer={opponent&&counterReviewDefinition(selected).counterFamily!=='D22'}
 onExit={()=>{}} onResult={()=>{}}/>));
