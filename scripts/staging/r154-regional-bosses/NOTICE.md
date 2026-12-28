# R153 — Official regional boss art in high definition

Source pin: `5fee3fba90f57aa1f765d4d641364b0b00f9a03b` in the user's own game repository,
`public/world2475/assets/character-art-compact/boss-character-{id}.glb`.
All seven exact source GLBs retain their approved mesh, UV texture (1536×1536),
native skin, bind and Idle pose. Their SHA-256 digests are recorded in files.json.
The older `world-overhaul/boss-*-portrait.webp` are venue graphics and are not
used as character art. The authorized `asset-sources/reworked113/boss-character-*.webp`
illustrations are visual identity references, not composited backgrounds or new characters.

| Territory | Original boss ID | Model |
|---|---:|---|
| Acqua | 3 | Matriarca Tossica |
| Ombra | 6 | Tavren Qordelis |
| Metallo | 7 | Ionic Sentinel |
| Ghiaccio | 11 | Idra Criogenica, the original three-headed creature |
| Vento | 14 | Averin |
| Fuoco | 2 | Colosso |
| Terra | 19 | Odelio Vencaril |
| Gravità | null | No human or creature invented; official Mother only |

The decoding script restores official meshopt buffers and expands the original
quantized normalized attributes mathematically without altering geometry.
WebP UV pixels are decoded to PNG losslessly for Blender. No synthetic enhancement,
AI redesign, upscaling, or pixel-warping is performed. Blender renders the exact
native figure orthographically from the same arena-facing direction. It uses
a calibration pass to center the real silhouette in the 850×1150 render,
followed by a second physical camera render at full resolution. The final
transparent WebP is cropped with a 4px alpha border, without resampling;
the dialogue head/torso portrait is cropped from that very same render.
Idra's wider 822×762 figure retains the correct creature proportions.

Reproduction:
1. Fetch the seven source GLBs in source/ at the indicated pin and the game's own
   pinned `dist-stage/valigia3d/three/examples/jsm/libs/meshopt_decoder.module.js`
   as `meshopt.mjs`.
2. Run `node decode.mjs`, `blender -b -t 8 -P render.py -- all`, `python pack.py`.
3. With ECLISSI_STAGE_ONLY=1, run install.py against dist-staging. The installer
   validates every ID, alpha asset digest and exact loader anchor; it adds only
   new asset-map paths. Fulmine and Luce are unaffected.

The native arena loader retains the official boss ID, official Mother geometry,
native dialogue and challenge mechanics. The seven static stance renders use
the same physical ground/pair fit as the existing Luce boss-art path; environmental
animation and machine interaction are unchanged.
