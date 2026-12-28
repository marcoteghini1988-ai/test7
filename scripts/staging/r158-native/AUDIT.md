# R158 — workers and plant technician native-HD audit (baseline R154, ongoing R155/R157 preserved)

Scope: 10 power plants ×2 workers; 10 workshops ×2 workers. No shop, NPC dialogue, arena, machine catalog, progression or task/position mechanics changed.

## Verified baseline and priority

| City | Central credit/energy worker | Workshop mother/support | Action |
|---|---|---|---|
| Fulmine | CF79/CF80 native whole cels, 192×230 | R131 216×288 output from 144×192 source + screen-space texture flow | workshop Sira/Dario first; central HD separate later |
| Luce | R143/R151 native whole cels, 192×230 | R147/R151 288×384 genuine native, registered worksites | preserve current approved models, increase fidelity only if still explicitly required |
| Acqua | R157 separately rebuilding both actual stations 320×384 | R155 both 336×448 native, actual wet-bay geometric registration | do not overwrite |
| Ombra | R134 both 192×230, optical-flow transplanted surface | R131 same as above | central first; workshop next |
| Metallo | R134 both 192×230, optical flow | R131 same | native regional pair replacements |
| Ghiaccio | R134 both 192×230, optical flow | R131 same | native regional pair replacements |
| Vento | R134 both 192×230, optical flow | R131 same | native regional pair replacements |
| Fuoco | R134 both 192×230, optical flow | R131 same | native regional pair replacements |
| Terra | R134 both 192×230, optical flow | R131 same | native regional pair replacements |
| Gravità | R134 both 192×230, optical flow | R131 same | native regional pair replacements |

## Root cause established in official source

- `scripts/staging/r134-centrali/source/prepare-crew.py`: computes forward/reverse optical flow from native pose to neutral source-painting, remaps transferred appearance and blends strength per frame. Native alpha is unchanged but displaced face, sleeve and clothing regions produce visual splitting/deformation (see central-crediti.jpg and central-energia.jpg).
- `scripts/staging/r131-officine/prepare-art.py`: upscales 144×192 cels to 216×288, then screen-space optical-flow remaps a painted reference onto every frame. Alpha remains but moving clothing/head/hand appearance can warp. All legacy atlas sizes 3456×4608 exactly (16×16, 245 useful cels).
- Rendering a bigger canvas cannot recover actual portrait/cloth detail. R158 instead renders actual 3D model meshes from UV color + normal textures at 336×448 workshop / 320×384 central, fixed skin weights and bone lengths, native animated rotations, fixed camera/stature, integral whole-mesh render, no optical flow/transplanted 2D face or hand.
- Each original actor's visual cues (gender, age, distinctive hair, complexion and palette) informed `profiles.json`. Compatible native occupational body/head meshes have verified matching native Head/Neck rest-joint locations; combined mesh retains original UVs and vertex groups. No body silhouette scaling or per-frame anatomy changes. A different native model is not a pixel-identical reconstruction of painted reference; visual review is required before publication.
- Native panel has exact canvas aspect and no extra inherited canvas transitions/scaling. Workshop installer requires complete paired assets per city and skips Acqua/Luce. Geometry/role remains untouched. Regional central loader must use R157 canonical native rig ledger and per-role contact coordinates while keeping city-specific P sites.

## QA gate
1. Inspect four orientations, walk, work, tool samples for each model.
2. Render whole motion cycle; no partial city mounted. Verify every encoded frame alpha, bounding box, continuity and fixed sole registration; retain exact ledger/pose offsets. Verify native rotation action start/end identical where contract requires it.
3. Enter actual Home → map → city → building with touch on Android 393×852 and Fold 720×920, screenshot real workers and existing work task, first-access guides, actual machine chooser (workshops), actual control sites (centrals). Do not publish without combined runtime QA. Physical phone test remains separate.
