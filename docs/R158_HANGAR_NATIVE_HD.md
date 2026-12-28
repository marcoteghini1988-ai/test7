# R158 — Hangar Home: native HD (stage/collaudo)

Scope: Tessa (Mother), Rafi (first Support), Noran (second Support). The approved R123/R124 actor identity, 3D geometry, personalized texture UVs, native 24 Hz whole-body motion timeline (245 cels), positions/grounding, work/turn/walk/stop and dialogue/swap mechanics are unchanged. Shop Lia was already a 330×390 native, 155-cel 30 Hz whole-frame actor; the 11 shops were audited without swapping her art.

## Source and rights

The already approved source is Microsoft's RocketBox avatar/animation library:
https://github.com/microsoft/Microsoft-Rocketbox · MIT License, Copyright (c) 2020 Microsoft.
The exact MIT notice is already shipped in `dist-stage/licenses/rocketbox-hangar-r33.md` (blob a193b5aa7b9d411ce86df00583f54e3ebb2a75f3); the origin's LICENSE.md is blob 9bcfb3ece5301a55d3a41bbd00a029ab27d61d13. The existing Shop notice remains `licenses/rocketbox-shop-r34.md`. These notices must remain in distribution.

Models: `Assets/Avatars/Adults/Female_Adult_07/Export/Female_Adult_07.fbx` (Tessa), `Assets/Avatars/Professions/Construction_Male_03/Export/Construction_Male_03.fbx` (Rafi), `Assets/Avatars/Professions/Construction_Male_06/Export/Construction_Male_06.fbx` (Noran). Their original normal/head/tool/hair source textures and the game's already approved authored UV overlays are used. Motion files: `Assets/Animations/all_animations_max_motextr_static/f_work_table.max.fbx`, `..._xyz/f_turn_right_180.max.fbx`, `..._xy/f_walk_start.max.fbx`, `..._xy/f_walk_neutral.max.fbx`, `..._xy/f_walk_stop.max.fbx`.

Reproduction exact pinned source commit `f184f303b1ba0603443de33ee2958bd5dad87d81`.
- `qa-r123-hangar-art/{body-authored.webp,head-authored.png,build_render.py}` — original Tessa approved UV/renderer.
- `qa-r124-hangar-art/{align.py,render.py,render-rafi-original.py,rafi/{body-authored.webp,head-authored.png},noran/{body-authored.webp,head-authored.png}}` — approved personalized supports; Rafi renderer from prior branch artifact, original movement unchanged.
- `qa-r158-hangar-hd/prepare.py` (f475575f038b0244753492c07394a4eea18a6033), `pack.py` (2d9fb66ee2ad672ac230e5a1f210b0b696de8841). Workflow `.github/workflows/qa-r158-hangar-hd-render.yml` (4af53e39780290cac728593dbd29e17f47a3a855); CI run 52410421379 three jobs PASS.
- Rendering is native 288×384, not resizing the approved 144×192 cel. Renderer output size changed from 216×288 to 288×384 before rasterization; all pose/rig/material/lighting/camera values retained. Native render pack quality96 alpha_quality100 with byte-level alpha round-trip assertion. 4 banks ×64 cels (8×8 at 2304×3072) per person, 245 useful frames, no interpolation/deformation; all old logical silhouettes max delta 1px, scale correction 1. Ground offset 0px Tessa, 1px Rafi/Noran (HD native pixel).

The archived exact render art commit is `6133d9ce26bedf725ce4e1c733bd1eee6f3dacb3`, paths `dist-stage/assets/r158-hangar-hd/`. Stage-only installer source blob `4c6da117071435108cddd46c5999aa72b8dc81d4`. Integrate with anchored patch, preserve current fragment reward wallet and any other app changes; never overwrite a later shared bundle blindly. Four image banks load only for selected bay; clearing selection releases active bank references; old native atlas remains fallback. Add 15 image/webp keys into existing stage asset-map paths without deleting any keys.

QA: the actual native game entry, map/shop navigation and actor stop/revisit passed for 11 cities at Android393 and Fold720 (runs 52409974638, 52410785930). Hangar native HD isolated candidate `abe2811ef24a9c0df29cf367da27ad95b474346e`, QA 52412083263: both 393 and 720 PASS; Tessa/Rafi/Noran each visited in the actual game, 4 distinct motion checkpoints per actor in each viewport, native canvas 288×384 and data-native-hd=true confirmed, zero browser errors. Full scene and actual actor canvas screenshots inspected. Physical device not tested by the assistant.
