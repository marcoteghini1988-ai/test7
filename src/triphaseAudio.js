// The same deterministic mono signal can be used for a battle or its replay.
const tau = 2 * Math.PI;
export const TRIPHASE_SAMPLE_RATE = 22050;

export function triphaseSamples(profile, {chained = false, blocked = false} = {}) {
  const {stage, tier} = profile;
  const charge = profile.chargeMs / 1000, flight = profile.flightMs / 1000;
  const tail = profile.impactMs / 1000;
  const samples = new Float32Array(Math.ceil((charge + flight + tail) * TRIPHASE_SAMPLE_RATE));
  let random = 1957 + stage * 71 + tier, previous = 0, carrier = 0, harmonic = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / TRIPHASE_SAMPLE_RATE;
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    const noise = random / 2147483648 - 1, fizz = (noise - previous) * .5;
    previous = noise;
    let frequency, envelope, grit, tremolo;
    if (t < charge) {
      const p = t / charge;
      frequency = 52 + stage * 25 + p * p * (170 + 30 * tier);
      envelope = .19 * Math.sin(p * Math.PI / 2) * Math.min(1, t * 32);
      tremolo = .55 + .45 * Math.sin(tau * (4 + p * (stage + 2)) * t) ** 2;
      grit = .025 * p;
    } else if (t < charge + flight) {
      const p = (t - charge) / flight;
      frequency = [0, 248, 150, 88][stage] * (1.1 - .5 * p) + tier * 11;
      envelope = .24 * (.72 + .28 * Math.exp(-p * 12));
      tremolo = .66 + .34 * Math.cos(tau * p * (2 + stage)) ** 4;
      grit = .06 + .07 * Math.exp(-15 * p);
    } else {
      const p = (t - charge - flight) / tail;
      frequency = (blocked ? 310 : 87 + stage * 18) * Math.exp(-2 * p) + 31;
      envelope = (blocked ? .30 : .43) * Math.exp(-4.3 * p) * Math.min(1, (1 - p) * 16);
      tremolo = 1;
      grit = (blocked ? .18 : .31) * Math.exp(-6 * p);
    }
    carrier += tau * frequency / TRIPHASE_SAMPLE_RATE;
    harmonic += tau * frequency * (chained ? 1.503 : 2.013) / TRIPHASE_SAMPLE_RATE;
    const voice = Math.sin(carrier + .62 * Math.sin(harmonic)) + .29 * Math.sin(harmonic + .6);
    samples[i] = Math.tanh(voice * envelope * tremolo + fizz * grit);
  }
  return samples;
}
