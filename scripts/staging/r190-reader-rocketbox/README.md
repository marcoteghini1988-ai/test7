# R190 — Prototipo del custode del piano terra (Fulmine)

Prova richiesta il 29 dicembre 2026 dopo il rifiuto della grafica e dei movimenti R189. Solo il primo custode, gli altri tre restano invariati in attesa di approvazione.

## Provenienza e licenza
Base professionale e sequenze dalla [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox) alla revisione `0943055db6ec570bcef9f2c8b41c9e5467c808f9`. Copyright (c) 2020 Microsoft, MIT License (copia inclusa in LICENSE-Rocketbox.md e r190-license.txt della Torre). Modello Male_Adult_12: mesh, rig e texture originali della libreria; materiali personalizzati Fulmine e libro tridimensionale originale. Animazioni compatibili della libreria: m_idle_neutral_01, m_turn_right_180_to_walk, m_walk_stop, m_turn_left_180, m_documents_take. Pose complete e movimenti radice campionati; movimento mano/pagina adattato al libro in Blender. Non è un modello copiato da altri giochi.

## Riproduzione
Usare Blender 4.3, Pillow, numpy, scipy. Scaricare le risorse dall'esatto commit Rocketbox elencate in download.list e aggiungere m_documents_take (cartella static), m_turn_right_180_to_walk e m_turn_left_180 (cartella xyz); collocare i file in model/ e actions/. La directory di lavoro nei file è /tmp/r190-custode (sostituirla o creare un collegamento ad una cartella di lavoro). Eseguire material.py, render_all.py (220 frame), root_trace.py, portrait.py, pack_r190.py. La confezione usa un ridimensionamento uniforme, nessuna deformazione locale. Il contatto del piede è misurato dalle sagome finali e utilizzato per posizionare l'ombra durante il passo. 

## Verifica
220 frame completi, 32 guardia / 116 percorso / 72 lettura; nessun ritaglio o componente opaca significativa separata. Integrazione e verifica nativa nel gioco: [prima prova](https://github.com/marcoteghini1988-ai/test7/actions/runs/52579726477), [rifinitura finale](https://github.com/marcoteghini1988-ai/test7/actions/runs/52580681220). Il custode parte dalla posizione di guardia, ruota, cammina, si gira, apre il libro e sfoglia la pagina. Ritratto coerente. Restano invariati gli altri piani e la meccanica della Torre. Schermi Android 393×852 e Fold 720×920 emulati, non telefono fisico. Approvazione del giocatore da ricevere. Stage candidato 01c95b2710dc570cd565d5cc74918dfc30a88332.
