# Core / targeting Fire card review — 2026-11-30

Six complete fronts awaiting visual approval: Incandescent Core Cannon
Common/Rare/Epic/Legendary and Pyroclastic Targeting Turret Rare/Epic.
The playable registry remains at 76; these files do not activate any front.

## Rebuild

Install this folder's pinned Sharp dependency, run `node prepare.mjs`, then
`node compose.mjs`. In the Codex runtime, the installed Sharp can be resolved
through `CODEX_PRIMARY_RUNTIME_NODE_MODULES`. Preparation verifies the exact
original frames, symbols, font, decoration and metrics against SHA-256 values;
it reuses matching files from a checkout or retrieves the pinned source.
Masks are derived from the original frame transparency, never drawn as
replacement frames. Native outputs are 3072×4608 PNGs. Texts remain separate
SVG and EN/IT dictionary files. No software tests or successful build are
claimed to certify a new battle effect: no new runtime effect is implemented.

## Sources and pending choices

`cards.json` captures the six records from `WEAPON_NEAR_FINAL_BY_ID` on
`878e3142305c07c3c60c65c8ca98aef30eb216b2`, not the raw legacy damage numbers.
`creation-prompts.json` records built-in image generation and the successive
edits that preserve each previous component. Original illustrations are in
`art/`; `source-images.json` records their hashes.

The two shot forms shown in the illustrations are proposals. The author
chooses their direction before an animation is implemented. The turret's
existing +35% condition requires its designated Artificer Character to be
actually active; that Character pairing is still proposed and not playable.
These images neither create nor approve a Character. The remaining turret
Legendary front belongs to the next batch.

English names are descriptive proposals. Exact-phrase web screening was
performed on both names; no exact full-name match was observed among returned
results. This records a preliminary phrase search, not trademark clearance.
