# Acqua — revisione 2, battaglia ufficiale (30 novembre 2026)

L'autore ha respinto la revisione 1: «e questi li chiami effetti di attacchi acqua?». Il cilindro sembrava vetro e le creste pezzi solidi. I cinque fronti restano approvati; questo rifacimento riguarda gli effetti, senza cambiare meccaniche e senza includere la Torretta Fuoco Leggendaria.

Il Cannone ora emette un getto turbolento deformabile con filamenti che si staccano in gocce; le quattro rarità aggiungono instabilità, aerazione e pelli liquide controrotanti. La Gemellata emette due fronti larghi con schiuma mobile, pieghe aperte e spruzzi. Durante il primo controllo R2 la Gemellata conservava una sagoma da placca: rimossa prima della ripresa finale. Al contatto le membrane si aprono, collassano e lasciano gocce balistiche. Sintesi originale di flusso, spruzzo granulare e brevi risonanze liquide, sincronizzata agli eventi.

## Prova reale

Sorgente `d75b0d9d598e534c94eaee10d7f158f4d869f908`, 900 file verificati nel progetto StackBlitz esistente. Scena originale `OfficialFleetBattle3D`, carte dalla mano, ESEGUI, risposta reale avversaria. Sette casi e 20 proiettili A/B: quattro rarità Cannone, Gemellata ordinaria, Difesa, supporto a 1 HP e cambio bersaglio nel secondo slot. Coperti 0/1/2 supporti e madre. Gli HP sono quelli del motore, incluse affinità e riduzioni; nessun costo o danno aggiunto dal renderer. Nessun errore applicativo nella finestra registrata.

Filmato di **1:13**, selezione dei sette casi alla velocità originale e con audio della stessa scheda; l'originale integrale conserva la preparazione. Nessuna scena ricostruita o audio aggiunto. Controllati fotogrammi della resa in movimento e spruzzi. Questo collaudo non costituisce approvazione visiva dell'autore. La vibrazione fisica richiede ancora verifica sul telefono.

- Video: https://chatgpt.com/library?file_id=libfile_a888f33a0c88819184cf1a99e2fee1a6&account_id=personal
- Originale: https://chatgpt.com/library?file_id=libfile_b063844a95448191b2db2560b30382eb&account_id=personal

## Verifiche e riproducibilità

578 test mirati passati; dopo la correzione finale ripetuti i 79 test Acqua. TypeScript, Vite e struttura passati. Cinque test sui byte dei PNG invariati esclusi localmente perché il checkout parziale non contiene le immagini: nessuna immagine è stata modificata. In browser il PNG Gemellata del commit d75b0d9 risulta 3072×4608. Quattro test del bootstrap confermano che due avvii seguono main, fissando codice e asset allo stesso commit e conservando i dodici script.

Un primo avvio aveva interrotto il download per rete; riavviato correttamente. Al successivo caricamento la risposta GitHub del ramo era in cache: aggiunta una query temporale alla ricerca di main, nel package StackBlitz salvato e nel suo generatore. Il riferimento predefinito resta main. La ripresa finale usa il commit verificato sopra.

Dati, intervalli dei tagli, metadati dei 20 colpi, dimensioni e SHA-256 dei video sono in `verifica.json` e `recording-cases.json`. Il video R1 resta storico respinto per Acqua: non mostrarlo come risultato attuale.


## Approvazione dell’autore — 1 dicembre 2026

Dopo la ripresa finale dei cinque effetti Acqua l’autore ha risposto «ok procedi». Revisione 2 approvata per Cannone Abissale C/R/E/L e Batteria Gemellata Rara. La Torretta Fuoco Leggendaria era esclusa dalla ripresa: il suo stato resta in attesa di giudizio. Nessuna nuova attestazione della vibrazione fisica.
