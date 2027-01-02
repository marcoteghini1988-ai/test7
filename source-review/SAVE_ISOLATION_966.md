# Collaudo Robot Attack 966 — isolamento dei salvataggi

La nuova prova usa una copia autonoma del salvataggio del collaudo dal quale viene aperta. Al primo accesso copia i soli dati del corrispondente profilo di collaudo, non il gioco ufficiale. Le modifiche successive, incluse apertura e acquisto dei pacchetti, rimangono nella copia. Non riscrive il salvataggio del collaudo generale R259, né lo sincronizza automaticamente in direzione opposta.

Il nuovo writer conserva nella copia i nove campi di ricevuta delle città che il normalizzatore 966 può omettere. Se la copia non riesce, il gioco segnala il problema e non ripiega sul salvataggio originale. La copia e i dati ufficiali sono distinti; azzerare la prova non la reimporta automaticamente.

Verifica browser isolata 2 gennaio 2027: profilo R259 con nove campi e ricevuta città, nuovo acquisto Epico di coppia con una carta rivelata (70.000 -> 60.000 crediti), apertura contemporanea della vecchia pagina e scrittura ordinaria (+5 crediti), ritorno alla prova con ricevuta e due carte intatte, verifica di entrambi i salvataggi e chiave ufficiale, reset della sola prova. Nessun errore JavaScript.

Se una copia non riesce e si gioca nel nuovo profilo, al prossimo accesso il gioco conserva questo profilo senza mescolarlo con i dati R259. Il messaggio di copia non disponibile rimane; il vecchio profilo e il gioco ufficiale non sono toccati. Anche azzerando il profilo separato dopo questo recupero non viene reimportato il precedente.
