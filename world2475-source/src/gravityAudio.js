import { gravityTimings } from './gravityBattleSequence.js';
// One synthesized score serves both the live cues and the audio track of a replay.
export function renderGravityCue(a, sr = 24000) {
  const pcm = new Float32Array(Math.round(a.duration / 1000 * sr));
  let rng = 75191 + a.family * 443 + a.tier * 63;
  function note(start, dur, lo, hi, volume, kind = 'sine', attack = .02) {
    let phase = 0,
      filtered = 0;
    const len = Math.ceil(dur * sr),
      offset = Math.round(start * sr);
    for (let i = 0; i < len && offset + i < pcm.length; i++) {
      const t = i / sr,
        f = i / len;
      phase += Math.PI * 2 * lo * (hi / lo) ** f / sr;
      rng = 1664525 * rng + 1013904223 >>> 0;
      filtered += .13 * (rng / 2147483648 - 1 - filtered);
      const sine = Math.sin(phase),
        wave = kind === 'grain' ? filtered * 2.7 : kind === 'metal' ? (sine + .36 * Math.sin(phase * 2.71) + .17 * Math.sin(phase * 3.94)) * .8 : kind === 'air' ? .52 * sine + .45 * filtered : kind === 'rotor' ? (.7 + .3 * Math.sin(t * 23)) * sine : sine;
      const env = Math.min(1, t / attack) * Math.exp(-f * (kind === 'grain' ? 3.3 : 2.55)) * Math.min(1, (1 - f) * 12);
      pcm[offset + i] += wave * env * volume;
    }
  }
  const start = gravityTimings.reveal / 1000,
    hit = start + gravityTimings.flight / 1000 * gravityTimings.hit,
    k = a.tier;
  const scale = [207.65, 233.08, 261.63, 311.13][k];
  note(.07, .22, scale, scale * .98, .045, 'metal');
  note(.13, .25, scale * 1.5, scale * 1.5, .027);
  if (a.type === 'shot' && a.family === 1) {
    for (let j = 0; j < 4 + k; j++) note(start + .13 + j * .095, .18, 360 + j * 33, 170 + j * 11, .070, 'metal');
    note(start + .7, 1.02, 82, 39, .2, 'air', .19);
  }
  if (a.type === 'shot' && a.family === 2) {
    note(start + .03, 1.4, 123, 271, .13, 'rotor', .18);
    note(start + .08, 1.45, 184, 275, .105, 'sine', .22);
    note(start + 1.23, .58, 271, 93, .15, 'metal');
  }
  if (a.type === 'shot' && a.family === 3) {
    for (let j = 0; j < 3 + k; j++) note(start + j * .12, 1.38, 150 + j * 37, 330 + j * 27, .060, 'air', .3);
    note(start + 1.2, .60, 600, 219, .07, 'sine', .20);
  }
  if (a.type === 'shot' && a.family === 4) {
    note(start, 1.72, 93, 260, .20, 'grain', .46);
    note(start + .15, 1.65, 90, 54, .16, 'rotor', .32);
  }
  if (a.type === 'lock' || a.type === 'pressure') {
    for (let j = 0; j < (a.opponentCards || 2); j++) {
      note(start + .38 + j * .25, .41, 114, 42, .14, 'metal');
    }
    note(start + .44, 1.35, 58, 43, .13, 'rotor', .22);
  }
  if (a.type === 'absorb' || a.type === 'release') {
    note(start, 1.8, a.type === 'absorb' ? 57 : 88, a.type === 'absorb' ? 96 : 32, .24, 'rotor', .25);
    note(start + .5, 1.13, 470, a.type === 'absorb' ? 107 : 700, .09, 'grain', .27);
  }
  if (a.type === 'field' || a.type === 'amplify') {
    note(start, 2.1, 74, 55, .18, 'air', .67);
    note(start + .20, 1.70, 111, 85, .09, 'rotor', .38);
    if (a.type === 'amplify') for (let j = 0; j < Math.min(9, a.discardCards); j++) note(start + .50 + j * .12, .16, 280 + j * 34, 281 + j * 34, .060, 'metal');
  }
  if (a.actualDamage > 0) {
    const base = [0, 77, 91, 157, 86, 62, 54, 76, 71][a.family];
    note(hit, .62, base, base * .42, .32, 'sine', .008);
    note(hit + .006, .28, 240 + 37 * k, 85, .16, a.family === 1 ? 'metal' : 'grain', .005);
    if (k >= 2) note(hit + .065, .56, base * 1.5, base * .76, .1, 'air', .018);
  } else if (a.type === 'absorb' || a.type === 'lock') {
    note(hit, .37, a.type === 'lock' ? 120 : 172, 65, .09, 'metal');
  }
  return pcm;
}
export function startGravityBuffer(action,context,destination){
 if(!context||context.state!=='running')return;
 const samples=renderGravityCue(action),buffer=context.createBuffer(1,samples.length,24000);
 buffer.copyToChannel(samples,0);
 const source=context.createBufferSource();source.buffer=buffer;source.connect(destination);
 source.onended=()=>source.disconnect();source.start();
 return ()=>{try{source.stop();}catch{} };
}
