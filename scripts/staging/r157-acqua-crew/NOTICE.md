# R157 — Central Acqua technicians, whole-body HD

Stage-only regional rendering and task geometry for both rooms in the existing Central Acqua. Retargeting uses licensed Microsoft Rocketbox Female_Adult_04 (Mira, f004) and Male_Adult_05 (Ennio, m009) FBX with original UV texture/normal sets; native BIP actions from the game's R24 clerk GLB supply walk, pivot and mid-work motion. No per-limb raster layers, screen-space texture transfer, morphing or per-frame anatomy scaling. The whole body and chamber perspective are preserved, with ground registration by rigid translation. Both technicians use custom cool-teal textile grading in source material UV space; work uses real hand pose and construction uses a rigid hand-attached wrench.

Rocketbox: https://github.com/microsoft/Microsoft-Rocketbox (MIT license). Source files:
- Assets/Avatars/Adults/Female_Adult_04/Export/Female_Adult_04.fbx
- Assets/Avatars/Adults/Male_Adult_05/Export/Male_Adult_05.fbx
- respective Textures/f004_* and m009_* body/head color/normal and opacity_color.tga
- game's existing scripts/staging/r24-native-clerk/commessa.glb.part00/01/02.

Place the exact source assets under rocket/ (native.glb assembled from existing 3 parts). Reproduce:
`blender -b -t 4 --python render.py -- mira full`
`blender -b -t 4 --python render.py -- ennio full`
`python pack.py mira; python pack.py ennio`
Each role has 682 320×384 lossless full-body tiles arranged in eleven WebP sheets (8×8 max, 64 per page). Register tips in normalized 160×192 semantic units; the renderer never changes the CSS worker dimensions during a sequence. 
Stage only: run `python install.py dist-stage`. The two worker motion records and art groups are verified by SHA256 manifests. Existing native Luce and other regions remain unchanged.
Acqua task targets were measured from exact approved landscape/portrait room images: Mira on the dry base in front of actual installed tank valves; Ennio on rear raised walkway, at turbine hub when maintaining normal production, above respective intake positions during upgrade. A registered original platform lip strip remains in front of boots. Existing wallet, deposit balances, speed-up and restoration flow are unchanged.

Canonical frame 0191 equals 0032 (same exact orientation/pose). Packer maintains byte-identical registered transition boundaries.
