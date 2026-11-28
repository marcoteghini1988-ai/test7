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

![Sei fronti italiani](preview-it.png)

La descrizione delle meccaniche, dei controlli e dello stato di inserimento è in `docs/LOTTO_BINARIO_FUOCO_2026-11-28.md` alla radice del repository.
