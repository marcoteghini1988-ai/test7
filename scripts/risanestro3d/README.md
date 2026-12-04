# Risanestro · Comune · modello 3D originale

Riferimenti approvati: `public/assets/support-machines/risanestro/common-front.webp` e `common-rear.webp` (non alterati). Ricostruzione originale in geometria volumetrica: cupola composta da otto scocche di titanio perlato, nervature/borchie, gemma turchese sfaccettata frontale, turbina reale posteriore, sottoscocca e sei tentacoli robotici a sei segmenti ciascuno. Nessun piano con texture della carta, nessun asset di terze parti. Riflessi fisici PBR richiedono ambiente illuminato; il modulo non crea una scena o un renderer separato.

Runtime: `createRisanestroModel(THREE)` da `src/risanestro3dModel.js` ritorna `{group, body, update(tSeconds, healingIntensity = 0), dispose()}`. +Y alto, +Z fronte. Usa update con tempo monotono e valore cura normalizzato [0,1] dal gioco; le articolazioni, la turbina e l'intensità ciano sono visual-only. Il modulo non applica alcun effetto di gioco. Le mesh statiche sono raggruppate per materiale (128 mesh totali incluse tutte le articolazioni), con geometrie riutilizzate nei giunti. Il GLB rappresenta la posa a t=0; la posa animata runtime è gestita dal modulo.

Riproduzione da radice:
```
node scripts/risanestro3d/export.mjs
mkdir -p /tmp/risanestro-model-qa
blender -b -t 8 -P scripts/risanestro3d/render.py -- "$PWD" /tmp/risanestro-model-qa
```
Sono state verificate visivamente tre inquadrature della stessa geometria GLB (fronte, retro, diagonale) in Blender/Cycles.
