#!/usr/bin/env python3
'''R151: native map grip exists only on an exterior. Track dynamic nested modal opening.''' 
import os,sys,hashlib
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
p=root/'assets/index-4C3M3Nce.js';s=p.read_text()
# Scope all changes to named functions or unique anchors, no build-wide substitutions.
def patch_segment(begin,end,pairs):
 global s
 a=s.index(begin);b=s.index(end,a);sub=s[a:b]
 for old,new in pairs:
  if new in sub:continue
  assert sub.count(old)==1, f'R151 anchor drift {old[:90]}'
  sub=sub.replace(old,new)
 s=s[:a]+sub+s[b:]
patch_segment('function iXe({image:e,onCampaign:t,renderMap:a,children:i,text:n,exterior:r,transparent:o})','const Pz=',[
 ('function T(N){c.current.style.setProperty("--drag-y",N+"px"),v(!0)}','function T(N){if(!r||!c.current)return;c.current.style.setProperty("--drag-y",N+"px"),v(!0)}'),
 ('function x(){p.current||','function x(){if(!r||!c.current||!d.current)return;p.current||'),
 ('function V(N){if(!N.isPrimary','function V(N){if(!r||!c.current||!d.current||!N.isPrimary'),
 ('function I(N){const k=u.current;','function I(N){if(!r||!c.current)return;const k=u.current;'),
 ('function w(N,k=!1){const z=u.current;','function w(N,k=!1){if(!r||!c.current){u.current=null;v(!1);return}const z=u.current;'),
 ('function q(N){if(!(u.current||A.current))','function q(N){if(!r||!d.current)return;if(!(u.current||A.current))'),
 ('function L(){u.current||A.current||','function L(){if(!r||!c.current||!d.current)return;u.current||A.current||'),
 ('G.useEffect(()=>{!r&&(g||E)&&C()},[r,g,E]);','G.useLayoutEffect(()=>{if(!r){const mark=p.current;f.current=null;if(mark&&!A.current&&history.state?.heliosPull===mark){const next={...history.state};delete next.heliosPull;history.replaceState(next,"")}if(g||E||mark||u.current)C()}},[r,g,E]);')
])
patch_segment('function _Xe({locale:e,cityBattles:t,onCityBattle:a,onMirrorBattle:i,suspended:n=!1,globals:r}={})','const GXe=',[
 ('if(!z||n){s(!1),c(!1);return}','if(!z||n){s(!!f&&!n),c(!1);return}'),
 ('if(!ee){s(!1),c(!1);return}','if(!ee){s(!!f&&!n),c(!1);return}'),
 ('const le=()=>{const Oe=!(ee.dataset.scena!=="citta"||["mercatoAperto","officinaAperta","salaFrammento","centraleInterno","torreInterno","arenaInterno","decisioniInterno"].some(Se=>ee.dataset[Se]!==void 0));c(!!f),s(!Oe||!!Y.querySelector("dialog[open]"))};B=new MutationObserver(le),B.observe(ee,{attributes:!0,attributeFilter:["data-scena","data-mercato-aperto","data-officina-aperta","data-sala-frammento","data-centrale-interno","data-torre-interno","data-arena-interno","data-decisioni-interno"]}),B.observe(Y.body,{childList:!0}),Y.querySelectorAll("dialog").forEach(me=>B.observe(me,{attributes:!0,attributeFilter:["open"]})),le()',
  '''const r151Flags=["mercatoAperto","officinaAperta","salaFrammento","centraleInterno","torreInterno","arenaInterno","decisioniInterno","specchiInterno"],r151Attrs=["data-scena","data-interno","data-mercato-aperto","data-officina-aperta","data-sala-frammento","data-centrale-interno","data-torre-interno","data-arena-interno","data-decisioni-interno","data-specchi-interno","open","hidden"],r151Relevant=node=>node?.nodeType===1&&(node.matches("dialog,#stage,#app")||!!node.querySelector("dialog,#stage,#app"));const le=()=>{const app=Y.getElementById("app"),stage=Y.getElementById("stage"),exterior=!!app&&app.dataset.scena==="citta"&&!app.dataset.interno&&!r151Flags.some(Se=>app.dataset[Se]!==void 0)&&!!stage&&!stage.hidden&&!stage.closest("[hidden]"),modal=[...Y.querySelectorAll("dialog[open]")].some(Se=>!Se.hidden&&!Se.closest("[hidden]"));c(!!f),s(!exterior||modal)};B=new MutationObserver(records=>{if(records.some(rec=>rec.type==="attributes"&&(rec.target.id==="app"||rec.target.id==="stage"||rec.target.matches("dialog")||rec.attributeName==="hidden"&&r151Relevant(rec.target))||rec.type==="childList"&&[...rec.addedNodes,...rec.removedNodes].some(r151Relevant)))le()}),B.observe(Y.body,{childList:!0,subtree:!0,attributes:!0,attributeFilter:r151Attrs}),le()''')
])
old='const Lt=!Pe&&(!C||C==="events")&&!H&&!W.inside&&!E;';new='const Lt=!Pe&&!C&&!r127Gate&&!H&&!W.inside&&!E;'
if new not in s:assert s.count(old)==1;s=s.replace(old,new)
p.write_text(s);print(p,hashlib.sha256(p.read_bytes()).hexdigest())
