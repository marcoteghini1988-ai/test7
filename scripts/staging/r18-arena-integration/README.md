# R18 stage-only regional arena integration

Run from this directory or pass an absolute path:

```
ECLISSI_STAGE_ONLY=1 python install.py /path/to/dist-stage
```

The installer requires a pristine R16 stage source for native regional room routes (Fulmine/Luce/Acqua/general) and existing R8 field/door assets for regions without replacements. It refuses roots other than `dist-stage` or `dist-staging`. It makes no official/game-source changes and no Git or network calls.

The renderer keeps all four door positions on a single circular 2.5D annular projection. Artist-authored atlas textures and exact portal masks differ by region; actual local stage Progress/PvP callbacks remain authoritative. Direct swipe only, 440 ms settle, gate tap disabled until open; no extra RAF on pointer movement. The previous boss and machine rendering models/portraits, boss progress and ruined arena lock remain unchanged. When restored: Info/Gioca appear on the settled portal and the native difficulty rewards (15/30/45 elemental credits, deposit rules unchanged) and wagering desk are preserved. Gravity remains visual-only for ordinary duels.

Validation scripts: `verify.mjs` renders actual authored assets and route adapter in NAPI Canvas at Android 393×852 and Fold 720×920; `route-verify.cjs` uses real native room scripts in DOM/canvas fixture for Info, horizontal pointer gesture, settle lock, and exact challenge callback. The local browser launcher did not contain a functioning browser binary; these are not physical-phone or live browser tests. `fixture/` contains test copies and is excluded from delivery.
