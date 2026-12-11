// Three starter-only Common Mother identities. The twelve official bosses
// are untouched. Values are V0 balance candidates; no rarity evolution
// is implied for these starter cards until a separate design is approved.
const profile=(id,name,elementId,elementEn,elementIt,accent,roleEn,roleIt,hp,atk,def,quick,heavy,heavyCooldown,repairMinutes,components,descEn,descIt)=>Object.freeze({
 id,name,nome:name,elementId,elementEn,elementIt,accent,role:roleIt,roleEn,roleIt,
 rarity:'Comune',rarita:'Comune',maxHp:hp,attackPower:atk,defensePercent:def,defensePower:Math.min(2,Math.round(def/8)),
 quickDamage:Math.round(hp*quick/100),heavyDamage:Math.round(hp*heavy/100),
 quickPercent:quick,heavyPercent:heavy,quickCooldown:1,heavyCooldown,repairMinutes,
 componentBaseSeconds:Object.freeze(components),description:descIt,descriptionEn:descEn,descriptionIt:descIt,
 starterOnly:true,boss:false
});
export const STARTER_MOTHERS=Object.freeze([
 profile('S01','Ember Vantage','plasma','Fire','Fuoco','#ff8f42','Assault','Assalto',
  304,34,2,20,38,3,3,{weapons:280,command:235,bridge:260},
  'Fast offensive pressure with stronger energy bursts and lighter armor.',
  'Pressione offensiva con colpi energetici più intensi e corazza leggera.'),
 profile('S02','Frost Aegis','cryogenic','Ice','Ghiaccio','#73e6ff','Defense','Difesa',
  400,24,7,12,24,2,5,{weapons:235,command:282,bridge:265},
  'Sturdy armor and longer-lived control systems, with lighter energy bursts.',
  'Corazza robusta e sistemi di controllo più longevi, con colpi energetici più leggeri.'),
 profile('S03','Tide Harrier','refrigerant','Water','Acqua','#4ee3cf','Balanced','Equilibrio',
  350,29,4,16,31,2,4,{weapons:267,command:245,bridge:280},
  'Balanced hull and attack with versatile mid-strength energy bursts.',
  'Scafo e attacco equilibrati, con colpi energetici versatili di media intensità.')
]);
export const STARTER_MOTHER_IDS=Object.freeze(STARTER_MOTHERS.map(p=>p.id));
export const STARTER_MOTHER_BY_ID=Object.freeze(Object.fromEntries(STARTER_MOTHERS.map(p=>[p.id,p])));
export const starterMotherDefinition=id=>STARTER_MOTHER_BY_ID[id]??null;
export const isStarterMotherId=id=>Object.hasOwn(STARTER_MOTHER_BY_ID,id);
export function starterMotherStats(id,rarityIndex=0){
 const p=starterMotherDefinition(id);
 if(!p||![0,'Comune','Common','common'].includes(rarityIndex))return null;
 return Object.freeze({maxHp:p.maxHp,attackPower:p.attackPower,defensePercent:p.defensePercent,defensePower:p.defensePower});
}
export const STARTER_MOTHER_GENERATOR_PROFILES=Object.freeze(Object.fromEntries(STARTER_MOTHERS.map(p=>[p.id,Object.freeze({
 quick:Object.freeze({physicalCards:2,maxHpPercent:p.quickPercent,coolingOwnTurns:p.quickCooldown}),
 heavy:Object.freeze({physicalCards:4,maxHpPercent:p.heavyPercent,coolingOwnTurns:p.heavyCooldown})
})])));
export const starterMotherGeneratorProfile=id=>STARTER_MOTHER_GENERATOR_PROFILES[id]??null;
export const STARTER_MOTHER_COMPONENT_BASE_SECONDS=Object.freeze(Object.fromEntries(STARTER_MOTHERS.map(p=>[p.id,p.componentBaseSeconds])));
export const STARTER_MOTHER_REPAIR_MINUTES=Object.freeze(Object.fromEntries(STARTER_MOTHERS.map(p=>[p.id,p.repairMinutes])));
export function starterMotherStrategicTimers(id){
 const raw=STARTER_MOTHER_COMPONENT_BASE_SECONDS[id];if(!raw)return null;
 const order=['weapons','command','bridge'].sort((a,b)=>raw[a]-raw[b]),[short,middle,long]=order;
 const earliest=Math.max(150,Math.min(185,194-Math.round((raw[long]-raw[short])*.45)));
 const median=Math.max(earliest+10,Math.min(198,200-Math.round((raw[long]-raw[middle])*.55)));
 return Object.freeze({[short]:earliest,[middle]:median,[long]:210});
}
export const starterMotherPotential=p=>Math.round(p.maxHp*p.attackPower/(1-p.defensePercent/100));

// Decisione approvata: la singola Madre iniziale dedicata. Non attivare
// prima del modello 3D coerente e del bilanciamento esplicitamente rinviato.
export const APPROVED_STARTER_MOTHER=Object.freeze({
 id:'trailforge',name:'Trailforge',elementId:'metallic',rarita:'Comune',
 starterOnly:true,boss:false,preBoss:false,attacks:1,
 approval:'2d-reference-approved',playable:false,model3d:null,
 identity:Object.freeze({id:'trailforge',nome:'Trailforge',rarita:'Comune',ruolo:'Iniziale',hp_motore_L1:55,hp_motore_L5:55}),
 balanceCandidate:Object.freeze({maxHp:330,attackPower:31,defensePercent:5}),
 generatorCandidate:Object.freeze({quick:Object.freeze({physicalCards:2,maxHpPercent:15,coolingOwnTurns:1})}),
 componentCandidate:Object.freeze({weapons:260,command:250,bridge:270}),balancePending:true,
 maxHp:null,attackPower:null,defensePercent:null,componentBaseSeconds:null,
 reference:Object.freeze({card:'docs/riferimenti-carte/trailforge/carta-common-en.png',concept:'docs/riferimenti-carte/trailforge/concept.png',views:'docs/riferimenti-carte/trailforge/fronte-retro.png'})
});

export const isTrailforge=id=>id===APPROVED_STARTER_MOTHER.id;
