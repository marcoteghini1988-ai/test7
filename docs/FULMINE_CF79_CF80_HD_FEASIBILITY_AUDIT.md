# Fulmine CF79/CF80 — HD feasibility audit; preserve approved choreography

## Decision
Do **not** substitute the existing Fulmine Central worker atlases in this release. The native HD feasibility prototype passed physical wrist/brace anchor mathematics and corrected ordinary 8-direction gait/pivots, but did not match the approved visual quality of Mira's actual grip on the cart. The original CF79/CF80 choreography remains the reliable version. No production runtime, metadata, assets or gameplay state was changed in this audit.

## Existing authoritative material
- R79 commit e1c82d03498dbb540350b9c0aeff80a1b5017a00, scripts/staging/r79-centrale/bundle.tar.gz.
- R80 commit fab3ef8e105f1f7eb835291e4356227ea33ec79c, scripts/staging/r80-centrale/bundle.tar.gz.
- R74/R75/R76 historical bundles likewise contain raster assets, motion ledgers, installation/QA and licensing, not the original Blender scene/renderer or native posed skeleton records.
- Runtime: dist-stage/fulmine/residenti/scene.js; original cart dist-stage/fulmine/residenti/arte/cf68/cart.webp. R79 retains exact semantic 160×192 hand tips/brace tracks, actual bolt indices, full 8-way yaw/foot phase curves. CF80 adds 4-frame turn micro-bridges, 16-bin×4 stop transitions and 48-phase×3 cart-release bridge.

| role | R79 | R80 | total |
| --- | ---: | ---: | ---: |
| Mira | 1330 | 428 | 1758 |
| Ennio | 1439 | 516 | 1955 |
| total | 2769 | 944 | 3713 |

Mira special clips: push-3 48 (1.2s), cart-release96 (0.55s, 8 gait bins×12), cart-bridge144 (48×3), work142, tool148. Ennio: lower72 (3s), kneel100 (4.167s), rise67 (2.792s), work152/tool152. Existing route, physical equipment, timings and state have to be preserved, not replaced with the smaller generic 14-clip regional renderer.

## Feasibility work
Licensed Microsoft Rocketbox original sex-specific captures were recovered (MIT): f/m walk_neutral_01, idle_neutral_01, turn_left/right_180, work_mid, work_table, crouch_gestic and m_crouch_in/out. The exact native bodies are Female_Adult_04 and Male_Adult_05 from the game's prior Rocketbox source. The original R24 native GLB locomotion source is also available.
- First two-bone projection probe: work/brace exact, but push, tool and kneel had unreachable anchors. Original motion-only crouch FBX rest differs from standing rest (thigh ~94°), so treating that pose as neutral cancels the real crouch.
- Second probe: common standing-source rest for special captures, true native 18° articulated push lean, rigid wrench oriented toward existing bolt. Sampled every fourth frame plus exact bolt indices across active windows. Both arms, push mean grip and brace, work/tool/kneel all reported zero semantic residual and zero unreachable samples. This is projection feasibility, not visual acceptance.
- Native visual V1: genuine crouch and tool contact, but ordinary front/back gait and pivots splayed arms. V2 repaired this with the already verified R157 R24 native gait/idle/pivot while retaining original 8-way yaw/cut/bridge metadata and special capture semantics.
- Four cart grip visual experiments: neutral roll, ±60° genuine wrist roll, anatomical phalanx curl, then constrained finger-chain CCD toward the actual original handle location y≈92.736 semantic. All retained the exact old projected wrist anchors, but the original reference closeups at gait phases 0/12/24 still looked more natural: new fingertips occasionally dangled/splayed or visually overlapped the cart-bar edge. A mathematically correct wrist anchor is not equivalent to a convincing grasp.

## Future path, before any rollout
Recover the original native pose renderer if possible. Otherwise reconstruct a proper native 3D handle surface that matches the exact original cart raster and its camera, with anatomical palm/finger grasp and real collision/occlusion. Preserve the old semantic contact ledger without substituting fake metadata; compare held grip, release and every bridge against the approved actual cart, and lower/kneel/rise against old exact bolt targets. Require all active-frame physical projection errors and transition endpoint continuity, plus practical Android/Fold visual tests.
Only after those visual and functional checks, render the full 3713 native 320×384 cels. For mobile, pack each clip by union alpha crop (no resize, draw original crop offset into native canvas; quality96 RGB with bit-identical alpha), and constrain decoded atlas memory rather than adding huge full-canvas sheets. Existing route/segment timing, turn/stop selection, grip/bolt metadata, economy and cart object remain unchanged.

## Prototype artifact references
- First IK feasibility probe: Git blob 65a20c9dfc39e70c4574c4b31abd5cf41dabc1fd.
- Exact-anchor second probe: 978cddb3eca544af7b69ed74dc501626c3f4fc9b.
- Native visual V1 sample: f03fad8a402632414e0ecdb7516856127ac90bdf.
- V2 native gait/turn and wrist roll corrected sample: 43a9b68973b74787451347fe6d85b899ed117c9c.
- Finger curl probe: 24cffbc2b0f1643aad68e52b1edf3491b8972903.
- Grip-goal CCD sample: 306a55f28c15b20c41f1b6074e567cdf78e91b20.
These are experimental throwaway probes, not installable release assets; do not claim exact old poses or a completed Fulmine HD upgrade.
