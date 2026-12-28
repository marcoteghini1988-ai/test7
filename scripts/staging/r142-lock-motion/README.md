# R142 painted inspection sprites

Source atlases were drawn from the 20 approved identities, with back-right three-quarter inspection poses. The original front dialogue portrait is unchanged. Generated assets in output/ have exact SHA256 for native stage replay; no dependency or re-encoding needed.

Replay from repository root: `ECLISSI_STAGE_ONLY=1 node scripts/staging/r142-lock-motion/install.mjs dist-stage`. The installer rejects ambiguous anchors and checksum mismatches, preserves every existing asset-map path/shared value and only writes the 52 reviewed stage files. For dist-staging use explicit argument dist-staging.

Renderer provenance: Python 3.14, Pillow 13.0.0, NumPy 2.5.5, opencv-python-headless 5.1.0.95; command python scripts/staging/r142-lock-motion/render.py, from repo root with original stage guide WebPs. Output assets are archived here; use exact originals instead of rerender to ensure SHA equality.
