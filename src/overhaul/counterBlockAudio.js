// Original short profiles for a stopped charge, interrupted character effect and sealed discard.
export const counterBlockPlans = {
 'counter-d16-e': {motif:'charge-cutoff',frequency:320,endFrequency:52,wave:'sawtooth',duration:.34,noise:.12,notes:[1,1.5]},
 'counter-d20-e': {motif:'interrupted-pulse',frequency:510,endFrequency:395,wave:'sine',duration:.27,noise:.015,notes:[1,1.055,2]},
 'counter-d24-e': {motif:'seal-latch',frequency:120,endFrequency:70,wave:'triangle',duration:.19,noise:.47,notes:[1,2.75,4.2]}
};

// Only a committed fallback may report a rejected action. Validation and previews stay silent.
export function withCounterBlockNotice(result, battle, who) {
 if (!result.ok || !result.invalidPrepared) return result;
 const reason = result.invalidPrepared;
 const cardId = reason.endsWith('Energia bloccata dalla Counter avversaria') ? 'counter-d16-e'
  : reason.endsWith('Scarti sigillati dalla Counter avversaria') ? 'counter-d24-e' : null;
 if (!cardId || (cardId === 'counter-d16-e' && result.events.some(e => e.kind === 'generator-skip' && e.reason === 'counter-energy-lock'))) return result;
 return {...result, events:[...result.events, {kind:'counter-block', who, cardId, ply:battle.ply}]};
}

export function counterBlockId(event) {
 if (event.kind === 'counter-block' && counterBlockPlans[event.cardId]) return event.cardId;
 if (event.kind === 'generator-skip' && event.reason === 'counter-energy-lock') return 'counter-d16-e';
 if (event.kind === 'card' && event.phase === 'blocked' && event.text?.endsWith(' · Effetto sospeso')) return 'counter-d20-e';
 return null;
}
