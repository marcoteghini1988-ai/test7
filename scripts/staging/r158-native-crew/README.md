# R158 native whole-body regional crew pipeline
This pipeline replaces the R134/R131 screen-space transferred colors with actual UV-textured native character rendering. It never warps an existing portrait or scales a posed body. Role-specific head/hair meshes and occupation meshes share the same verified Rocketbox native humanoid skeleton; exact Head/Neck rest-joint alignment is checked before mesh merge. Source appearances are matched to original painted reference cues, not asserted pixel-identical.

## Inputs and provenance
- Original Eclissi Stellare references at R154 main 1fb1bfbcceca959089a689a9c7dab830c188e3c5:
  - scripts/staging/r131-officine/source-sheet.png
  - scripts/staging/r134-centrali/source/tecnici-reference.png
  - associated motion ledgers and stage assets. See AUDIT.md.
- Motion source native.glb: exact R24 assembled original animation source, existing repository scripts/staging/r24-native-clerk/commessa.glb.part00/01/02 with SHA256 e11a8aa1b3561da04b9c403c4685ada8dd7f4215fca348b76b1758bb281f2e34.
- Original Microsoft Rocketbox models/textures: https://github.com/microsoft/Microsoft-Rocketbox (MIT license). Asset selection from filename-specific thumbnails, original FBX and UV color/normal maps. Existing LICENSE-ROCKETBOX.md in stage. No externally sourced game art substitution.
- `profiles.json` records per-worker native body, compatible head donor, palette and reference appearance; `fetch-models.py` obtains exact source resources from the pinned Rocketbox Git blob and SHA256 registry (`rocket-source-manifest.json`) when necessary. Put native.glb in rocket/.

## Reproduce
1. Fetch/download the exact original motion source and required licensed FBX + UVs.
2. Run `python run-queue.py sample role... --workers 2`; review generated native poses visually.
3. Add only visually inspected role IDs to approved-models.json; run `python run-queue.py all role... --workers 2`. Each Blender job uses 2 CPU threads; no background publishing.
4. `python pack-workshop.py workshop-CITY-mother workshop-CITY-support` creates exact 245 whole-body cels per member, reassembled from rigid transparent crop offsets; all encoded images' alpha validated.
5. `python pack-central.py central-CITY-crediti central-CITY-energia` creates 682 native frames per member in 320×384×64 tile pages, contacts measured in original semantic coordinates. It checks identical native boundary poses, min gap and lossless alpha.
6. Apply `install-workshop.py dist-stage candidate` on current release stage (idempotent registry, only paired completed cities; Acqua and Luce excluded). Regional central registry based on R157 canonical native ledger is integrated separately. R158 is additive, not a game mechanic rewrite.
7. Test actual touch Home/map/city/building path at Android and Fold sizes using QA runner and stage fixture; verify real native animation, guide, machine chooser, visual work pose. No physical-phone result claimed without user test.

## Physical working contact
- Fulmine and Metallo's native actors originally reached the front of furniture rather than the painted worktop. install-fulmine-contact.py and install-metallo-contact.py register the actual shared atelier's painted table/forge/technical cabinet at Android 393 and Fold 720. Tile height and foot/lane endpoints calibrated per building, no change to machinery, catalogue, economy or first-access interaction.
- Run qa-all-workshops.mjs with R158_CITY, R158_WIDTH, R158_PIN against a detached stage; qa-all-centrals.mjs uses R158_CITY, R158_WIDTH, QA_BASE. Per-role work/upgrade tips measured in semantic source coordinates. Each atlas retains licensed source identity/raw UV and exact alpha. Current native tests are Chromium touchscreen emulation, not physical hardware.
- Both additive installers preserve previously registered cities and JSON MIME charset in asset-map.json. Release assembly must preserve newer base-stage runtime and exact city-specific patches rather than overwrite shared modules from obsolete baselines.
