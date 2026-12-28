// Eclissi Stellare — tredici modelli di supporto progettati per abilità.
// Il catalogo madri ufficiale contiene 12 modelli: i 13 supporti sono indipendenti.
// Ogni modello ha una sola passiva innata e un elemento nativo proprio;
// gli SVG storici fungono da segnaposto fino alle immagini Flow definitive.
// I 15 effetti precedenti rimangono disponibili nei soli percorsi legacy.
export const SUPPORT_MODEL_DESIGNS=Object.freeze([
 Object.freeze({"shipId":"N00","name":"Velo Risanestro","role":"Rigenerazione","skillId":"regeneration","originSlot":0,"visualBrief":"Supporto che rigenera la nave madre nel turno avversario","templateMotherId":"N00","elementId":"ionic","rarita":"Comune"}),
 Object.freeze({"shipId":"C01","name":"Baluardo Eliovetro","role":"Guardia finale","skillId":"last-shield","originSlot":0,"visualBrief":"Supporto corazzato che ripara la madre alla distruzione","templateMotherId":"C01","elementId":"plasma","rarita":"Comune"}),
 Object.freeze({"shipId":"C02","name":"Prisma Silente","role":"Blocco trappole","skillId":"trap-silence","originSlot":1,"visualBrief":"Interferitore che impedisce l'attivazione delle Trappole nemiche","templateMotherId":"C02","elementId":"refrigerant","rarita":"Comune"}),
 Object.freeze({"shipId":"C03","name":"Corvo Cartasonda","role":"Pescata","skillId":"extra-draw","originSlot":1,"visualBrief":"Ricognitore che fornisce una carta aggiuntiva","templateMotherId":"C03","elementId":"void","rarita":"Comune"}),
 Object.freeze({"shipId":"C04","name":"Falce Spezzaterreni","role":"Sabotaggio Centralina","skillId":"terrain-half","originSlot":1,"visualBrief":"Mantide di Vento che riduce il tempo della Centralina nemica all’inizio di ogni turno proprio","templateMotherId":"E02","elementId":"aerial","rarita":"Comune"}),
 Object.freeze({"shipId":"R01","name":"Armeria Binaria","role":"Doppia carica","skillId":"weapon-double","originSlot":1,"visualBrief":"Bisonte meccanico di Metallo con due rotori che potenziano le carte Robot Attack","templateMotherId":"R01","elementId":"metallic","rarita":"Rara"}),
 Object.freeze({"shipId":"R02","name":"Relè Ionico","role":"Raffreddamento rapido","skillId":"energy-discount","originSlot":1,"visualBrief":"Lupo di Fulmine con radiatori dorsali e accumulatori sulle spalle","templateMotherId":"R02","elementId":"ionic","rarita":"Rara"}),
 Object.freeze({"shipId":"E01","name":"Scudo Nebuloso","role":"Immunità terreno","skillId":"terrain-immunity","originSlot":0,"visualBrief":"Tartaruga meccanica di Ghiaccio con cupola azzurra o corona di cristalli","templateMotherId":"E01","elementId":"cryogenic","rarita":"Epica"}),
 Object.freeze({"shipId":"E03","name":"Fenice Energetica","role":"Energia alla distruzione","skillId":"death-energy","originSlot":1,"visualBrief":"Fenice meccanica di Fuoco che crea carte Energia alla prima distruzione","templateMotherId":"L04","elementId":"plasma","rarita":"Epica"}),
 Object.freeze({"shipId":"L01","name":"Eclisse Sacrificale","role":"Sacrificio","skillId":"sacrifice","originSlot":1,"visualBrief":"Cervo meccanico di Luce con un’eclissi tra le corna. Può sacrificarsi per colpire subito la Madre avversaria.","templateMotherId":"L01","elementId":"radiant","rarita":"Leggendaria"}),
 Object.freeze({"shipId":"L02","name":"Spina Gravitazionale","role":"Veleno reattivo","skillId":"reactive-poison","originSlot":1,"visualBrief":"Scorpione meccanico di Gravità che avvelena il nemico se sopravvive al danno","templateMotherId":"C03","elementId":"gravity","rarita":"Leggendaria"}),
 Object.freeze({"shipId":"L03","name":"Mammut di Basalto","role":"Scarica alla distruzione","skillId":"death-storm","originSlot":0,"visualBrief":"Mammut di basalto e bronzo che alla distruzione elimina Personaggio e Robot Attack nemici","templateMotherId":"L03","elementId":"mineral","rarita":"Leggendaria"}),
 Object.freeze({"shipId":"L04","name":"Arca Condensatrice","role":"Accumulo Fulmini","skillId":"capacitor","originSlot":1,"visualBrief":"Polpo meccanico di Acqua con tre condensatori che scaricano fulmini","templateMotherId":"L04","elementId":"refrigerant","rarita":"Leggendaria"}),
]);
export const SUPPORT_MODEL_BY_SHIP_ID=Object.freeze(Object.fromEntries(
 SUPPORT_MODEL_DESIGNS.map(model=>[model.shipId,model])
));
export const SUPPORT_MODEL_IDS=Object.freeze(SUPPORT_MODEL_DESIGNS.map(m=>m.shipId));
// Le due madri ufficiali senza un supporto omonimo usano una formazione NPC.
export const SUPPORT_MODEL_FALLBACKS=Object.freeze({R04:'C03',E02:'C04'});
export const supportDesignFor=id=>SUPPORT_MODEL_BY_SHIP_ID[id]||null;
export const officialSupportShipFor=id=>
 SUPPORT_MODEL_BY_SHIP_ID[id]?id:SUPPORT_MODEL_FALLBACKS[id]||null;
if(SUPPORT_MODEL_DESIGNS.length!==13||
 new Set(SUPPORT_MODEL_IDS).size!==13||
 new Set(SUPPORT_MODEL_DESIGNS.map(m=>m.skillId)).size!==13)
 throw Error('I tredici modelli devono avere tredici passive distinte');

// 11 December: each defeated Guardian unlocks the corresponding Support
// for an individual Shop purchase at native rarity. No automatic gift.
export const APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT=Object.freeze({
 ionic:'N00',plasma:'C01',refrigerant:'C02',void:'C03',metallic:'R01',
 cryogenic:'E01',aerial:'C04',radiant:'L01',mineral:'L03',gravity:'L02'
});
export const RESERVED_CAMPAIGN_SUPPORT_MODELS=Object.freeze(['R02','E03','L04']);
export const campaignSupportForElement=element=>SUPPORT_MODEL_BY_SHIP_ID[APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT[element]]||null;
if(Object.keys(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT).length!==10||
 new Set(Object.values(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT)).size!==10||
 Object.entries(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT).some(([element,id])=>SUPPORT_MODEL_BY_SHIP_ID[id]?.elementId!==element)||
 RESERVED_CAMPAIGN_SUPPORT_MODELS.some(id=>!SUPPORT_MODEL_BY_SHIP_ID[id]||Object.values(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT).includes(id)))
 throw Error('Associazione Supporti dei dieci Guardiani incoerente');
