# R155 · Tecnici Officina delle Maree (Acqua)
Original independently stored Acqua workshop background art and exact official Mother/Support machine selection retained. New 336×448 native whole-body frames are rendered from the existing approved motion ledger, using Blender 4.3, the compatible original Microsoft Rocketbox FBX rigs and licensed textures. No optical-flow interpolation, raster enlargement, detached limbs or painted replacement face. Female_Adult_07 is the Madre technician, Construction_Male_06 the Supporti technician; actual UV materials are graded petrol/navy and the male hardhat is removed (same workflow as R149). Existing source clip names work_table, turn_right_180, walk_start, walk_neutral, walk_stop. Original MIT license remains in the stage crew directory (LICENSE-ROCKETBOX.md).

Sources:
- Native skeletal clip GLB: `scripts/staging/r24-native-clerk/commessa.glb.part00`, `part01`, `part02` concatenated from official main `1fb1bfbcceca959089a689a9c7dab830c188e3c5`, SHA256 e11a8aa1b3561da04b9c403c4685ada8dd7f4215fca348b76b1758bb281f2e34.
- Microsoft Rocketbox public MIT repo revision `0943055db6ec570bcef9f2c8b41c9e5467c808f9`; source paths `Assets/Avatars/Adults/Female_Adult_07/Export/Female_Adult_07.fbx`, `Assets/Avatars/Adults/Female_Adult_07/Textures/f007_*.tga`, `Assets/Avatars/Professions/Construction_Male_06/Export/Construction_Male_06.fbx`, `Assets/Avatars/Professions/Construction_Male_06/Textures/m105_*.tga`.
- Fetch into `rocket/`. Use the source render script with `blender -b -t 4 --python render-motion.py -- mother all` then `support all`; run `python pack-motion.py`. Exact committed atlases are verified by the guarded stage replay `install.py`.

Every changed route, stature and work endpoint is scoped to Acqua. Both rooms use the original industrial access doors, benches, dry aisle, drainage channels and service ring. Native gesture gait remains identical; zero whole walking cycles allowed only for a narrow Acqua aisle, to avoid foot sliding.

Source file SHA256 (exact render inputs):

```
e11a8aa1b3561da04b9c403c4685ada8dd7f4215fca348b76b1758bb281f2e34  rocket/native.glb
a8e9bd798ee452a27eeb09897a6d17a1eb8eb7444a88a9060f4a26856cf2b6b6  rocket/Construction_Male_06.fbx
faaa677ad270784b87538d16839c179b0930a121fa0bb3fed8f3ed189b33a98a  rocket/Female_Adult_07.fbx
9a2e740bce46ff2e00c8a24074ee28a1d63198024d03718d5fde6cbfe7ef0fd3  rocket/f007_body_color.tga
21a439db76068e88e9bec36cc32c678e339c13d23f897eb197711381daf272a9  rocket/f007_body_normal.tga
65e399a091d27b2e66f202ba3628c270f513f80a1ea5776771f5e9239ddeed15  rocket/f007_head_color.tga
0e9ca730fe44b83bf5024673d8973ef5c0a04cc6817af42a27b4471c5bc3d5e5  rocket/f007_head_normal.tga
c7c59dfb5f79160ac7cb88091b7c3e9148f9868008915f35ebfe29dc34e917c1  rocket/f007_opacity_color.tga
aabc3b8184f2363e1a80b6b0b92df78e4165c92c267ad6dd5596144b31e96d0b  rocket/m105_body_color.tga
9ab8c3ef327d6241743e2f156415aefdf2b21af7770558873ef72ff5e8d36318  rocket/m105_body_normal.tga
229c2a784c9dc160edfc570d7d0d29deed4702e2f3a0163770b79571280f85d2  rocket/m105_head_color.tga
aadbd3da00d9af069a433c4e55c277bf4c7c40cc745a8813d13a63ba4d4acc7c  rocket/m105_head_normal.tga
a2c99065c0abbc80edd4f509101c003cd1c564c9887b5ec60755c0772d4466e1  rocket/m105_tools_color.tga
81ab5dfd694d0800c5704d018f7dedcf88f6abaa4cd87e077b8ab742bb6245d4  rocket/m105_tools_normal.tga
```
