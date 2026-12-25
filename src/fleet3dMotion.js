// Each approved silhouette has its own idle tempo and type of physical motion.
// The battle camera never pans across the model. Only the actual named parts move.
// Rates are presentation only; the battle timer, HP and effects are untouched.
const P=(name,rate,hoverRate=0,hoverAmplitude=0,phase=0)=>Object.freeze({name,rate,hoverRate,hoverAmplitude,phase});
export const FLEET_IDLE_MOTION=Object.freeze({
 mother:Object.freeze({
  'NPC-01-01':P('mossback-hydraulic-shell-settle',.91),'NPC-01-03':P('seed-orbit-stabilization',.72,.88,.086,.4),'NPC-01-06':P('fern-gliding',.83,1.36,.045,1.1),'NPC-02-03':P('braciere-glide',.65,.93,.057,.8),'NPC-02-05':P('magma-wing-drift',.8,1.22,.082,1.4),'NPC-03-01':P('shore-jelly-buoyancy',.55,.69,.12,.7),'NPC-03-03':P('floating-bastion-stability',.42,.47,.032,2),'NPC-03-06':P('spring-bubble-drift',.61,.76,.1,1.8),
  'NPC-04-04':P('nocturnal-sail-drift',.67,1.11,.07,.6),'NPC-04-05':P('wandering-mirror-orbit',.49,.62,.038,1.7),
  'NPC-05-02':P('balanced-turbine',.78,1.44,.045,1.3),'NPC-06-01':P('ion-orbit',.59,.82,.062,.7),'NPC-06-02':P('current-wing-glide',.91,1.37,.091,1.5),'NPC-06-04':P('spark-skating',.67,1.17,.019,.2),'NPC-06-08':P('ring-stabilization',.52,.64,.051,1.8),'NPC-07-06':P('quarry-bat-glide',.88,1.7,.047,.4),
  'NPC-08-01':P('ice-feather-glide',.62,.91,.05,.4),'NPC-08-04':P('crystal-glider',.77,1.25,.032,1.5),'NPC-08-07':P('frost-bell-suspension',.44,.58,.084,2),'NPC-09-01':P('horizon-sail',.62,.79,.106,.5),'NPC-09-02':P('air-spiral-orbit',.77,1.17,.062,.9),'NPC-09-03':P('swallow-drift',.95,1.58,.095,1.2),'NPC-09-04':P('kite-buoyancy',.61,1.02,.12,.7),'NPC-09-05':P('bastion-balance',.43,.51,.027,2.1),'NPC-09-08':P('sky-rotor',.81,1.29,.055,1.8),'NPC-10-02':P('radiant-lily',.49,.64,.08,.3),'NPC-10-04':P('sun-sail',.61,.94,.11,1.1),'NPC-10-07':P('crystal-moth',.97,1.8,.074,2.2),'NPC-11-02':P('sandstone-float',.45,.57,.029,1.6),'NPC-12-01':P('prism-bubble',.56,.73,.058,.8),'NPC-12-02':P('pearl-glider',.8,1.27,.083,2),'NPC-12-03':P('spring-ring',.58,.81,.041,1.5),'NPC-12-06':P('glass-sail',.63,.96,.102,.4),'NPC-12-08':P('crown-buoyancy',.47,.61,.034,1.7),
  S01:P('ember-pistons-and-reactor',.95),S02:P('frost-shield-articulation',.60),S03:P('tide-stabilizer-movement',.78),
  N00:P('ram-planted',0),
  'L-GRAVITY':P('gravity-fixed-suspension',0),
  C01:P('hydraulic-weight-shift',.53),
  C02:P('rapid-insect-wings',1.45,3.3,.07,1),
  C03:P('slow-corvid-wingbeat',.83,1.5,.105,.6),
  R01:P('falcon-soaring-wings',.70,1.64,.06,1.3),
  R02:P('manta-fin-undulation',.76,.92,.14,.9),
  R04:P('shark-stable-glide',.62,.72,.045,.5),
  E01:P('armillary-crystal-and-drives',.78,.84,.06,1.4),
  E02:P('counter-rotating-turbines',1.12,1.8,.041,.8),
  L01:P('feline-hydraulic-stance',.56),
  L03:P('heavy-armored-pistons',.47),
  L04:P('whale-fin-and-tail-sweep',.68,.69,.125,1.8)
 }),
 support:Object.freeze({
  N00:P('medusa-tendrils-and-core',.90,1.22,.13,.7),
  C01:P('pangolin-tail-and-armor',.62),
  C02:P('crab-claws-and-spinning-prism',.86),
  C03:P('raven-articulated-feathers',1.02,2.0,.115,1.1),
  C04:P('mantis-sickle-and-wing-fold',.79),
  R01:P('bison-twin-energy-cells',.69),
  R02:P('wolf-tail-and-radiators',.74),
  E01:P('turtle-head-and-dome',.49),
  E03:P('phoenix-wide-wingbeat',.92,1.55,.148,1.6),
  L01:P('stag-head-and-eclipse-disc',.57),
  L02:P('scorpion-pincers-and-stinger',.77),
  L03:P('mammoth-trunk-and-armor',.52),
  L04:P('octopus-articulated-arms-and-rotors',.66)
 })
});
export function fleetIdleMotion(kind,id){return FLEET_IDLE_MOTION[kind]?.[id]||P('stationary',1);}
export function fleetIdleAltitude(profile,lift,time,reduced=false){return lift*(1+(reduced?0:Math.sin(time*profile.hoverRate+profile.phase)*profile.hoverAmplitude));}
// Per-model heading of the original GLB, in degrees from +Z. The key is
// the resolved mesh ID, never the campaign encounter or the card rarity.
// Keep previews, supports and already aligned hulls on the original camera.
const motherHeading=Object.freeze({
  'NPC-01-04':-48, // Rover di Brughiera
  'NPC-02-05':-46, // Aliante Magmatico
  'NPC-02-08':40,  // Ruota di Ossidiana
  'NPC-03-04':60,  // Nautilo Errante
  'NPC-04-08':74,  // Cervo di Bruma
  'NPC-05-03':-40, // Cingolo di Acciaio
  'NPC-05-07':-51, // Ragno di Bronzo
  'NPC-06-04':-46, // Pattino di Scintilla
  'NPC-07-04':-44, // Guscio di Quarzo
  'NPC-08-02':-27, // Bolla di Brina
  'NPC-08-03':-58, // Cervo dei Ghiacci
  'NPC-08-06':-59, // Slitta di Aurora
  'NPC-09-05':-37, // Rocca Sospesa
  'NPC-11-05':40   // Cingolo di Giada
});
export function fleetBattleCameraAngle(side,kind,id,detail=false){
 const heading=kind==='mother'&&!detail&&Object.hasOwn(motherHeading,id)?motherHeading[id]:0;
 return (side==='player'?Math.PI:0)+heading*Math.PI/180;
}

// These three airborne meshes already show their illustrated fronts on +Z.
// A high view foreshortens the sails and hides the sky rotor's opening.
export function fleetBattlePitch(kind,id,airborne,detail=false){
 if(kind==='mother'&&!detail&&['NPC-04-04','NPC-09-04','NPC-09-08'].includes(id))return 0;
 return kind==='mother'?(airborne?.43:.31):airborne?.24:.31;
}
