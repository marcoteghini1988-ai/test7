# R143 Luce-only central workers
The two approved Luce wardrobe palettes are taken from original-art.png (original reference sheet, Luce indices 2 and 3). The motion remains the detailed native CF79/CF80 whole-body capture of Ennio and Mira: 696/682 frames across 14 clips each. Native body/limb alpha is bit-identical before and after the atlas export. The material shader is a per-frame pixel color grade, not optical-flow copying of a neutral person's hands/clothes; work/tool tip finish follows measured native tip. No new pose, action, animation timing, or economic state is fabricated.

Replay: ECLISSI_STAGE_ONLY=1 node scripts/staging/r143-central-luce/install.mjs dist-stage
The output/ folder contains exact reviewed WebPs and input/output SHA256 manifest. The installer targets only stage dirs dist-stage/dist-staging, guards anchors and all eight asset checksums, adds only the Luce atlas routing branch and eight versioned assets, preserves existing map paths and shared assets.

Render provenance: Python 3.14, Pillow 13.0.0, NumPy 2.5.5; command python scripts/staging/r143-central-luce/render.py from repository root with original R142 dist-stage native atlas inputs. Use exact archived output/ for repeatable release instead of re-encoding. Input hashes recorded in output/metrics.json.
