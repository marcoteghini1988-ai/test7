# R151 — Mira, Centrale delle Tre Lampade, Sala energia

Staging-only replacement of the prior R143/R148 Mira cels. The source avatar is the same Microsoft Rocketbox Female_Adult_04 licensed under MIT, with its native FBX and f004 UV material textures, not a generated screen-space skin. Compatible BIP animation motion is taken from the already licensed R24 native.clerk GLB (walking, 180-degree pivot, work_mid). The renderer transfers native global joint rotation deltas into the source target bind skeleton. No animation scale, bone translations, per-limb raster layers, frame morph, or per-frame material recoloring. The target model and camera remain rigid, and the original whole-body proportions and feet are registered. R151 renders a real visible left-hand tool, rigidly attached to the target hand pose during construction.

Rocketbox: https://github.com/microsoft/Microsoft-Rocketbox (MIT license). Source files:
- Assets/Avatars/Adults/Female_Adult_04/Export/Female_Adult_04.fbx
- Assets/Avatars/Adults/Female_Adult_04/Textures/f004_{body_color,body_normal,head_color,head_normal,opacity_color}.tga
- Game's existing scripts/staging/r24-native-clerk/commessa.glb.part00/01/02

Renderer and packer reproduce 682 192×230 tiles across four lossless WebP atlas sheets. Runtime uses the original room geography, entrance, station path, level/credit and upgrade logic; only Luce/energia resolves R151 cels and new hand-contact ledger. The other Luce actor and all other cities keep their versions. The display is still 2.5D whole-body cels; motion originates from a 3D rig.

Canonical frame 0191 is byte-copied from 0032 (the same model pose and +90°/-270° equivalent orientation) to eliminate floating-point interpolation noise at the exact handoff. 
