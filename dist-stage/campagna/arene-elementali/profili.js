import {motherModel,airborne} from './official-encounter-r107.mjs';
const art='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/5fee3fba90f57aa1f765d4d641364b0b00f9a03b/public/world2475/assets/';
const profiles={
 gravita:{boss:'nadir',mother:'L-GRAVITY',feet:[.47,.66],height:.095,trim:'#d6aa70',ink:'#8c68ad',floor:'#423941',lines:[]},
 acqua:{boss:3,mother:'C02', feet:[.463,.605],height:.085, gate:[.384,.426,.201,.217],seats:[.681,.552,.024,.145], rail:[.605,.514,.041,.016],track:[.462,.815,.066,.049],landscape:[0,.036,.087,.390],fin:{box:[.109,.147,.256,.380],poly:[[.989,0],[.626,.233],[.422,.383],[.303,.543],[.258,.723],[.240,.811],[.328,.992],[.084,.995],[.021,.858],[.008,.739],[.043,.567],[.189,.393],[.368,.264],[.675,.142]]},trim:'#d9b272',ink:'#28787f',floor:'#368d8e',
  lines:['Il bacino è il mio campo. La Vespa di Vetro non lascerà la riva.','Vuoi riportarla alla Cripta? Vieni a prenderla.']},
 fuoco:{boss:2,mother:'C01',feet:[0.46,0.665],height:0.095,gate:[.438,.176,.144,.186],seats:[.613,.261,.1,.094],rail:[.25,.182,.12,.028],track:[.535,.551,.113,.10],landscape:[0,0,1,.13],trim:'#ffad62',ink:'#9d3e2d',floor:'#502b30',
  lines:['Il Colosso decide chi passa. La Lince Solare resta con me.','Attraversa l’arena: vedremo se reggi il calore.']},
 ombra:{boss:6,mother:'C03',feet:[.469,.625],height:.092,gate:[.442,.553,.151,.148],seats:[.20,.611,.128,.097],rail:[.131,.592,.105,.024],track:[.567,.821,.11,.08],landscape:[0,.01,1,.25],trim:'#d7ba92',ink:'#73647d',floor:'#817a74',
  lines:['Ti aspettavo. Il Corvo a Impulsi conosce già il tuo passo.','Adesso scopri cosa nasconde la soglia.']},
 metallo:{boss:7,mother:'R01',feet:[.463,.69],height:.095,gate:[.438,.411,.142,.298],doors:[[.076,.404,.152,.30],[.428,.413,.143,.291],[.773,.404,.153,.30]],seats:[.25,.454,.13,.245],rail:[.25,.421,.13,.023],track:[.36,.79,.11,.08],landscape:[.345,.055,.137,.354],fin:{box:[.054,.031,.285,.388],poly:[[.99,0],[.80,.08],[.54,.24],[.35,.47],[.19,.72],[.15,1],[0,1],[.14,.66],[.33,.37],[.56,.17],[.79,.05]],count:4,width:.72,height:.82},trim:'#d2aa70',ink:'#567782',floor:'#666d6c',
  lines:['Ho tenuto il Falco Binario fuori da ogni mano nemica.','Se vuoi portarlo via, dovrai passare su questa pista.']},
 ghiaccio:{boss:11,mother:'E01',feet:[0.46,0.665],height:0.095,gate:[.537,.488,.103,.071],seats:[.659,.557,.106,.104],rail:[.607,.515,.116,.016],track:[.44,.766,.13,.09],landscape:[0,0,1,.36],trim:'#c6ecfa',ink:'#3083b5',floor:'#217da8',
  lines:['Non fare un altro passo. Questo ghiaccio risponde a Nefelarca.','Se cerchi la macchina, sfida chi la comanda.']},
 vento:{boss:14,mother:'E02',feet:[0.46,0.705],height:0.095,gate:[.18,.338,.295,.286],seats:[.547,.533,.132,.107],rail:[.545,.517,.111,.016],track:[.617,.797,.13,.069],landscape:[0,.03,.45,.29],fin:{box:[.491,.028,.052,.331],poly:[[.03,0],[.31,.16],[.60,.36],[.81,.61],[.98,1],[.04,1],[.12,.62],[.14,.33]],hole:[[.31,.73],[.51,.73],[.51,.81],[.65,.81],[.65,1],[.24,1],[.24,.90],[.31,.9]],count:4,width:.34,height:1.18},trim:'#e9b879',ink:'#af7c4c',floor:'#95806e',
  lines:['Vortiluce aspetta soltanto un cambio di corrente.','Vediamo da che parte soffia quando inizi la sfida.']},
 terra:{boss:19,mother:'L03',feet:[0.46,0.705],height:0.095,gate:[.464,.390,.079,.086],seats:[.145,.496,.102,.056],rail:[.09,.432,.111,.023],track:[.422,.761,.132,.102],landscape:[0,.03,1,.29],trim:'#d0a06a',ink:'#945841',floor:'#a68561',
  lines:['Qui ogni impronta lascia un segno. Persino quelle del Titano Ossidiana.','Vieni a vedere quanto pesa la tua scelta.']},
};
export function profilo(slug){
 const p=profiles[slug];
 if(!p)return null;
 // The Nadir human has no legacy GLB id. Its real authored sprite URL is
 // the non-null first visual model; the CPU/WebGL renderers load bossArt
 // directly, never a placeholder or missing character GLB.
 const bossArt=p.boss==null?null:new URL(p.boss===3?'bosses-r153/boss-3-standing-idle-r179.webp':p.boss===7?'bosses-r153/boss-7-standing-idle-r179.webp':p.boss==='nadir'?'bosses-r153/boss-nadir-standing-idle-r165.webp':p.boss===14?'bosses-r153/boss-14-standing-idle-r165.webp':p.boss===2?'bosses-r153/boss-2-standing-idle-r178.webp':p.boss===19?'bosses-r153/boss-19-standing-idle-r171.webp':p.boss===6?'bosses-r153/boss-6-standing-idle-r161.webp':p.boss===11?'bosses-r153/boss-11-standing-human-idle-r163.webp':'bosses-r153/boss-'+p.boss+'-standing.webp',import.meta.url).href;
 return {...p,models:[p.boss==='nadir'?bossArt:p.boss==null?null:art+'character-art-compact/boss-character-'+p.boss+'.glb',motherModel(p.mother)],airborne:airborne(p.mother),
 bossArt,portrait:p.boss==null?null:new URL(p.boss===3?'bosses-r153/boss-3-portrait-hd-r179.webp':p.boss===7?'bosses-r153/boss-7-portrait-hd-r179.webp':p.boss===6?'bosses-r153/boss-6-portrait-hd-r179.webp':p.boss==='nadir'?'bosses-r153/boss-nadir-portrait-r165.webp':p.boss===14?'bosses-r153/boss-14-portrait-hd-r165.webp':p.boss===2?'bosses-r153/boss-2-portrait-hd-r178.webp':p.boss===19?'bosses-r153/boss-19-portrait-hd-r171.webp':p.boss===11?'bosses-r153/boss-11-portrait-human-r163.webp':'bosses-r153/boss-'+p.boss+'-portrait.webp',import.meta.url).href};
}
