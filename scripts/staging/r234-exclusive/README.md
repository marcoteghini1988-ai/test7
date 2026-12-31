# R234 — Ultima Brace / Last Ember (Fuoco)

**Decisione approvata 31/12/2026, 15:00 CET:** Robot Attack leggendaria Fuoco, unica, senza evoluzioni di rarità. Un colpo nominale da 90 HP, oppure 145 HP se la propria Madre viva ha al massimo il 50% degli HP massimi. Nessuna Energia; durata 1 turno. Affinità e difese restano quelle del motore. ID stabile `weapon-dischi-last-ember-l`; una copia massima nel posseduto e nel mazzo; ottenibile una sola volta nella Camera dei Dischi di Rame, Sala del Disco Segreto. Non acquistabile nei pacchetti ordinari e non assegnata al mazzo iniziale.

Il **pacchetto esclusivo** attribuisce sette carte ufficiali Fuoco distinte: 3 Comuni, 2 Rare, 1 Epica, Ultima Brace garantita. Il frammento speciale è quello realmente ottenuto nel Cantiere e consumato dal piedistallo. Se una prova precedente aveva già aperto il baule ed esposto il pacchetto (`usato`, stato sala 2=3), l'apertura rimane disponibile; non occorre ottenere di nuovo il frammento. Il wallet conferma un solo accredito e conserva la ricevuta `fuocoEmberPackCards` nel salvataggio, con trasferimento native delle carte in Assetto. Nessun placeholder o ricompensa preview viene riconosciuto come accredito.

## Sorgente riproducibile e ambito

Le esclusive della campagna (Cuore della Faglia, Occhio del Maestrale, ecc.) sono integrate nel catalogo ufficiale runtime del collaudo, servito dal loader di `main` puntato allo stage. R234 segue tale struttura; non altera il vecchio catalogo `src/` della versione non pubblicata, per non confondere due build differenti. Il sorgente nativo di partenza è il bundle `dist-stage/assets/index-4C3M3Nce.js` alla revisione stage R233 `245e950bfb641279dc4a62d83975cd9517ef1126`. Il patcher applica sostituzioni esatte, fallendo se il sorgente non coincide. Include registrazione canonica, descrizioni IT/EN, attacco, limiti, esclusione pool ordinari, ricevuta atomica e grafica/effetto tematico. Il file `patch-dischi-pack.py` va applicato **dopo** il patch fiamma indipendente di R234, mantenendolo intatto.

```
python scripts/staging/r234-exclusive/patch-bundle.py index-r233.js index-r234.js
python scripts/staging/r234-exclusive/patch-dischi-pack.py dischi-con-fiamma-r234.js dischi-r234.js
node scripts/staging/r234-exclusive/test-engine.mjs index-r234.js
```

Illustrazione originale ImageGen, 1024×1536 WebP, senza scritte; testata a parte nel formato originale. Il fronte inglese completo è l'asset di ripiego, 650×975, ottenuto con il font Eclissi e i simboli ufficiali del runtime (`render-face.py`). La faccia nativa del gioco usa lo stesso artwork e campi IT/EN live, non il testo raster. I due asset appartengono allo stage `dist-stage/campagna/dischi-rame/art/cards/`, con MIME `image/webp`.

Nessuna variazione al bilanciamento generale, agli altri pacchetti, alle ricompense delle altre sale o ai criteri di campagna. Collaudi automatici e risultati browser separati dal collaudo fisico del proprietario.
