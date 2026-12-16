# Ingresso della prova Fulmine da Helios

L'anteprima usa Home e pergamena di Eclissi Stellare dalla build pubblicata
di `test7` (`main` a `76290c2ad35a48b22748737414c32951e19f649b`).
Nessuna mappa ridisegnata. L'unico punto attivo aggiunto alla pergamena è
l'arena I nella zona innevata, che apre Città Fulmine senza passare dalla
vecchia schermata Campagna. Il resto della navigazione originale non è
oggetto della prova. Produzione, salvataggi e Cripta ufficiali non cambiano.

Il collaudo aggiunge `fulmine.css`, `boot.js` e `fulmine.js`
all'ingresso della build originale. Sviluppo e pubblicazione avvengono a
parte dal ramo ufficiale. La città è un iframe omonimo che riceve
`?vista=citta&cornice=helios` e non ha una propria Home. La città invia
solo lo stato del condotto e le richieste di uscita, una volta verificato
l'iframe e la sua origine. “Mappa Home” torna alla pergamena, mentre
“Vedi il condotto nella Home” torna alla scena di Helios e mostra il filo
acceso sul terreno solo se la Centrale è stata restaurata. Le vittorie
di collaudo e i crediti di prova restano simulati.
