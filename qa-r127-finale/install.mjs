import fs from 'node:fs';import path from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('R127 finale preview stage-only');
const dir=path.resolve(process.argv[2]||'dist-stage');
const exact=(s,a,b)=>{if(s.split(a).length!==2)throw Error('R127 finale missing or ambiguous anchor: '+a.slice(0,120));return s.replace(a,b)};
const edit=(rel,fn)=>{const file=path.join(dir,rel),s=fs.readFileSync(file,'utf8');fs.writeFileSync(file,fn(s));};
edit('__collaudo-storage.js',s=>{
 const a="const scope=progression?'eclissi:collaudo-gioco:progressione:v1:':'eclissi:collaudo-gioco:v1:';";
 s=exact(s,a,"const finale=!progression&&(()=>{try{if(parent!==window&&parent.__eclissiStageStorage===true)return parent.__eclissiFinaleTrial===true;}catch{}return new URLSearchParams(location.search).get('finale')==='1';})();\n const scope=progression?'eclissi:collaudo-gioco:progressione:v1:':finale?'eclissi:collaudo-gioco:finale:v1:':'eclissi:collaudo-gioco:v1:';");
 return exact(s,"__eclissiProgressionTrial:{value:progression}})","__eclissiProgressionTrial:{value:progression},__eclissiFinaleTrial:{value:finale}})");
});
const fixture='function R127FinaleFixture(e=globalThis.localStorage){if(globalThis.__eclissiStageStorage!==!0||globalThis.__eclissiFinaleTrial!==!0||globalThis.__eclissiProgressionTrial===!0||window.parent!==window||!ua()||!e)return false;const key="eclissi-collaudo-prova-finale:v1";document.title="Eclissi Stellare · Prova finale";if(e.getItem(key)==="done")return true;const ledger=window.EclissiAnelloCripta;if(!ledger?.collect||!ledger?.puzzleStatus)throw Error("Registro finale non disponibile");let ships=ji(e);for(const guard of mr){if(!ships.cards.some(c=>c.shipId===guard.motherId&&c.rarita==="Comune"))ships=SE(ships,guard.motherId,"Comune")}ships={...ships,approvedGuardianClaims:[...new Set([...(ships.approvedGuardianClaims||[]),...mr.map(g=>g.bossEncounterId)])]};I7(ships,e);if(!e.getItem("eclissi_profile"))e.setItem("eclissi_profile",JSON.stringify({nickname:"Prova finale"}));for(const city of R127CityOrder){const receipt=ledger.collect(city);if(!receipt?.ok)throw Error("Ricompensa fixture finale non disponibile: "+city)}const status=ledger.puzzleStatus();if(!status.allGems||!status.allClues||!status.allMothersOwned)throw Error("Fixture finale incompleta");e.setItem(key,"done");return true}';
edit('assets/index-4C3M3Nce.js',s=>{
 s=exact(s,'var c,d;if(!ua()||!e||R127ProgressionMode())return!1;if(e.getItem(NW)', 'var c,d;if(!ua()||!e||R127ProgressionMode()||globalThis.__eclissiFinaleTrial===!0)return!1;if(e.getItem(NW)');
 s=exact(s,'if(!ua()||!e||R127ProgressionMode()||e.getItem(rj)==="done")return!1;', 'if(!ua()||!e||R127ProgressionMode()||globalThis.__eclissiFinaleTrial===!0||e.getItem(rj)==="done")return!1;');
 return exact(s,'ua()&&!Xa&&!bu&&gRe();ua()&&!Xa&&!bu&&m7e();ua()&&!Xa&&!bu&&n0e();',fixture+'ua()&&!Xa&&!bu&&R127FinaleFixture();ua()&&!Xa&&!bu&&gRe();ua()&&!Xa&&!bu&&m7e();ua()&&!Xa&&!bu&&n0e();');
});
console.log('R127 finale opt-in isolated profile; ten preview ingredients only');
