# Profilo di distribuzione senza esplorazione libera — 10 dicembre 2026

Decisione dell’autore: conservare l'intero Mondo 2475 esplorabile su GitHub, ma non includerlo nel pacchetto Web/Android del gioco. La nuova Home 3D Helios, la pergamena e le dodici arene sostituiscono l'esplorazione a piedi. Il tredicesimo luogo rimane ignoto al giocatore fino alla conclusione del dodicesimo.

- Conservazione: ramo `archive-before-cleanup-20261210` (commit `a533ed96a139518d8caf69d532f4288803e18a87`), vecchio mondo e sorgenti completi recuperabili; la copia di sviluppo e le anteprime correnti non sono rimosse.
- `npm run build`: build normale di sviluppo, invariata.
- `npm run build:release`: profilo separato, destinazione `dist-release`. Copia le normali risorse del gioco e, nel namespace `world2475`, solo gli otto file Helios e la lista esplicita dei modelli di battaglia in `RELEASE_MACHINE_FILES` (le geometrie originali effettivamente usate, senza copiare il mondo esplorabile). Non include gli asset del vecchio villaggio/territori, i bundle V8, le versioni CPU e la vecchia navigazione. Il pulsante di ingresso del profilo release apre Helios e il ritorno conduce al gioco, non alla V8.
- `npm run test:release-assets`: verifica automatica della separazione. Non distribuire l'intera repository o `dist` come pacchetto finale: usare il profilo release dopo il collaudo completo.

Questo non è ancora un lancio: Home, campagna, salvataggi e interni funzionali devono essere completati e collaudati. Non modifica il sistema attuale di battaglie, carte, progressione o l'anteprima pubblica. Il pacchetto Android e la pubblicazione Web/Play Store saranno affrontati a progetto finito.
