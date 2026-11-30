# Sei Carte Fuoco — revisione armi complete

Questa directory contiene soltanto sorgenti di revisione. Non registra nuovi
fronti giocabili e non modifica le meccaniche.

- [Anteprima completa](https://chatgpt.com/library?file_id=libfile_331c746e357c8191a80258ac50db3287&account_id=personal)
- [Sei PNG HD, illustrazioni centrali e livelli di testo](https://chatgpt.com/library?file_id=libfile_2a1a15afc9748191aab18400a5fd83e3&account_id=personal)
- [Stato e meccaniche](../../../docs/PROSSIMO_LOTTO_FUOCO_VENTAGLIO_FRAMMENTI_2026-11-30.json)

Per ricomporre: estrarre l'archivio in questa directory (crea `art/`,
`cards-en/` e `text/`), eseguire `python3 prepare-reference.py`,
poi `node compose.mjs` in un runtime con Sharp disponibile.
`CODEX_PRIMARY_RUNTIME_NODE_MODULES` può indicare il runtime condiviso;
in sua assenza Sharp viene cercato tra le dipendenze Node locali.

`prepare-reference.py` copia soltanto i riferimenti ufficiali già presenti
nel repository e verifica il Git blob SHA di ogni sorgente.
`compose.mjs` compone le basi senza testo, esporta i sei PNG inglesi e
conserva i livelli SVG e i dizionari `en`/`it`.
Il fondo del vano illustrazione è un gradiente scuro semplice: non duplica
parti dell'arma sui bordi.

La verifica registrata riguarda i file illustrati e l'impaginazione.
Non attesta implementazione o collaudo di nuovi effetti in battaglia.
I fronti attendono approvazione grafica.
