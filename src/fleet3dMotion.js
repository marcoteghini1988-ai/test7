// Each approved silhouette has its own idle tempo and type of physical motion.
// The battle camera never pans across the model. Only the actual named parts move.
// Rates are presentation only; the battle timer, HP and effects are untouched.
const P=(name,rate,hoverRate=0,hoverAmplitude=0,phase=0)=>Object.freeze({name,rate,hoverRate,hoverAmplitude,phase});
export const FLEET_IDLE_MOTION=Object.freeze({
 mother:Object.freeze({
  S01:P('ember-pistons-and-reactor',.95),S02:P('frost-shield-articulation',.60),S03:P('tide-stabilizer-movement',.78),
  N00:P('reactor-stabilizers',.88,1.15,.032,.2),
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
export function fleetBattleCameraAngle(side){return side==='player'?Math.PI:0;}
