import registry from './approvedWeaponIntegration.json' with {type:'json'};

const root=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
const approved=registry.cards.filter(row=>row.elementId==='void'&&row.battleEffectApproved);
const asset=path=>root+path.slice('public/assets'.length);
export const SHADOW_WEAPON_FRONTS=Object.freeze(Object.fromEntries(approved.map(row=>[row.id,asset(row.path)])));
export const SHADOW_TEXT_BASES=Object.freeze(Object.fromEntries(approved.map(row=>[row.id,asset(row.textBase)])));
