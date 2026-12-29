# R160 original native workshop detail refinement

Purpose: refine face, hair, occupational cloth, fixtures and materials of existing regional technicians, not enlarge old sprites or change workshop game mechanics. R158 original compatible humanoid weight rigs, exact motion-source ledger (245 cels), positions, original feet-contact and silhouettes are retained. The official stage path remains `dist-stage/collaudo/officine/crew-r55/`.

## Source and licenses

- Original Microsoft Rocketbox FBX models and native UV color/normal textures: MIT license, existing third-party notice in the game. `rocket-source-manifest.json` pins the same reviewed upstream blobs and SHA256, downloaded by `fetch-models.py`. No protected external game art or copied music.
- Native motion source: same R24 approved original animation source, assembled from GitHub main `scripts/staging/r24-native-clerk/commessa.glb.part00/01/02`, exact SHA256 `e11a8aa1b3561da04b9c403c4685ada8dd7f4215fca348b76b1758bb281f2e34`.
- Models/roles/tints in `profiles.json`; separate Luce base renderer retains original R149 optical worker rig. Acqua layout/contact remains R160 dedicated source; this batch specifically does not change it.
- `paint-ombra-uv.py` and `paint-role-uv.py`: authored surface details on source UV coordinate space (original geometry and texture seams retained), microcontrast and natural task-specific fabric/safety gear. Padded thermal uniforms remove legacy label/crest, retain native pads/reflection, add small original geometric embroidery.
- M002/M006 original auxiliary hair cards caused dark geometric bands in HD. Omit only the defective supplementary card layer; original native textured scalp, identity and silhouette remain. F004 tied hair correction repairs only small native-rest bun shell using original source blonde fibre texture, exact face/head and weighted Head bone retained.

## Reproduce

1. Download exact source models and original motion ledger as in `render-ci.sh`. Blender 4.3.2, Python Pillow/Numpy.
2. Run `python paint-ombra-uv.py` for Ombra after required assets obtained. For other role: `python paint-role-uv.py workshop-CITY-SIDE`.
3. Render original native poses: `blender -b -t 4 --python render-workshop.py -- workshop-CITY-SIDE all`; Luce uses `render-luce.py`. Render close-up guide portrait with same rig/pose: replace `all` with `portrait`.
4. `python pack-detail.py workshop-CITY-SIDE`: original native 504×672 cels, exact alpha, all 245 timeline indices, no rescale. `python merge-pair.py CITY`.
5. `python segment-atlas.py CITY mother` and `... support`, then `python merge-paged.py CITY`. Six motion-phase pages preserve native crop offsets, exact alpha; WebP Q97 additional encoding RGB MSE <20 per nontransparent cell. Page0 replaces the original atlas name; pages 1–5 additional; no duplicated monolithic atlas in published stage.
6. Apply `install-paged.py dist-stage CITY...` only for complete QA-approved pairs. Idempotent exact runtime Acqua R160 base c5dd1ca9 -> pager 6585792b. Asset map only adds the 10 new page MIME paths per city; existing shared immutable raw resources and gameplay unchanged.

## Runtime/performance

`crew-paged.mjs`: both R158 and original R149 Luce paths accept existing old cels and new HD phase pages. Compressed page Blobs cached; only current/upcoming motion phases decoded via ImageBitmap; hidden bay decoded pages released while last rendered canvas retained. Lookahead uses actual frameAt ledger. On any initial page delay, do not advance motion elapsed or skip native pose; account waits in data-hd-page-wait. Page errors and decoded bytes instrumented. No change to movement timing, scale, mechanics, costs, dialogs or catalog.

## QA

`qa-workshops-native.mjs`: actual Home -> map -> region -> Workshop visible-touch route, Android 393×852 and Fold 720×920 DPR2 Chromium touchscreen emulation, no direct scene injection except documented trial fixture. Native face portraits, guide, both work locations, turnaround/walk and original machine catalog tested. Full-body cel and aspect assertions. Sampling contact frame range 24–40; extend 110s when software render slower instead of weakening contact requirement. Direct JPEG evidence. Physical smartphone not yet tested.

Exact candidate blob identifiers in `blob-manifest.json`. A blob's presence is not acceptance; only final QA-reviewed city pairs should be promoted. All QA branches isolated, never published directly.

Ombra final: candidate ae5ac0810f410e16d54563941265aa61489f0c9d, QA run 52474199424 2/2; artifact 18124744765 (393) and 18123684920 (720). Decoded peak ~70.56 MB combined, hidden bay 0, no page wait increase after activation warm-up. Ghiaccio final material pair: candidate b1cba121a5622fb1d9017b9ae23531ab43d773d3, QA run 52476545940 2/2; artifact 18126181689 (393) and 18124968695 (720), both actual UI evidence visually inspected. Native poses 103/105 (393), 116/117 (720); decoded peak ~73.76 MB combined, hidden bay 0, no page wait increase after activation warm-up. Final custom thermal badges and no legacy text/crest. Do not mix earlier thermal candidates with final exact manifest.

Fulmine, Vento, Gravità final batch candidate 12f22b4ca7d068cee5d7821e18e69ba62147e7d2, run 52475886313 6/6. Fulmine evidence 18126201156 (393), 18125717164 (720), Vento 18126076445 (393), 18124679222 (720), Gravità 18126220834 (393), 18124994092 (720), actual UI evidence visually inspected. All 6 device/city cases covered both contacts per actor, guide/catalog, native phase motions; peak decoded ~72.07 MB, hidden 0, no page wait increase after activation warm-up, no errors. Actual motion counts Fulmine 105/107 and 87/87; Vento 96/96 and 111/118; Gravità 79/83 and 106/111.

First release batch: Ombra + Ghiaccio + Fulmine + Vento + Gravità, all final exact pairs 10/10 native DPR2 QA, 50 additional page paths, no monolithic atlas duplicates.

Metallo (Officina della Corona) and Terra final batch candidate b9c6c182e3d927c73b3f0e0ed9b2bf59bb43da05, run 52476456712 4/4. Metallo artifacts 18126062106 (393) and 18125048575 (720), Terra 18125871704 (393) and 18125956853 (720), actual UI evidence visually inspected. Native poses Metallo 75/77 and 99/98, Terra 92/94 and 112/113; all both work contacts/guide/catalog. Peak decoded max76.18MB, hidden0, page wait range unchanged after warm-up, no errors. Twenty additional page paths; exact same crew compatibility.

Luce final candidate 501b61636fb2fccfc2b65531c7448423cc3d7a67, run 52478028569 2/2; artifact 18125683229 (393) and 18125638458 (720), actual UI evidence visually inspected. Native poses 89/90 and 62/105; both contacts, guide, catalog, hidden 0, page wait range unchanged after warm-up, no errors. New crew c17458a44fc7e1f26265b39f9cea8377d185adb4 and workshop index 43d602a6f81a9ce00d656036a62a63fcc92e0d38 add compressed-only prewarm for paged Luce/Acqua, fallback monolithic versions unchanged. Both Luce DPR2 runs verified promise invoked, decodedLegacy=false, compressedPending=0. Existing Luce frames JSON MIME application/json retained; 10 new page paths.

Total 8 cities final exact 16/16 native DPR2 QA. Physical smartphone remains user's manual collaudo. Fuoco baseline same run 2/2 is NOT final due F004 true-native repair; Acqua dedicated render remains ongoing. Do not promote incomplete pairs before final QA.
