# Six weapon fronts — review only

Created 30 November 2026, from catalog commit `06924e26992dd1ef9f86b92a6dd241c0f42edb9e`. The author approved the previous six Core/Turret revision-2 effects with “ok procediamo”; this new batch still awaits front approval. Active approved front count remains **82**.

| Card | Rarity | Printed damage | Shots | Own turns |
| --- | --- | ---: | ---: | ---: |
| Pyroclastic Targeting Turret | Legendary | 102 HP; +35% only with a genuinely active Artificer | 1 | 1 |
| Abyssal Compression Cannon | Common / Rare / Epic / Legendary | 16 / 40 / 95 / 133 HP | 1 | 1 |
| Twin Hydroballistic Battery | Rare | 18 HP each, 36 HP total | 2 | 1 |

No Energy cost or changes to cover, Defense, Terrain or targeting. The Artificer Character remains proposed and unplayable. The backend Water element ID is `refrigerant`; Fire is `plasma`.

## Complete fronts

- [Abyssal four-rarity preview](https://chatgpt.com/library?file_id=libfile_2666ab7ab0e88191ad12a0fec47d6559&account_id=personal)
- [Turret Legendary and Twin Rare preview](https://chatgpt.com/library?file_id=libfile_4e4ead5d0cb08191908e3504e53f4782&account_id=personal)
- [Six native HD fronts, bases, EN/IT text, original art and references — ZIP](https://chatgpt.com/library?file_id=libfile_ab6eab5ca3888191b4d0b2c99d65615f&account_id=personal)

- [Pyroclastic Targeting Turret — LEGENDARY](https://chatgpt.com/library?file_id=libfile_0cfaa2625178819187832e667a3b6a3f&account_id=personal)
- [Abyssal Compression Cannon — COMMON](https://chatgpt.com/library?file_id=libfile_19cd441f02a88191807fe6ff28e5e0d1&account_id=personal)
- [Abyssal Compression Cannon — RARE](https://chatgpt.com/library?file_id=libfile_3fbd441cd9948191ac012a32ad48f506&account_id=personal)
- [Abyssal Compression Cannon — EPIC](https://chatgpt.com/library?file_id=libfile_0b21176b66608191b08bb2b61e161199&account_id=personal)
- [Abyssal Compression Cannon — LEGENDARY](https://chatgpt.com/library?file_id=libfile_1fee4aa40c708191bd9187fb56302130&account_id=personal)
- [Twin Hydroballistic Battery — RARE](https://chatgpt.com/library?file_id=libfile_5a9e5c8a74c88191b151ff6bb0345163&account_id=personal)

Each front uses the exact original rarity frame and category/element symbols, the original Eclissi Vettore font, separate EN/IT text SVGs, and a 3072×4608 canvas. Evolutions retain previous components and add visible hardware; they are complete weapons, independent of walls or display plinths.

## Reproduce

From this directory, install dependencies (`npm install --ignore-scripts`), run `node prepare.mjs`, then `node compose.mjs`. Sharp 0.35.5 is pinned. Reference source paths and SHA-256 hashes are in `reference-sources.json`; `prepare.mjs` accepts `SOURCE_REPO_ROOT` or retrieves exact pinned originals. Six original generated art PNGs are stored in `art/`. The complete original bundle additionally includes references and prepared masks. The generation briefs summarize the prompts and edits rather than claiming verbatim tool transcripts.

`node validate.mjs` compares catalog mechanics, frame pixels outside text/icon areas, dimensions, translations and minimum text size; set `SOURCE_REPO_ROOT` if running outside the repository. `verification.json` and `validation-assets.json` preserve the reviewed native PNG hashes. Generated fronts are **not** registered in the active game by this archive.

## Proposed effects, still to implement after approval

- **Abyssal:** One short cylindrical plug of compressed transparent water, internal cavitation bubbles and trailing droplets; a crown-shaped hydraulic splash at the actual hull contact. No ice or recoloured energy sphere.
- **Twin:** Two distinct folded liquid-water crests, staggered launches and separate broad water-sheet splashes from the real two engine impacts. No extra hits, bypass or status.
- **Turret Legendary:** Evolution of the approved revision-2 pyroclastic flame crest, one hit; Character bonus only from a genuine active Character.

The existing 29-family catalog was compared before choosing these directions. The two Water identities still require actual implementation, synchronized original audio and visual verification in the official battle. No new battle video or effect approval is claimed.
