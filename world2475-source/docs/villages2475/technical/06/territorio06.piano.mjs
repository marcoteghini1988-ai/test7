// territorio06.piano.mjs — dati di progetto, metri.
// Ogni terna è [a,b,z]. Origine all'ingresso, +a verso il cuore,
// +b a destra nella vista frontale, z in alto.
export const punti = {
  ingresso:[0,0,0], officina:[44,-5,2], ovest:[102,7,0],
  est:[125,0,0], casa:[166,-8,2], cucina:[208,17,3],
  filtri:[267,8,5], bivio:[305,12,6], vestibolo:[310,30,5],
  osservatorio:[338,44,4], chiusa:[401,4,9], arena:[409,2,9],
  scarico:[421,-12,9], nicchia:[58,-17,1],
  banco:[51,-13,2], dispensa:[183,3,2.5], finestra:[182,-3,2.5],
  ascolto:[274,-4,5], decantatori:[282,-11,4]
};

// Estremi nominati condivisi = giunzione fisica. Gli altri punti
// definiscono l'asse della superficie. Larghezza libera fra parapetti.
// Tutti gli archi sono pedonali e bidirezionali quando aperti.
const via = (da,a,larghezza,controlli=[],stato="libero") =>
  ({da,a,larghezza,controlli,stato});

export const vie = [
  via("ingresso","officina",1.9,[[22,-12,1]]),
  via("officina","ovest",1.8,[[59,14,1],[81,20,0]]),
  via("ovest","est",1.8,[[114,4,0]],"giunto"),
  via("est","casa",2.1,[[148,-12,1]]),
  via("casa","cucina",1.9,[[186,12,3]]),
  via("cucina","filtri",2,[[232,4,4],[250,-3,4]]),
  via("filtri","bivio",1.8,[[286,17,5]]),
  via("bivio","chiusa",1.8,[[326,-5,7],[347,-11,8],[365,3,9],[385,12,9]]),
  via("chiusa","arena",2,[[405,2,9]]),
  via("arena","scarico",2.2,[[414,3,9],[420,0,9],[424,-6,9]]),
  via("scarico","decantatori",1.7,[[410,-22,8],[383,-27,7],
    [358,-22,6],[332,-29,5],[306,-23,4]],"asciutto"),
  via("officina","banco",1.7,[[46,-10,2]]),
  via("banco","nicchia",1.6,[[55,-13,1.5]]),
  via("casa","dispensa",1.8,[[170,0,2],[176,5,2.2]]),
  via("dispensa","cucina",1.8,[[191,0,2.6],[201,8,2.9]]),
  via("dispensa","finestra",1.6,[[180,1,2.5]]),
  via("filtri","ascolto",1.8,[[268,0,5]]),
  via("ascolto","decantatori",1.8,[[280,-6,4.5]]),
  via("bivio","vestibolo",1.7,[[302,22,5.5]]),
  via("vestibolo","osservatorio",1.6,[[315,39,5],[324,47,4]],"oscuro"),
  via("osservatorio","vestibolo",1.6,[[332,35,4],[323,29,4.5]],"oscuro")
];

export function superficie(v) {
  const asse=[punti[v.da],...v.controlli,punti[v.a]];
  const metri=asse.slice(1).reduce((s,p,i)=>
    s+Math.hypot(...p.map((x,j)=>x-asse[i][j])),0);
  return {asse,metri,larghezza:v.larghezza};
}

export function raggiunti(inizio,aperti) {
  const visitati=new Set([inizio]), coda=[inizio];
  for (const p of coda) for (const v of vie) {
    if (v.stato!=="libero" && !aperti.includes(v.stato)) continue;
    const q=v.da===p?v.a:v.a===p?v.da:null;
    if (q && !visitati.has(q)) {visitati.add(q); coda.push(q);}
  }
  return visitati;
}

function verifica(ok,messaggio) {if (!ok) throw Error(messaggio);}
for (const v of vie) verifica(superficie(v).metri>0,"Superficie vuota");
for (const giunto of [false,true]) for (const oscuro of [false,true]) {
  const stati=[...(giunto?["giunto"]:[]),...(oscuro?["oscuro"]:[])];
  const r=raggiunti("ingresso",stati);
  verifica(r.has("arena")===giunto,"Accesso arena");
  verifica(r.has("osservatorio")===(giunto && oscuro),"Dipendenza ramo");
}
const ritorno=vie.find(v=>v.stato==="asciutto");
verifica(ritorno.da==="scarico" && ritorno.a==="decantatori","Sbocco ritorno");
verifica(raggiunti("decantatori",["giunto"]).has("ingresso"),"Rientro dai filtri");
