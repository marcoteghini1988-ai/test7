# Prossimo lotto Fuoco — Nucleo / Torretta, 30/11/2026

Dopo la visualizzazione singola dei sei fronti, l'autore ha confermato con
«ok, gli effetti?». Sei fronti approvati e integrati; registro Arma a 82.
Due effetti, suoni e richieste aptiche collegati al motore. Collaudo reale
StackBlitz in corso; stato corrente nel rapporto LOTTO_NUCLEO_TORRETTA_FUOCO_2026-11-30.md.

## Carte reali e valori stampati

Fonte: `WEAPON_NEAR_FINAL_BY_ID` sul commit
`878e3142305c07c3c60c65c8ca98aef30eb216b2`; non usare i valori grezzi legacy.

| Famiglia e nome EN proposto | Rarità | HP nominali | Durata | Colpi |
| --- | --- | ---: | --- | ---: |
| Incandescent Core Cannon | Common | 17 | 1 turno proprio | 1 |
| Incandescent Core Cannon | Rare | 43 | 1 turno proprio | 1 |
| Incandescent Core Cannon | Epic | 102 | 1 turno proprio | 1 |
| Incandescent Core Cannon | Legendary | 144 | 1 turno proprio | 1 |
| Pyroclastic Targeting Turret | Rare | 30 | 1 turno proprio | 1 |
| Pyroclastic Targeting Turret | Epic | 71 | 1 turno proprio | 1 |

Entrambe: un bersaglio valido, copertura dei supporti, Difese e Terreni
applicabili, nessun costo Energia. Nessuna Bruciatura o penetrazione aggiunta.
La Torretta ha il bonus esistente del 35% soltanto con l'Artificiere designato
effettivamente attivo. La relativa scheda Personaggio è ancora proposta e non
giocabile (`character-general-21`); queste immagini non la approvano né la
abilitano. La Torretta Legendary resta nel lotto successivo.

## Illustrazioni e direzioni proposte

Cannone completo con grande camera sferica incandescente, culatta, cilindri
di rinculo e canna lunga. Comune grafite; la Rara aggiunge due alette bronzee;
l'Epica le mantiene e aggiunge collare, scambiatore e piastre d'argento;
la Leggendaria mantiene i precedenti e aggiunge il ponte articolato prismatico.
Colpo proposto: una sola sfera di fuoco compatta con breve scia, seguita da
un contatto termico rotondo sul vero bersaglio.

Torretta completa con scocca angolare, yoke di elevazione, due celle collegate
e un'ottica di puntamento. La Rara è grafite/bronzo; l'Epica mantiene questi
componenti e aggiunge la gabbia stabilizzatrice, la camicia della canna e il
radiatore d'argento. Colpo proposto: un singolo dardo di fuoco allungato,
formato da due filamenti che appartengono allo stesso attacco. Un solo
contatto concentrato. Le due famiglie mantengono origini A/B variabili da
fuori schermo; i riscontri audio/aptici saranno progettati sulla direzione
scelta e sui veri eventi del motore.

## File e verifiche

- [Tutte e sei le carte](https://chatgpt.com/library?file_id=libfile_abbc29064190819193933c91cf6b3fa9&account_id=personal).
- [Quattro Cannoni](https://chatgpt.com/library?file_id=libfile_e231416206388191ad3bd6a0fed7e1a4&account_id=personal).
- [Due Torrette](https://chatgpt.com/library?file_id=libfile_ef45661ac390819187ac4763d0d08db5&account_id=personal).
- [Pacchetto con sei PNG HD e basi/testi separati](https://chatgpt.com/library?file_id=libfile_4b0053db80208191a2422db7000c7cf2&account_id=personal).

Sei PNG EN 3072×4608 e sei basi senza scritte; livelli SVG e dizionari EN/IT
separati. Verificati dodici riferimenti originali tramite hash, simboli Arma
/Fuoco della tavola sorgente, carattere Eclissi Vettore caricato esplicitamente,
limiti dei testi e componenti fisici nuovi. Zero pixel di testo fuori dalle
regioni previste e zero cambiamenti ai pixel opachi protetti dei bordi.
L'archivio contiene 29 file e supera il controllo CRC. La verifica grafica
non certifica l'integrazione o il collaudo in battaglia di queste proposte.

Ricetta e sei illustrazioni originali in
`asset-sources/card-reviews/core-targeting-20261130`; dati e stato nel JSON
omonimo. Fronti e forme dei colpi accettati: non richiedere nuovamente approvazione. Conservare il lavoro
Strategie e le altre modifiche contemporanee su main.
