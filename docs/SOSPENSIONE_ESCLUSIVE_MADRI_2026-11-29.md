# Sospensione delle 120 vecchie esclusive delle madri

Decisione dell'autore, 29 novembre 2026.

Le dieci carte progettate per ciascuna delle dodici madri non rappresentano i
componenti fisici che l'autore intendeva. Le 120 definizioni restano recuperabili
nel catalogo `docs/NUOVO_CATALOGO_ESCLUSIVE_120_2026-11-16.json`, negli ID
originali e nei motori `src/fleetNext/*Engine.js`. Questo è un archivio, non un
catalogo di carte da usare nelle nuove partite.

Le vecchie esclusive sono segnate `archiveOnly` e `playable:false` nel registro.
Non si sbloccano, non entrano nel mazzo, non hanno copie selezionabili, non si
possono potenziare o eseguire e non compaiono come prossimi sblocchi nello Shop.
L'archivio non compare nel gioco: niente carte, linguette o messaggi di
"esclusive sospese" in Shop, Hangar, mazzo, regole o arena. Si recupera
soltanto dai sorgenti e da questa documentazione.
Le copie e i potenziamenti già salvati restano nell'archivio di migrazione
dell'inventario, senza perdita dei progressi storici. Le Carte Fusione dei
supporti restano indipendenti e giocabili secondo le loro regole.
La dotazione minima del giocatore include tre copie di un'Arma comune già
approvata per mantenere la mano iniziale di sette carte dopo la sospensione;
il mazzo CPU completa i 40 posti con carte generiche già presenti.

I nuovi componenti saranno carte proprie della macchina madre, pescate e montate
durante il combattimento. Il montaggio cambierà visibilmente la macchina e le
sue capacità. Quanti pezzi, come funzionano e quali altre carte le completano
saranno discussi in seguito; nessun nuovo effetto è approvato qui.

La fase di progettazione attuale riguarda le Carte Strategia.

## Verifiche e test storici

Il controllo mirato `src/fleetNextArchivedMotherExclusives.test.js`, il mazzo CPU,
le schermate legacy non collegate alle esclusive, il controllo TypeScript e la
compilazione Vite passano. La suite storica completa contiene ancora numerose
prove che richiedono le 120 vecchie esclusive attive: quelle aspettative non
descrivono più il catalogo giocabile e dovranno essere aggiornate in una
successiva pulizia dei test. I test che richiedono gli asset HD vanno lanciati
in un checkout completo con `asset-sources` e `public` presenti.
