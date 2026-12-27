#!/usr/bin/env python3
"""Stage-only, idempotent native Hangar tutorial; preserve canonical Vite module identity."""
import os,sys,pathlib,json,shutil
stage=pathlib.Path(sys.argv[1])
assert os.getenv('ECLISSI_STAGE_ONLY')=='1'
p=stage/'assets/index-4C3M3Nce.js'
s=p.read_text()
if 'r125HangarGuide' in s:
 print('R125 Hangar dialogue already installed');sys.exit(0)
def replace(old,new):
 global s
 assert s.count(old)==1, (old[:120],s.count(old))
 s=s.replace(old,new,1)
# Actual first-visit tutorial state per bay; render in the existing game dialog style.
guide='''function r125HangarGuide({bay,active,phase,allowed}){const lines=[["Benvenuto nell’Hangar! Qui controlliamo e ripariamo la tua Macchina Madre. Possiamo riparare una Madre alla volta.","Sul piedistallo trovi la Madre equipaggiata. Toccala per consultarla o sostituirla con una delle Madri che possiedi."],["Con il livello 2 dell’Hangar hai sbloccato il primo Supporto. Affianca la Madre con le sue abilità durante i duelli: non attacca da solo.","Qui puoi sostituire il Supporto equipaggiato. Se è danneggiato, puoi mandarlo in riparazione dalla valigetta Assetto."],["Con il livello 3 dell’Hangar hai sbloccato il secondo Supporto. Ora puoi affiancare due Supporti alla Madre, scegliendoli in base alle loro abilità.","Possiamo riparare fino a due Supporti contemporaneamente. Scegli come combinare le loro abilità per la tua formazione."]][bay],name=["Tessa","Rafi","Noran"][bay],role=["Meccanica","Tecnico supporti","Tecnico supporti"][bay],key="hangar-r125-bay-"+bay,[step,setStep]=G.useState(null),visible=active&&allowed&&phase==="ready";G.useEffect(()=>{if(!visible){setStep(null);return}if(!JZe(key))setStep(0);const open=ev=>{if(ev.detail===bay)setStep(v=>v===null?0:null)};window.addEventListener("eclissi:r125-hangar-guide",open);return()=>window.removeEventListener("eclissi:r125-hangar-guide",open)},[visible,bay,key]);if(!visible||step===null)return null;const close=()=>{XZe(key),setStep(null)},next=()=>step+1<lines.length?setStep(step+1):close();return Ih.createPortal(m.jsx("div",{className:"shg-residents","data-room":"hangar","data-speaking":!0,"data-r125-bay":bay,children:m.jsxs("section",{className:"shg-bubble","aria-label":"Parla "+name,children:[m.jsx("img",{className:"shg-portrait",src:bay===0?CZe:"/test7/collaudo-gioco/assets/ritratto-"+(bay===1?"rafi":"noran")+"-r125.webp",alt:"",draggable:!1}),m.jsxs("div",{className:"shg-dialog-copy",children:[m.jsx("h3",{children:name+" · "+role}),m.jsx("p",{"aria-live":"polite",children:lines[step]}),m.jsxs("div",{className:"shg-bubble-actions",children:[m.jsx("button",{type:"button",className:"shg-skip",onClick:close,children:"Salta"}),m.jsx("button",{type:"button",onClick:next,children:step+1<lines.length?"Continua":"Ho capito"})]})]})]})}),document.body)}
'''
replace('function pYe({index:e,selected:t,phase:a})',guide+'function pYe({index:e,selected:t,phase:a,guideAllowed:guideAllowed})')
replace('const c=()=>{var u;e!==0||!t||a!=="ready"||(u=document.querySelector(".shg-residents[data-room=hangar]>.shg-resident"))==null||u.click()}','const c=()=>{t&&guideAllowed&&a==="ready"&&window.dispatchEvent(new CustomEvent("eclissi:r125-hangar-guide",{detail:e}))}')
replace('e===0&&t&&m.jsx("button",{ref:r,style:d,type:"button",className:"hangar-tecnico-guida hangar-native-guide","aria-label":"Parla con Tessa, la meccanica",title:"Parla con Tessa",onClick:c})','t&&guideAllowed&&m.jsx("button",{ref:r,style:d,type:"button",className:"hangar-tecnico-guida hangar-native-guide","aria-label":"Parla con "+l.name,title:"Parla con "+l.name,onClick:c}),m.jsx(r125HangarGuide,{bay:e,active:t,phase:a,allowed:guideAllowed})')
replace('function XYe({index:e,unit:t,selected:a,label:i,actions:n,onTap:r,phase:o})','function XYe({index:e,unit:t,selected:a,label:i,actions:n,onTap:r,phase:o,guideAllowed:guideAllowed})')
replace('m.jsx(pYe,{index:e,selected:a,phase:o})','m.jsx(pYe,{index:e,selected:a,phase:o,guideAllowed})')
replace('unit:Y,selected:V===ee,label:N(ee)+','unit:Y,selected:V===ee,guideAllowed:ee<a.hangarLevel,label:N(ee)+')
replace('globalThis.__eclissiStageStorage!==!0||!uce[e]?null:m.jsx(eJe,{room:e},e)','globalThis.__eclissiStageStorage!==!0||!uce[e]||e==="hangar"?null:m.jsx(eJe,{room:e},e)')
p.write_text(s)
mp=stage/'asset-map.json'
mapping=json.loads(mp.read_text()) if mp.is_file() else None
for name in ['rafi','noran']:
 filename=f'ritratto-{name}-r125.webp'
 shutil.copyfile(pathlib.Path(__file__).parent/filename, stage/'assets'/filename)
 if mapping is not None: mapping.setdefault('paths',{})['assets/'+filename]='image/webp'
if mapping is not None: mp.write_text(json.dumps(mapping,ensure_ascii=False,separators=(',',':')))
print('R125 native Hangar tutorial installed, canonical module unchanged')
