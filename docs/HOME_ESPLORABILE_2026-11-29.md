# Home esplorabile — 29 novembre 2026

La home precedente resta integra in `src/HomeScreen.jsx`. Il suo stato prima
della sostituzione è salvato sul ramo remoto
`backup/home-prima-esplorazione-2026-11-29`, puntato al commit
`22279eff07a64c2e88fac844cf4a2fce8e455ad8`. Per ripristinare la home
classica basta reimportare `./HomeScreen` in `src/App.tsx`; per ripristinare
tutto il progetto usare il ramo di backup.

La nuova home usa `src/ExplorationHome.jsx`, il suo CSS e due WebP HD
in `public/exploration/` ottimizzati dai PNG originali. I PNG senza perdita
sono conservati in parti verificabili in `asset-sources/exploration/` e si
ricostruiscono con `node scripts/restore-exploration-art.mjs`. La copia StackBlitz
legge le due immagini direttamente dallo stesso SHA GitHub del codice.
Il personaggio è separato dal fondale e cammina su
un grafo di percorsi. Un tocco sul terreno sceglie il punto più vicino del
sentiero; un tocco su un luogo calcola il cammino fino all'ingresso, poi apre
una scheda con la funzione esistente del gioco. Funzionano anche le frecce e
WASD. La camera segue il giocatore su una mappa più grande del telefono.

Luoghi: Officina → Assetto, Mercato → Shop, Arena → Campagna/Riprendi/PvP,
Contratti → Missioni. Il menu Mappa contiene anche Scommesse, Classifica,
Regole, Impostazioni e la Sfida del giorno dal settore 61. L'header risorse,
il widget cantiere e tutti i modali della home precedente restano collegati
all'App esistente. Nessuna progressione o meccanica di battaglia è cambiata.

Il primo aggiornamento del movimento usa `explorer-walk-4dir.webp`: sedici
fotogrammi originali in quattro righe (schiena, fronte, profilo sinistro e
profilo destro). I passi avanzano in base alla distanza realmente percorsa,
con gambe e braccia alternate; quando si ferma compare una posa stabile della
direzione raggiunta. Tornando indietro il personaggio mostra il viso. Il PNG
HD corrispondente è ricostruibile dalle parti verificate nel manifesto.
Restano da approfondire le collisioni con i margini del percorso e le
animazioni per interagire con i luoghi.

## Revisione del passo e dei sentieri

La velocità di camminata della prima bozza è stata ridotta da 235 a 100
unità della mappa al secondo. La cadenza dei sedici sprite segue la distanza
percorsa e resta coerente con il passo più lento. I tracciati sono stati
riallineati alle pietre visibili: vicino al ruscello il personaggio aggira
l'acqua sulla sponda sinistra; i rami verso l'Officina e il Mercato finiscono
davanti ai rispettivi ingressi. Contratti si raggiunge dalla strada presso
lo stagno.

I tocchi fuori dal corridoio lastricato non avviano un movimento e mostrano
brevemente l'indicazione di restare sulla strada. Luoghi, frecce e WASD
continuano a usare il grafo dei sentieri. Le posizioni salvate dalla bozza
precedente sono riportate sul tracciato al caricamento. Il corridoio è
volutamente conservativo vicino all'acqua: la larghezza e gli ultimi bordi
andranno rifiniti con il collaudo su telefono.
