# R123 – Tessa (solo prova Hangar Madre)

Applicare esclusivamente nello staging collaudo, dopo la build Vite e gli overlay già confermati R120:

```bash
ECLISSI_STAGE_ONLY=1 python3 scripts/staging/r123-hangar-tessa/install.py dist-staging
```

Tre nuovi WebP: atlante Tessa a 245 frame, 24 Hz, tile 144×192, 16 colonne; fallback a 720×192; ritratto nativo 129×480. La geometria Adult07 originale conserva identità (tecnica matura castana, occhiali di sicurezza, radio, outfit antracite) e usa materiali dipinti su misura. I cinque clip originali work_table, turn_right_180, walk_start, walk_neutral, walk_stop conservano la numerazione R33/R36. Nessuna modifica a cinematiche del piedistallo, logica macchine, dati utente, Rafi/Noran, suoni, UI, hit target o movimento. L'installer cerca solo il bundle realmente referenziato dall'index Vite, sostituisce esattamente i tre URL Tessa e verifica che invertendo le sole tre sostituzioni il bundle resti byte-identico. Nuovo pin query index per cache. Le vecchie immagini restano disponibili, nessun edit release.

Modello/rig base: Microsoft Rocketbox MIT (licenza esistente R33 in dist-stage/licenses/rocketbox-hangar-r33.md). Materiali corpo e volto originali R123. Prova di integrazione Hangar Madre; gli altri NPC non sono modificati.
