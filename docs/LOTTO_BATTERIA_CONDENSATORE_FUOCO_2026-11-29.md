# Batteria Termica e Condensatore Pirobalistico — 29/11/2026

Lotto di sei fronti EN e relativi effetti per la battaglia ufficiale: Rara,
Epica e Leggendaria per entrambe le famiglie. Stato: proposta nello stesso
repository `test7`, in attesa della revisione visiva dell'autore e del passaggio
a `main`. Il registro dei 64 fronti precedentemente approvati resta invariato.
Non dichiarare queste sei nuove immagini già approvate.

## Risorse e testi

Dodici PNG nativi 3072×4608: sei fronti inglesi e sei basi senza testo.
Compressione PNG senza perdita; nessun ridimensionamento. Cornici, simboli e
font provengono dai riferimenti ufficiali già presenti nel progetto.
Testi EN/IT separati; il gioco usa base e sovrapposizione nella lingua scelta.
Percorsi, dimensioni e SHA-256 sono in
`src/fleetNext/thermalFireIntegrationReview.json`.

## Regole conservate

| Famiglia | Attivazione | Danni stampati R / E / L | Energia |
| --- | --- | --- | --- |
| Three-Nozzle Thermal Battery | 3 colpi autonomi, un turno | 3×14 / 3×34 / 3×46 | Nessuna |
| Pyroballistic Capacitor Cannon | 1 colpo, un turno | 18/30/42; 43/71/100; 61/102/141 | 0/1/2 cariche Fuoco reali |

Le definizioni del combattimento e la normalizzazione dei danni stampati non
sono state cambiate. Copertura e Difesa leggono gli eventi reali. La Batteria
consuma una Difesa da un colpo sul primo impatto: gli altri due vengono valutati
separatamente. Il Condensatore spende prima della Difesa; se non spara non paga.
Una Energia Rara da due cariche si esaurisce; Epica e Leggendaria conservano
rispettivamente una e due cariche. Nessun colpo aggiunto per ragioni sceniche.

## Effetti integrati nella plancia

`OfficialFleetBattle3D` usa il renderer cinematografico esistente con due
nuove famiglie. I proiettili partono da posizioni variabili oltre il bordo
inferiore o superiore e raggiungono il bersaglio determinato dal motore.
Nessun modello dell'intera arma appare sul campo.

La Batteria emette tre lobi di fuoco separati con contatto a ventaglio;
l'Epica aggiunge scie elicoidali e la Leggendaria intrecci prismatici.
Il Condensatore comprime un singolo fuso incandescente, con contrazione e
scarica assiale al contatto; l'Epica ha contorni controrotanti e la
Leggendaria una struttura sfaccettata. Audio, durata e reazione dello scafo
sono specifici delle famiglie. Difesa, danno nullo, movimento ridotto e
interruzione della scena hanno percorsi dedicati.

La pagina generata da `node scripts/review-maglio.mjs` monta la battaglia
ufficiale e il suo registratore acquisisce la plancia reale e l'audio della
scheda. Il precedente video dello studio separato non prova questa integrazione.

## Verifica

Test mirati su entrambe le parti e i due slot: colpi reali, copertura, Difesa,
pagamento e residui Energia, geometria finita, sincronizzazione, testi e PNG.
Controlli TypeScript e build Vite dell'app e della pagina di battaglia.
La vibrazione fisica sul telefono dell'autore richiede prova sul dispositivo.
Collaudo dal vivo completato sul commit `45d8523331a33528766a2ac74fb2dce4eb1b6ecd`,
849 sorgenti verificati nel monitor StackBlitz esistente. Rapporto:
`docs/collaudi/thermal-fire-2026-11-29/VERIFICA_STACKBLITZ.md`.

## Pubblicazione

Destinazione canonica: `marcoteghini1988-ai/test7/main`. Il controllo automatico
di approvazione ha rifiutato la scrittura diretta su `main`, giudicando non
abbastanza esplicita l'autorizzazione dell'ultimo messaggio. Le risorse e il
codice sono quindi preparati in `codex/thermal-fire-cards-20261129` nello stesso
repository, come proposta verificabile. Non è un fork né una nuova versione
ufficiale. Non aggirare il blocco aggiornando `main` con un altro strumento.
