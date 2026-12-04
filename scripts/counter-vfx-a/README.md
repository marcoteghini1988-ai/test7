# Elemental Counter VFX material sources: D06–D10

The two original RGBA master illustrations in `sources/` were made expressly for this game in December 2026 using OpenAI image generation, reviewed against its approved elemental card art. No stock photographs, downloaded sprites, third-party logos, or outside game art were used.

- **elemental-cutouts.png**, 1254×1254: separate turbulent burning fuel, crystalline ice enclosure, water splash and airborne stone dust on transparent alpha.
- **basalt-original.png**: isolated wide basalt rock barricade, front-facing from the elevated camera; grain, ochre seams, shaded faces and uneven crest are part of the material, not UI.
- **bake-materials.py** crops each original composite asset and builds a looping 24-frame water surface using a multi-wave height field, perturbed normals, projected environment lights, Fresnel/foam/matte.
- **bake-motion.py** bakes 24-frame velocity-warped emissive fuel/smoke and a translucent electrical volume/filament atlas.
- Runtime renders are capped to the official arena coordinates; real hull, slot and component rectangles anchor particles, particles are seeded statelessly. Ship art in water is the selected support, not a generic stand-in. Only authoritative events and public active counters drive these pixels.

From repository root, Python with Pillow/Numpy/SciPy:

    python scripts/counter-vfx-a/bake-materials.py scripts/counter-vfx-a/sources/elemental-cutouts.png scripts/counter-vfx-a/sources/basalt-original.png
    python scripts/counter-vfx-a/bake-motion.py

The intermediate combustion.webp is used by the baker only; the client preloads fuel-motion.webp instead. This is a material compositor; it never chooses a target, changes HP, or advances a turn.
