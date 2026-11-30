# Voltillery — prima Macchina Madre in forma di carta

L'autore ha approvato in chat il 30 novembre 2026 le anteprime Comune, Rara,
Epica e Leggendaria corrette dopo il confronto con le quattro basi ufficiali.
Identità interna invariata: `N00`. Il nome pubblico della madre è Voltillery;
l'elemento primario è Fulmine (`ionic`). Le carte madri si possiedono e si
equipaggiano nella collezione, ma non entrano nel mazzo da 40 carte.

## Grafica collegata

- Fronti senza testo: `public/assets/mother-cards/voltillery/{common,rare,epic,legendary}-text-base.png`, 3072×4608.
- Sorgente fronte/retro di ogni evoluzione e simbolo di categoria:
  `asset-sources/mother-machines/voltillery/`.
- Composizione riproducibile: `scripts/compose-voltillery-bases.py`.
- Cornici: PNG del 24 novembre in `docs/riferimenti-carte/basi-rarita-ufficiali-2026-11-24/`;
  Comune grafite, Rara bronzo, Epica argento, Leggendaria cristallo prismatico.
- Elemento: adesivo Fulmine `elementi/fulmine.png` del 24 novembre nello slot
  destro. Simbolo Macchina Madre della proposta approvata nello slot sinistro.
  Il pannello interno è blu elettrico; la finitura esterna della rarità resta.

`MotherMachineCardFront.jsx` sovrappone nome, categoria, elemento, statistiche,
attacchi e rarità a SVG. Le stringhe EN/IT e i valori sono separati dai PNG in
`motherMachineCards.js`, con inglese predefinito. Shop e Hangar mostrano la
rarità effettiva e permettono di ingrandire la carta. Le statistiche vengono
dal bilanciamento madre, non dai valori incorporati nell'immagine.

## Coerenza delle Energie e stato degli attacchi

Il Generatore del gioco conta **Carte Energia fisiche** di qualsiasi elemento:
due per il colpo rapido e quattro per quello potente. La saetta Fulmine indica
l'elemento della madre; non è un requisito di due o quattro carte Fulmine.
La dicitura precedente «Lightning Energy» nelle anteprime raster era
fuorviante ed è corretta in «Energy Cards» nei testi del gioco.

La carta Epica raffigura gli emettitori laterali e descrive il Doppio Arco;
la Leggendaria descrive la Scarica Combinata. Il motore attuale applica ancora
un solo colpo del Generatore per prenotazione: la scelta del secondo bersaglio,
la risoluzione dei due attacchi e i relativi effetti in battaglia vanno
progettati e collaudati nella fase successiva concordata con l'autore.
Le illustrazioni fronte/retro sono conservate, ma le immagini del modello
in battaglia non sono state sostituite in questo inserimento della carta.

## Verifica

`node --test src/motherMachineCards.test.js` controlla i quattro PNG HD,
la mappatura Fulmine, le statistiche per rarità e i testi EN/IT.
`npx tsc -b` e `npx vite build` hanno completato. Rendering SVG delle quattro
rarità verificato dal renderer React con Vite SSR. I test generali storici
possono contenere asserzioni antecedenti alla sospensione delle 120 esclusive.
