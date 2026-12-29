# R158 late regional workshop contact QA

Cities: Vento, Fuoco, Terra, Gravità. Two native 336×448 mechanics per city, 245 genuine whole-body cels per mechanic (1960 cels total). Actual game entry from map, workshop access, first-use guidance for each bay, real machine catalog, native work/turn/walk and both physical bench contacts tested. Existing machine controls, progression, economy, dialogue and pose timelines unchanged.

Original room image coordinate system 1024×1536 mapped by the real bay's DOM rectangle. Native frame 24 hand reach/sole pivot was measured for each character, and the endpoints are calibrated to the source room furniture, with phone/Fold physical height adaptation. No changing character scale mid-walk beyond existing small perspective depth correction. Contact assertions use native canvas alpha reach in the arm band, allowing gloves to be tracked. Screenshot visual checks accompany numerical assertions.

Vento: support turbine valve/right console; mother 2 worktops.
Fuoco: mother two physical pipe manifolds; support valve/workbench.
Terra: mother two consoles; support analytical workbench and stone grinder's **front support post**. The first mechanically passing visual had floating feet on stone base. Actual screenshot showed sole contact above floor; the right hand target moved only y808→848. Final shoes touch floor.
Gravità: mother control column and pivot; support two inertial console/worktables. The first mechanically passing visual had slightly floating feet by cabinet base. The left hand target moved only y763→786 at front workbench. Final shoes touch floor.

Final shared crew script blob `bca3018000ef72171ed163fcfe80184d9a991b7b` (exact Batch4 crew with only Terra/Gravità two y anchors changed). Final installer `303cf611ee2a68c953629b3bd53aa718f54187b6`; incremental fix `66ab472c48f2fa67b61258ff4b26d898b70b745d`; final native QA script `a9d129a86c49aeebceddee3101cfbb523e8392a6`.
Final workshop manifest `bc2cffabcf18fa64b9e715702c4b7b1c641835cc`: Fulmine, Fuoco, Ghiaccio, Gravità, Metallo, Ombra, Terra, Vento; Luce and Acqua retain their earlier dedicated native loaders.
Final candidate pin `95fd8c05a1c2a81cd6cb288d49d4d85fa8fa6c69` tree `dd85c96986f806c448486b4f380bf177828b717c`.
Root Batch5 combined pin `6b6a15b049aa0bbcf281c7ec7ff8f50fd102ecd5`: all 17 relevant workshop files, workshop loader/index/CSS/motion, parent app and 202 workshop map paths verified SHA-identical or identical mapping to final QA.

Native QA runs:
- Vento 52413926747: Android393, Fold720 PASS, screenshots checked.
- Fuoco 52414519599: Android393, Fold720 PASS, screenshots checked.
- Terra/Gravità corrected final 52415967946: all four city×viewport jobs PASS, zero browser exceptions, contact screenshots zoomed. Terra physical soles at normalized original y939/940, Gravità y884/885, maximum hand target error ~13px against original image height 1536. Controls and catalog accessible.
All tests used temporary disposable browser state, actual navigation in the game. Physical device verification remains user's manual collaudo.
