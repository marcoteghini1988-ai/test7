# Prossimo lotto Fuoco — Ventaglio e Frammenti — 30/11/2026

Stato: proposta di sei fronti e due direzioni visive; non ancora approvata
dall'autore. Nessuna nuova immagine o animazione è stata creata o inserita.
Il catalogo dei fronti approvati resta a 70.

Richiesta corrente dell'autore: «procediamo con le prossime».
Seguire la sequenza di docs/PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md:
presentare nome/funzione ed effetto, ricevere la correzione o conferma,
poi produrre i fronti con le basi originali; approvare i fronti prima
dell'inserimento giocabile. Non trattare questo documento come approvazione.

## Composizione del lotto

Quattro varianti di Lanciafiamme a Ventaglio e due di Cannone dei Frammenti:
le due famiglie vengono completate senza lasciare rarità intermedie.
La Torretta di Puntamento Piroclastico è rinviata: nel motore il suo bonus
cerca un Personaggio con nome contenente «Artificiere», ma la ricerca del
catalogo corrente non ha identificato una corrispondente carta giocabile.
Non sostituire tacitamente il requisito con «un Personaggio qualsiasi».

Nomi EN proposti, da rivedere insieme all'effetto:
Fan-Shaped Flamethrower / Fragment-Fed Cannon.
Non sono nomi applicati al runtime né una certificazione di disponibilità
commerciale. I nomi e gli ID italiani del catalogo restano invariati.

| ID | Rarità | Danno nominale stampabile | Durata |
| --- | --- | --- | --- |
| weapon-designed-plasma-lanciafiamme-ventaglio | Comune | 7 HP per nave nemica viva | 1 turno |
| weapon-designed-plasma-lanciafiamme-ventaglio-rarity-r | Rara | 17 HP per nave nemica viva | 1 turno |
| weapon-designed-plasma-lanciafiamme-ventaglio-rarity-e | Epica | 41 HP per nave nemica viva | 1 turno |
| weapon-designed-plasma-lanciafiamme-ventaglio-rarity-l | Leggendaria | 57 HP per nave nemica viva | 1 turno |
| weapon-memory-plasma | Epica | 17 + 17 per Strategia negli scarti; tetto finale 204 HP | 1 turno |
| weapon-memory-plasma-rarity-l | Leggendaria | 24 + 24 per Strategia negli scarti; tetto finale 289 HP | 1 turno |

I numeri sono letti dalla tabella quasi definitiva delle 235 Armi e dal
catalogo, non inventati per la grafica. Non applicare un secondo moltiplicatore
strategico ai valori stampati. Restano i modificatori del combattimento.

## 1. Fan-Shaped Flamethrower — direzione proposta

Funzione esistente: un impatto su ogni supporto avversario vivo e sulla
madre, fino a tre navi. La copertura dei supporti non protegge la madre
da questo attacco esteso. Difese e blocchi seguono la pipeline reale.
Non richiede né consuma Energia e non applica Bruciatura persistente.

Illustrazione: modulo fissato lateralmente, camera termica allungata e
bocca a fessura curva; dalla stessa bocca esce una cortina continua di fuoco.
Nessun cannone su quattro piedi o utensile fantasy. Modellabile in 3D.

In battaglia si vede soltanto la cortina emessa: entra dal bordo inferiore
per A e superiore per B, si apre lateralmente e raggiunge i veri bersagli.
Niente palline di plasma o copia dello sparo della Batteria. Il fuoco
si allarga sullo scafo al contatto, con scossone breve e coerente.
Un solo contatto per nave effettivamente colpita, senza inventare colpi
su supporti assenti o distrutti.

Progressione fisica:
- Comune: telaio grafite e fessura termica leggibile.
- Rara: conserva il telaio e aggiunge due stabilizzatori laterali bronzati.
- Epica: conserva i moduli e aggiunge un ponte di raffreddamento in argento.
- Leggendaria: conserva tutto e aggiunge una gabbia prismatica articolata.
Le scie diventano più strutturate, restando la medesima cortina e lo stesso
conteggio di impatti. Niente nuovo elemento o nuova abilità.

Audio proposto: soffio largo di fiamma, poi crepitio sui veri contatti.
Aptica: impulso di apertura e riscontro breve ai contatti reali, rispettando
preferenze e movimento ridotto. Un colpo bloccato usa un contatto di Difesa.

## 2. Fragment-Fed Cannon — direzione proposta

Funzione esistente: conta soltanto le proprie Strategie negli scarti,
cioè le carte con cardRole(id) === 'attack' nel vocabolario interno.
Se nei propri scarti è presente almeno una Energia Fuoco fisica di
qualsiasi rarità, raddoppia una sola volta; applica poi il tetto finale.
Non usa gli scarti avversari e non consuma né rimuove carte dagli scarti.

In formula: danno = min(tetto, (base + incremento × Strategie valide) ×
moltiplicatore), con moltiplicatore 2 se c'è Energia Fuoco negli scarti,
altrimenti 1. Il segnale grafico deve riferirsi allo scarto reale, non
alla pila Energia attiva.

Illustrazione: camera di compressione sospesa in un giogo laterale, con
collettore anulare e segmenti di metallo, anziché il supporto del Ventaglio.
Il colpo è un unico vortice compatto e frastagliato di fiamma, con centro
cavo e filamenti intrecciati: diverso dal fuso del Condensatore.

In battaglia gli scarti coinvolti inviano segnali luminosi verso il bordo
di lancio, restando al loro posto. Il colpo entra da fuori schermo già
condensato in un unico vortice; dimensione/intensità leggono la potenza
reale. Una Energia Fuoco negli scarti rende visibile l'amplificazione,
senza aggiungere un secondo colpo. Impatto: contrazione del vortice e
scarica locale sullo scafo, con una sola reazione al danno effettivo.

Epica: camera e collettore in argento. Leggendaria: conserva questi
componenti e aggiunge un reticolo prismatico esterno riconoscibile.
Nessun cambio di bersagli, conteggi o massimale oltre ai dati della rarità.
Nessuna Bruciatura aggiunta.

Audio proposto: richiamo granulare durante l'alimentazione, rilascio
profondo e singolo impatto. Aptica sincronizzata a carica e impatto,
senza impulsi di danno quando il bersaglio non viene colpito.

## Vincoli di implementazione da verificare dopo la conferma

Il Ventaglio emette weapon-designed-shot con pattern sweep e i singoli
impatti. I Frammenti hanno invece il percorso discard-attacks:
weapon-discard descrive carica e moltiplicatore, mentre il colpo autonomo
finale è marcato independentWeaponShot con weaponContributors.
Non animare due spari per questi due eventi della stessa attivazione.
Con due Armi contribuenti leggere l'attacco effettivo del motore: non
inventare due colpi indipendenti per la sola presenza di due carte.

La presenza dell'Energia negli scarti è un conteggio, non una spesa di
cariche. Questa carta non riusa l'animazione di consumo del Condensatore.
Conservare side A/B, bersagli, Difese, silenziamento, slot bloccati, scadenza,
interruzione scena, suono/aptica e riduzione del movimento.

## Fonti lette

Verifica sul main 0cf81e0b9bb02bf0ffe7949b8d14d3892e055d07:
- src/fleetNext/designedWeaponCards.js
- src/fleetNext/discardWeapon.js
- src/fleetNext/weaponRarityEvolutions.js
- src/fleetNext/weaponBalanceCalibration.js
- src/fleetNext/newCardEffects.js (discardWeaponCharge)
- src/fleetNext/combat.js (resolveDesignedWeaponShots, escortPassive,
  risoluzione independentWeaponShot)
- src/fleetNext/rules.js (cardRole)
- src/fleetNext/approvedWeaponIntegration.json: le sei nuove varianti
  non figurano tra i 70 fronti approvati.
- docs/VALORI_QUASI_DEFINITIVI_235_ARMI_2026-11-22.md
