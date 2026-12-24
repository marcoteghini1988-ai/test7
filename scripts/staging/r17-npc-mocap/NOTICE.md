# Banco Scambi — prova R17 di animazione da motion capture umano

**Attribution:** The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

Official dataset: https://mocap.cs.cmu.edu/ ; FAQ and terms: https://mocap.cs.cmu.edu/faqs.php. CMU allows inclusion in commercial projects, but raw motion data may not be resold. Downloaded BVH conversion from https://github.com/una-dinosauria/cmu-mocap (original author CMU, conversion by Bruce Hahn as documented in the mirror). This package contains only the derived animation and installer; no raw capture files are installed or published.

Captured sequences: 69_01 (walk forward), 144_24 (reach right), 69_34 (walk backward/turn). Original sampled data 120 Hz. Retargeted onto a layered raster drawing of Vera; orthographic projection and bone length/placement calibration, temporal interpolation to 30 FPS, authored blending at clip boundaries and hand-to-terminal contact corrections. Hands/fingers and the decorative card are not exact captured finger motion; CMU does not capture detailed finger/thumb articulation. The animated card is only scenic and does not invoke exchange logic, resource accounting, or inventory. Vera approaches, holds the card at the upper scanner, retracts it and steps back. This is a scanner-check cycle rather than a full insertion + lower-output retrieval simulation. The same loop may repeat; the other three Home shop workers and all city shops are unchanged pending visual validation.

Install **only** after R7/R8 NPC setup: `ECLISSI_STAGE_ONLY=1 python scripts/staging/r17-npc-mocap/install-source.py <checkout>`.
