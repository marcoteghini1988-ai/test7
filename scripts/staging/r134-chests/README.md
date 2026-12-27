# R134 sharing-room chest atlas reproduction

The 14 authored chest sets contain 36 physical hinge poses at evenly spaced progress. Two WebP sheets per set store rows of six columns, three rows, 18 frames each. Runtime eases progress and blits a single cropped frame from the predecoded raster. Runtime source contains the exact inverse projection and original painted cap/reverse/cavity surfaces. Hatches use the independent rigid quad renderer and are not baked into the chest atlases.

To regenerate from a stage directory containing the R134 runtime and original source images:

```sh
node scripts/staging/r134-chests/generate-atlas.mjs dist-stage /tmp/r134-atlas
````

Optional: R134_ATLAS="acqua,ombra" restricts the groups. Needs Node 22+ and Chromium/Google Chrome (or CHROME_BIN). `preview.html` intentionally does **not** predecode the atlas; it invokes the mesh fallback with exact reference textures. The generated WebP uses Chrome's canvas WebP encoder (quality .90, .82/.74 if large). Pixel/encoder bytes may vary with Chrome version, so the accepted exact original bytes are also retained in assets. See `atlas-manifest.json` for hashes/dimensions. The V6 atlas generation CI used Ubuntu 24.04, Node 22, headless Chrome from GitHub Actions runner, run 52185674188. The installer copies accepted asset bytes and applies source-anchored patch; it does not regenerate them automatically.
