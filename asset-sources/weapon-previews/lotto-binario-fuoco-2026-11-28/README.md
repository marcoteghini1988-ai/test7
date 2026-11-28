# Lotto Binario / Accoppiatore / Obice

Sei fronti da approvare; direzioni autorizzate il 28 novembre 2026. Nessuna nuova immagine è stata promossa nel registro pubblico di gioco.

- `art/`: sei illustrazioni originali, senza testo né cornici.
- `text-free/`: sei basi RGBA 3072 × 4608 con cornici e simboli ufficiali.
- `fronts/en/` e `fronts/it/`: fronti completi nelle due lingue.
- `text/en/` e `text/it/`: livelli SVG separati.
- `manifest-review.json`: identità, parametri, stato e verifiche.
- `verifica-fronti.json`: confronto pixel con le cornici ufficiali.
- `verifica-effetti.json`: 25 casi del motore e descrizione dell'esportazione audiovisiva.

I PNG nativi sono versionati senza modifiche in `chunks/`, con dimensioni e hash in `archive.json`, secondo il formato già usato per i fronti del progetto. Ricomporli con `node scripts/previews/lotto-binario-fuoco-20261128/restore-assets.mjs` dalla radice; il catalogo di esportazione lo fa automaticamente. La ricomposizione conserva ogni byte dei PNG verificati.

![Six English card fronts — default presentation](preview-en.png)

![Flight and contact comparison — effect revision 2](comparison-en.png)

English is the default for every card field. The Italian sheet is a
translation reference only. All six original English fronts are retained
byte for byte; see `verifica-revisione-inglese.json`. Revision 2 separates
the Binary plasma mass, Coupler needle and Howitzer shell, including their
timing, impact, sound and haptic cues. New fronts and effects await approval.

La descrizione delle meccaniche, dei controlli e dello stato di inserimento è in `docs/LOTTO_BINARIO_FUOCO_2026-11-28.md` alla radice del repository.
