# Carte a tutta immagine

Il primo esempio approvato è **Lanciafiamme a Ventaglio**, nelle quattro rarità. Adottare il criterio una famiglia per volta dopo aver verificato gli originali e ricevuto l'approvazione per quelle immagini. Le altre carte conservano il proprio fronte finché non vengono scelte esplicitamente.

## Come comporre il fronte

- Usare un'illustrazione verticale 2:3 fino agli angoli arrotondati. Tenere liberi gli spazi per le scritte. Evitare cornici, fasce, bagliore globale e animazioni. Per il contrasto basta una leggera ombra locale.
- In alto leggere nome, categoria con il suo simbolo e, se presente, glifo dell'elemento. Tenere distinti categoria, elemento e rarità. Usare gli accenti di `src/fleetNext/cardCategory.js` sul simbolo o sull'etichetta. Robot Attack usa #FF594C, Strategia #FFB24D e Counter #45CFE5.
- Lasciare riconoscibile il soggetto al centro. In basso evidenziare una cifra primaria solo se significativa, quindi spiegare in breve cosa succede, a chi e con quali eccezioni. Riportare costo e durata pertinenti, compreso un costo esplicitamente zero. Evitare di ripetere regole ordinarie.
- Chiudere con la rarità scritta. La finitura deve distinguersi a immagine ferma. Usare grafite per Comune, bronzo per Rara, argento per Epica e prisma statico per Leggendaria.
- In miniatura privilegiare i glifi, il nome, il dato principale e la rarità. In mano mantenere la cifra sopra i comandi della plancia. In esame mostrare tutte le righe, anche nelle finestre strette.

## Scheda facoltativa per una nuova famiglia

Copiare solo le righe applicabili. I campi fra parentesi quadre si ricavano dalle definizioni ufficiali e dalle traduzioni approvate.

| Campo | Contenuto |
| --- | --- |
| Identità | [ID esatto della variante] · [nome IT e EN] · [originale approvato] |
| Categoria | [categoria e simbolo della fonte] |
| Elemento | [elemento e glifo, se previsto] |
| Rarità | [nome e finitura] |
| Attivazione | [quando si attiva] |
| Azione | [verbo, bersaglio o bersagli, effetto] |
| Dato primario | [valore ufficiale e unità, se presenti] |
| Risorse e tempo | [costo] · [durata] |
| Eccezioni | [deroghe che cambiano la decisione del giocatore] |

### Esempi di ordine di lettura

| Famiglia | Corpo della carta |
| --- | --- |
| Robot Attack · Lanciafiamme Comune | ATK 7 HP · Colpisce Madre e Supporti. Ignora la copertura della Madre. · 0 Energia · 1 turno |
| Strategia | [istruzione] · [bersaglio] · [eventuale condizione] |
| Difesa / Counter | Quando [evento], [difesa o risposta] · [limite se esiste] |
| Macchina Madre | [HP della variante] · [attivazione e abilità ufficiale] |
| Supporto | [HP del Supporto] · [abilità e bersaglio ufficiali] |
| Altre categorie | [azione o proprietà distintiva] · [condizioni pertinenti] |

Omettere ATK dove manca un attacco. Se una statistica non è definita, ometterla. Per il Lanciafiamme, le Difese seguono la regola ordinaria. È essenziale esplicitare sia i bersagli multipli sia l'eccezione alla copertura.

## Implementazione e controllo

1. Conservare ID, bilanciamento, riferimenti artistici precedenti e salvataggi. Esportare soltanto l'arte senza testo. Per il Lanciafiamme i WebP in `public/assets/fleet-weapon-fronts/full-bleed` derivano dai primi tre riquadri della tavola originale e dall'originale separato della Leggendaria.
2. Collegare le varianti esplicite in `src/fullBleedCard.js`. Ricavare i campi dalla fonte di gioco vigente e verificare la stampa contro il motore. Il Lanciafiamme usa i testi fanFragment e i danni strategici 7, 17, 41 e 57 HP. Non trasferire posizioni di array o regole d'arma ad altre categorie.
3. Comporre il testo a runtime con `FullBleedInk` sopra l'immagine o con `FullBleedFace` per il fronte intero. Adattare glifi e righe ai campi presenti. Tenere le lingue fuori dall'arte e seguire `normalizeCardTextLocale` per il ripiego in inglese.
4. Verificare telefono e Fold, mano, esame, collezione, Mercato e rivelazione. Cambiare lingua a vista aperta, controllare che la cifra corrisponda alle regole, confrontare una famiglia estranea e provare il recupero della grafica precedente. Eseguire `node --test src/fullBleedCard.test.js src/fanFragmentIntegration.test.js` e controllare il peso della build Pages.

## Base vettoriale comune

`src/cardFrontLayout.js` è la fonte unica delle posizioni nel piano 650 × 975. `CardFront` in `src/FullBleedCard.jsx` prende un'illustrazione e i dati della carta. `CardInk` rende lo stesso livello SVG trasparente quando il contenitore ha già un'immagine. Per una nuova anteprima usare, ad esempio,

```jsx
<CardFront art={illustrazioneApprovata} fields={{
  name: titolo, category: categoria, glyph: tracciatoCategoria, accent: coloreCategoria,
  elementGlyph: tracciatoElemento, elementColor: coloreElemento,
  tier: indiceRarita, rarity: nomeRarita, primary: datoPrincipale,
  lines: [effetto, eccezione], cost: costo, duration: durata
}} />
```

Fornire i glifi come tracciati SVG su 64 × 64 o usare le chiavi disponibili. L'indice della finitura va da 0 a 3. Omettere i campi facoltativi assenti. Ogni riga mantiene il centro assegnato, con l'etichetta di categoria allineata a sinistra vicino al simbolo. Anche quando rimane soltanto costo o durata, lo spazio vicino resta libero. Il renderer riduce il corpo della singola riga se supera la sua larghezza. Se la traduzione perde leggibilità, abbreviare il testo prima di approvare la carta. In miniatura si omettono le due righe esplicative e quelle delle risorse, senza ricentrare le altre. L'esame conserva tutte le righe.
