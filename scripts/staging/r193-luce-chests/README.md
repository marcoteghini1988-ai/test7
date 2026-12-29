# R193 — Sala delle Scelte, Luce: bauli nello stesso orientamento

The three old closed sprites show distinct fixed viewpoints. The open sprites of the left and right chests faced the opposite side, and the R134 atlas used the open base throughout the opening. This produced a visible turn of the complete chest.

This correction uses the approved original painted closed sprite as the immutable front/base, the existing open art as cavity and underside texture (mirrored only for the two outer chests to match their original directions), and a continuous rigid 2.5D lid rotation on each measured rear hinge. There are 36 authored geometry-generated raster poses per chest in the existing bank dimensions. Below 77% height, every visible RGBA pixel in all 36 poses is identical to frame 0, including the side, feet, and lower lock: no body rotation or scaling. The original room positions, lock and reward/letter workflow, chest art path, and runtime remain unchanged.

To reproduce, fetch the existing R192 authorized sources from stage commit e9f968ecb2ce5b91e9505c902a3d5f3f4538e552:
- dist-stage/campagna/scelte-luce/luce-chest{0,1,2}-r134-closed.webp
- dist-stage/campagna/scelte-luce/luce-chest{0,1,2}-open.webp
- dist-stage/campagna/scelte-luce/luce-room-base-r134.webp

Place these alongside this script under dist-stage/campagna/scelte-luce; run python build_atlas.py. Output is six WebP atlas banks under dist-stage/campagna/r134-chests/atlas with the original filenames. No new asset-map paths.

For the existing open fallback paths, copy the exact final cel from each second atlas bank (column 5, row 2 zero-based) to the matching luce-chest{i}-open.webp. This keeps the static endpoint coherent in the rare case that the runtime cannot decode a bank. The original source open textures remain pinned at the R192 commit listed above.
