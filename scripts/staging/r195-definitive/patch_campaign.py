from pathlib import Path
import re
root=Path(__file__).parent
src=root/'bundle.js';s=src.read_text()
# Existing city progression remains strict. In the definitive collaudo only,
# the temporarily absent exterior preboss cannot gate the real arena boss.
jobs=[
('function R127StrictProgression(){return !ua()||R127ProgressionMode()}',
 'function R195PausedPreboss(){return globalThis.__eclissiStageStorage===!0&&globalThis.__eclissiDefinitiveCities===!0}function R127StrictProgression(){return !ua()||R127ProgressionMode()||R195PausedPreboss()}'),
('available:i?n.available:[],bossAvailable:i&&n.bossAvailable&&(!R127StrictProgression()||n.won.length===9)',
 'available:i&&!R195PausedPreboss()?n.available:[],bossAvailable:i&&n.bossAvailable&&(!R127StrictProgression()||R195PausedPreboss()||n.won.length===9)'),
('const r=n.won.length!==9;return{id:i.guardian.bossEncounterId,practice:r',
 'const r=n.won.length!==9&&!R195PausedPreboss();return{id:i.guardian.bossEncounterId,practice:r'),
('if(!i||i.city==="gravita")return!0;const n=xv(e,t.approvedEncounterBestStars,a);return!i.guardian.designPending&&i.encounters.length===9&&i.encounters.every(r=>[1,2,3].includes(n==null?void 0:n[r.approvedId]))',
 'if(!i)return!0;if(R195PausedPreboss())return!i.guardian.designPending&&R127CityUnlocked(i.city,a,t);if(i.city==="gravita")return!0;const n=xv(e,t.approvedEncounterBestStars,a);return!i.guardian.designPending&&i.encounters.length===9&&i.encounters.every(r=>[1,2,3].includes(n==null?void 0:n[r.approvedId]))'),
('l=r.nodes.map(c=>({...c,stars:n[c.id]||0,available:open}));return{...r,nodes:l,unlocked:open,won:won.length,total:9,bossVisible:open&&(!R127StrictProgression()||won.length===9||progress.bossDefeated),bossPlayable:open&&!s.designPending&&(!R127StrictProgression()||won.length===9)',
 'l=r.nodes.map(c=>({...c,stars:n[c.id]||0,available:open&&!R195PausedPreboss()}));return{...r,nodes:l,unlocked:open,won:won.length,total:9,bossVisible:open&&(!R127StrictProgression()||R195PausedPreboss()||won.length===9||progress.bossDefeated),bossPlayable:open&&!s.designPending&&(!R127StrictProgression()||R195PausedPreboss()||won.length===9)'),
('||i.designPending||!SJ(i.order,t).bossRevealed)return{granted:!1,reason:"unverified_guardian_victory"};',
 '||i.designPending||(!SJ(i.order,t).bossRevealed&&!(R195PausedPreboss()&&R127CityUnlocked(Object.values(Zs).find(r=>r.guardian.bossEncounterId===i.bossEncounterId)?.city,vg(a),ji(a)))))return{granted:!1,reason:"unverified_guardian_victory"};'),
('p=n.encounters.filter(({sector:v})=>v<d||u(v)).map(({opponent:v})=>v)',
 'p=n.encounters.filter(({sector:v})=>(!R195PausedPreboss()&&v<d)||u(v)).map(({opponent:v})=>v)'),
('if(!ua()||!e||R127ProgressionMode()||globalThis.__eclissiFinaleTrial===!0||e.getItem(rj)==="done")',
 'if(!ua()||!e||R127ProgressionMode()||R195PausedPreboss()||globalThis.__eclissiFinaleTrial===!0||e.getItem(rj)==="done")'),
('if(!ua()||!e||R127ProgressionMode()||globalThis.__eclissiFinaleTrial===!0)return!1;',
 'if(!ua()||!e||R127ProgressionMode()||R195PausedPreboss()||globalThis.__eclissiFinaleTrial===!0)return!1;'),
('if(!a)return{ok:!1,reason:"scope"};const i=()=>gXe(',
 'if(!a)return{ok:!1,reason:"scope"};try{if(e.contentWindow.localStorage.getItem("eclissi.collaudo.acqua.frammento-speciale.v1")!=="usato")return{ok:!1,reason:"frammento"}}catch{return{ok:!1,reason:"frammento"}}const i=()=>gXe('),
('frame.rimessaWallet=Object.freeze({\n  canFace,mountFace,',
 'frame.rimessaWallet=Object.freeze({\n  canFace,mountFace,isClaimed(kind){return (kind==="prisms"||kind==="pack")&&Pt().claimedRewards.includes(kind==="prisms"?prismReceipt:packReceipt)},'),
('frame.fragmentWallet=Object.freeze({canFace,mountFace,',
 'frame.fragmentWallet=Object.freeze({canFace,mountFace,isClaimed(kind){return (kind==="prisms"||kind==="pack")&&Pt().claimedRewards.includes(kind==="prisms"?prismReceipt:packReceipt)},'),
('session:true,count:3,flag:"unlocked"','count:3,flag:"unlocked"'),
]
for old,new in jobs:
 n=s.count(old);expected=2 if old=='session:true,count:3,flag:"unlocked"' else 1;assert n==expected,(n,old[:150]);s=s.replace(old,new)
(root/'bundle-final.js').write_text(s)
st=(root/'storage.js').read_text();old='__eclissiStageStorage:{value:true},__eclissiProgressionTrial:{value:progression},__eclissiFinaleTrial:{value:finale}'
assert st.count(old)==1
# No save clear, migration or profile reset. Existing explicit final-crypt test
# remains distinct, without changing its prior fixture.
st=st.replace(old,'__eclissiStageStorage:{value:true},__eclissiDefinitiveCities:{value:!finale},__eclissiProgressionTrial:{value:progression},__eclissiFinaleTrial:{value:finale}')
marker=" window.addEventListener('storage',e=>{"
assert st.count(marker)==1
st=st.replace(marker,(root/'share-wallet.js').read_text()+"\n"+marker)
(root/'storage-final.js').write_text(st)
print('targeted bridge replacements',len(jobs))
