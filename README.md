# Città Fulmine · Campagna 2040
Collaudo autonomo e non destinato al merge con il gioco ufficiale. Nessuna modifica a main, Home, Biblioteca, Helios o salvataggi del gioco. Il fondale e gli edifici mantengono lo stesso tema: pietra chiara locale, metallo blu/ardesia, rame brunito, luce condivisa e viali raccordati ai diversi lotti. Si tratta di una scena illustrata a strati, non di una mappa aerea.

## Avvio
Aprire il progetto in StackBlitz usando il ramo di collaudo; `npm run dev` avvia il server statico senza installare librerie. Aprire `index.html` da quel server; la copia HTML distribuita separatamente è autosufficiente e funziona anche offline.

## Cosa provare
1. Toccare la torre, il deposito, l’officina o l’arena nella scena: il rilievo si applica al solo edificio. Con la tastiera si possono raggiungere anche le selezioni nominali.
2. Torre → Entra → Usa il binocolo (oppure toccare il binocolo stesso) → Torna alla finestra → Torna in città. Finestra e binocolo mostrano la stessa composizione della vallata; non è inclusa la soluzione di un indizio.
3. Officina → Restaura · simulazione → Rivedi la rovina. I due stati condividono ingresso, basamento, scala e sito di posa, ma non il tetto e il muro danneggiati.
4. L’arena è visibile e chiusa all’inizio. Nove incontri distinti, da TEN-IONIC-01 a TEN-IONIC-09, possono essere simulati sui personaggi nella scena. Solo completandoli tutti si può aprire l’ingresso e vedere la scheda Soreno Nerqavol / Voltillery. Ripetizioni e restauro non fanno avanzare il contatore.
5. Il collaudo non collega motore di battaglia, premi, economia o dati ufficiali. Lo stato è solo in memoria e si può azzerare.

## Strati e fonti
- `art/terreno-fulmine.webp` è il fondale nuovo (senza strutture). Arena, torre, deposito, le due officine e la sala hanno file separati, non sono ritagli da questa tavola. Le ombre di contatto si compongono in CSS.
- Le figure avatar sono viste renderizzate dai modelli canonici `public/world2475/assets/character-art-compact/` del commit ufficiale `76290c2ad35a48b22748737414c32951e19f649b`. Gli abbinamenti e le battute in questa prova sono provvisori.
- [Registro di partenza](https://github.com/marcoteghini1988-ai/test7/blob/main/docs/REGISTRO_PASSAGGI_CAMPAGNA_2040.md). L’arena segue la mappa in rilievo del settore Fulmine e la qualità volumetrica della Home, non la sagoma dell’arena della Home.
