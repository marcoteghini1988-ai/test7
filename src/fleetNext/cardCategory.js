// Categoria editoriale: distinta dal ruolo tecnico usato da motore, IA e salvataggi.
// La famiglia tecnica weapon conserva gli ID usati da mazzi, Strategie e salvataggi.
export const CARD_CATEGORY_COLORS=Object.freeze({weapon:'#ff594c',strategy:'#ffb24d',counter:'#45cfe5'});
export function cardVisualFamily(def,legacyRole){
 if(!def)return legacyRole||'support';
 const spec=def.effectSpec||{};
 if(def.counterMode||def.category==='Counter'||def.categoria==='Counter')return 'counter';
 if(spec.type==='deployMachine'||def.id?.startsWith('weapon-'))return 'weapon';
 if(spec.type==='fusionMaterial')return 'fused-support';
 if(spec.type==='shipFusion')return 'strategy';
 if(spec.type==='energy'||def.kind==='energy')return 'energy';
 if(spec.type==='trap'||def.kind==='trap'||def.sottotipo==='Trappola coperta'||def.category==='Trappola')return 'trap';
 if(def.kind==='character'||def.sottotipo==='Personaggio')return 'character';
 if(def.kind==='terrain')return 'terrain';
 if(def.kind==='defense')return 'defense';
 if(def.kind==='attack'||[def.category,def.categoria].some(c=>c==='Attacco'||c==='Strategia'))return 'strategy';
 return legacyRole||def.kind||'support';
}
export const cardCategoryLabel=(def,legacyRole)=>def?.standaloneCombo?'ROBOT ATTACK COMBO':({
 weapon:'ROBOT ATTACK',counter:'COUNTER',strategy:'STRATEGIA',attack:'STRATEGIA',defense:'DIFESA',
 trap:'TRAPPOLA',character:'PERSONAGGIO',terrain:'TERRENO',energy:'ENERGIA',
 'fused-support':'MACCHINA FUSA',support:'SUPPORTO',control:'CONTROLLO',combo:'FUSIONE'
}[cardVisualFamily(def,legacyRole)]||'SPECIALE');
export const cardCategoryColor=(def,legacyRole)=>CARD_CATEGORY_COLORS[cardVisualFamily(def,legacyRole)]||null;

export const counterRestrictionCategory=(def,legacyRole)=>{const family=cardVisualFamily(def,legacyRole);return ['trap','defense','counter'].includes(family)?'counter':family;};
