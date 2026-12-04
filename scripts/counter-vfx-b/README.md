# Counter field optics (D11–D15)

Custom, reusable transparent material assets. No third-party footage, card-face assets, game-state changes, or external runtime dependencies.

* `optics.py` (Python 3, numpy, scipy, Pillow): three single-scattering volume atlases, the 16-frame inclined accretion/lensing disk, and the light projector's atmospheric cone.
* `shear.py`: 16-frame turbulent pressure front, using the same functions.
* `blender -b -t 3 -P scripts/counter-vfx-b/forged.py`, followed by `python scripts/counter-vfx-b/pack-forge.py <COUNTER_B_PLATE_DIR>`: four independently renderable, physically lit titanium quadrant assemblies. Original beveled meshes, brushed materials, fasteners, latches and gaskets.
* `CHROME_BIN=/path/to/chromium python scripts/counter-vfx-b/qa.py /tmp/counter-vfx-b-qa`: renders all five effect families at five temporal samples over a captured official arena, validates nonempty frames and checks that the Shadow veil cannot leak support choice or enter enemy half/hand. Requires Python Playwright, Pillow and an existing built counter-review entry point. Production artifacts and gameplay captures come from the parent integration's real-match test, not this isolated renderer check.
