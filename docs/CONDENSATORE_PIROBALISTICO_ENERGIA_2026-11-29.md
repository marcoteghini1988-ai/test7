# Condensatore Pirobalistico — consumo Energia approvato

29 novembre 2026. L'autore, dopo la spiegazione della carta, ha chiesto
che consumasse Energia e ha approvato con «ok procedi» il costo proposto.
La modifica riguarda soltanto `weapon-designed-plasma-condensatore-pirobalistico`
e le sue due evoluzioni. ID, danni, durata, rarità e bersagli restano invariati.

## Regola corrente

Un colpo durante il turno di posa, un bersaglio valido e copertura/Difese
ordinarie. Nessuna Bruciatura. Va negli scarti alla normale scadenza.
Il motore sceglie automaticamente il livello più alto pagabile:

| Arma | Base: gratis | Medio: 1 carica Fuoco | Massimo: 2 cariche Fuoco |
| --- | ---: | ---: | ---: |
| Rara | 18 HP | 30 HP | 42 HP |
| Epica | 43 HP | 71 HP | 100 HP |
| Leggendaria | 61 HP | 102 HP | 141 HP |

Sono gli stessi valori nominali precedenti; i modificatori di combattimento
continuano a determinare gli HP effettivi. Il costo non cresce con la rarità.
Il limite è due cariche, anche se la riserva è maggiore. Il conteggio
precedente delle carte fisiche, senza consumo, è superato per questa famiglia.

| Riserva iniziale | Spesa | Risultato del consumo |
| --- | ---: | --- |
| Nessuna Energia Fuoco | 0 | Colpo base |
| Una Comune | 1 | Carta esaurita negli scarti |
| Due Comuni | 2 | Entrambe negli scarti |
| Una Rara, due cariche | 2 | Carta esaurita negli scarti |
| Una Epica, tre cariche | 2 | Una carica rimane sulla stessa carta |
| Una Leggendaria, quattro cariche | 2 | Due cariche rimangono sulla stessa carta |
| Due Rare | 2 | Si esaurisce la prima; la seconda resta disponibile |

Si usa l'ordine già previsto della pila Energia; non si eliminano carte
con cariche residue. Energie di altri elementi restano intatte. Le
Energie giocate nello stesso turno sono utilizzabili alla risoluzione.

Il pagamento avviene una volta per il lancio, prima della verifica della
Difesa: un colpo intercettato paga comunque. Fuoco disabilitato, Arma
bloccata/silenziata/distrutta o nessun lancio valido non consumano cariche.
Due Condensatori condividono la riserva aggiornata: con tre cariche il
primo paga due e il secondo una. Il Generatore verifica le carte fisiche
rimaste dopo le Armi e non può spendere nuovamente cariche già esaurite.

## Implementazione e presentazione

Il profilo usa `energyCostPerTier: 1`; gli altri profili `energy-tier`
mantengono le loro regole. I vecchi profili installati del Condensatore
leggono il costo corrente dalla definizione della carta. I consumi
usano la stessa funzione della pila Energia, con scarto soltanto a zero.

Gli eventi del colpo includono livello, spesa e contributi delle singole
Carte Energia con cariche prima/dopo. L'anteprima dell'armamento conta le
cariche e le descrizioni EN/IT sono separate dalla grafica. La pila
Energia espone nel testo consultabile il numero effettivo di cariche
residue. Il riscontro visivo del consumo riusa il componente esistente.

Le tre voci aggiunte alla pagina `.maglio-review.html` sono prove della
meccanica con carte testuali: non nuovi fronti HD approvati. Il registro
dei fronti rimane a 64. Illustrazioni e spari dedicati del Condensatore
restano da creare e approvare nel prossimo lotto; il proiettile generico
non viene dichiarato effetto definitivo. Nessuna vibrazione fisica è attestata.

## Verifiche

**93 test mirati passati**, comprendenti:

- Tutte le rarità, entrambi i lati e i due slot, cariche singole/multiple,
  carte parzialmente consumate, pile miste e riserve superiori a due.
- Difesa bloccante, fuoco disabilitato, Arma bloccata/silenziata/distrutta.
- Due Condensatori sulla stessa riserva, Energie nello stesso turno,
  prenotazione del Generatore e vecchio profilo installato.
- Descrizioni EN/IT, anteprima dei danni e fixture della partita reale.
- Regressioni su altre Armi, pila Energia, Generatore, evoluzioni e
  identificatori usati dai renderer React e sospensione delle vecchie esclusive.

Compilazione TypeScript/Vite riuscita per l'app (322 moduli) e per la
pagina di collaudo (300 moduli). Verifica del sorgente con asset remoti,
senza ricostruire l'archivio HD in questa copia locale. Non è stata
ripetuta l'intera suite storica con tutti gli asset del progetto.

Il collaudo dal vivo di questa modifica su StackBlitz è il passaggio
successivo al salvataggio del codice su GitHub; non è attestato dai
precedenti video o dalla sola compilazione.
