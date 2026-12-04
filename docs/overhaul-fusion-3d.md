# Fusioni supporto, checkpoint 3D

Implementazione **preview** in `src/overhaul/fusion3dModels.js`. Ogni composizione è ordinata, secondo il motore: 13×13 = **169** supporti possibili. La primaria resta riconoscibile, è creato il telaio volumetrico di interconnessione orientato alla morfologia reale; la secondaria conferisce i suoi organi meccanici distintivi (dorso solare, falci/prismi, ali e piume, accumulatori, corone di cristalli, antler/eclissi, coda articolata, zanne, condensatori). Non si disegnano due supporti interi sovrapposti. Due coppie invertite possono avere statistiche e geometria diversa, mentre una coppia uguale aggiunge moduli gemelli e mantiene due canali.

API:

```js
createFusion3D(THREE, primaryId, secondaryId,
 (T, id, rarity) => createFleet3DModel(T, 'support', id, rarity),
 {progress: 1})
// {group, primaryId, secondaryId, fusionKey, abilityChannels,
//  update(tSeconds, intensityNumber | {primary,secondary}),
//  setTransformation(progress0to1), setAbilityIntensity(primary,secondary), dispose}
```

Frontalità +Z, Y in alto. Progressione 0: geometria primaria; fra 0 e 1: piastre, guide laterali e organi donatore entrano in contatto e si agganciano; 1: composizione montata e animazione continua (rotori, ali, stinger/coda, capsule). I due canali luminosi rispondono all'intensità delle abilità reali, senza decidere alcun valore di gameplay. La primaria passa sempre a rarità Leggendaria nell'arte, come richiesto dalla regola di fusione.

## Verifica

`node --test scripts/overhaul/fusion-models.test.mjs`
- 169/169 firme geometriche distinte: geometrie volumetriche; trasformazioni finite a progress 0, 0.55, 1; entrambi i canali presenti, costi mesh/triangoli limitati, rilascio delle risorse.
- 169/169 vere uscite di `fuseIndependentSupportWithShip`: corrispondenza ID ordinati, HP e HP max preservati, elemento primario invariato, entrambe le passive conservate (anche duplicati); modello costruito dalla coppia restituita dal motore.
- ID non previsti rifiutati.
- Test preesistenti `fleetNextShipFusionCards.test.js` + `officialLiveFusion.test.js`: 11/11.

`CHROME_BIN=/tmp/chromium python scripts/overhaul/fusion-render.py /tmp/overhaul-fusion-qa-final`
- 44 frame WebGL, 11 coppie: stati 0/0.55/1, fronte e retro; include inversioni, combinazioni di morfologie molto diverse e R01+R01. Corrette visibilità scaglie solari e superfici posteriori delle piume sulla base del primo collaudo.
- Il runner autonomo usa i modelli di supporto A/B e, per N00, il modello base ottimizzato; l'integrazione reale deve passare la factory ufficiale Leggendaria.
- Le 169 coppie sono state validate automaticamente, non tutte sottoposte a singola approvazione artistica. È un sistema modulare in vera geometria, non 169 sculture indipendentemente modellate a mano. Abilità e valori non sono stati modificati in questo incarico. La riproduzione della plancia ufficiale e la pubblicazione sono gestite dall'integratore.
