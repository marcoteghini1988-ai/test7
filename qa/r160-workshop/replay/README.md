# R160 | Officina delle Maree (Acqua) — candidate QA

Preserves city and both confirmed room paintings, official machines, guides/dialogues, level/mechanics, and the original 245-pose motion timeline. Changes ONLY the two Acqua technicians. New authentic 448×600 native Blender renders from licensed Microsoft Rocketbox occupational meshes/UV textures, 20 samples, real source normal maps. The female technician uses compatible construction workwear with the previous head and ponytail. The support technician uses a different professional coverall body and previous head, with sea-green workwear and actual UV-retroreflective bands on the jacket/sleeves, no conspicuous orange belt. Original texture grain remains. No raster enlargement, detached limbs, flow interpolation, or edit to the animation ledger. Native sole locked at 91.3% pivot. Body heights are grounded on room door/bench proportions; working hand reaches calibrated from native frames at the painted rear ends of worktops, dry aisle.

Reproduce the art from immutable source assets:

```
python fetch-models.py
# Fetch the existing licensed motion source at its pinned revision:
for part in 00 01 02; do curl -fsSL "https://raw.githubusercontent.com/marcoteghini1988-ai/test7/1fb1bfbcceca959089a689a9c7dab830c188e3c5/scripts/staging/r24-native-clerk/commessa.glb.part${part}" -o "rocket/native.part${part}"; done
cat rocket/native.part* > rocket/native.glb
sha256sum rocket/native.glb # e11a8aa1b3561da04b9c403c4685ada8dd7f4215fca348b76b1758bb281f2e34
python paint-marine-uv.py
blender -b -t 4 --python render-workshop.py -- workshop-acqua-mother all
blender -b -t 4 --python render-workshop.py -- workshop-acqua-support all
python pack-workshop.py workshop-acqua-mother workshop-acqua-support
```

Source rig/model provenance and SHA-256 verified by `fetch-models.py`. Original MIT Rocketbox license retained in existing staging crew directory. The precise artist-rendered files are checked into the isolated candidate (not stage or main). The baseline `89ee5fd23225e57dc13299d364709a28ef19213c` remains unchanged. Use guarded `install.py` to install exact generated assets with the code patch; do not overwrite a later incompatible source file. Native Chromium QA runs in the isolated branch from game Home through element city and workshop. This is emulation, not physical Fold verification.
