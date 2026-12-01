> Aggiornamento 01/12/2026: revisione 1 Acqua respinta, revisione 2 approvata dall’autore con «ok procedi» dopo il nuovo video di 1:13. [Rapporto e prova correnti](collaudi/water-r2-2026-11-30/VERIFICA.md). Torretta Fuoco L ancora in attesa di giudizio. Le descrizioni e il video R1 sotto restano soltanto storici per Acqua.

# Torretta Leggendaria, Cannone Abissale e Batteria Gemellata

L'autore ha chiesto «ok, procedi con gli effetti» dopo le sei anteprime complete. L'inserimento comprende i fronti originali e i livelli EN/IT, senza rigenerazione. Il registro passa da 82 a 88 varianti; le sei nuove animazioni rimangono da valutare nel video.

| Famiglia | Rarità | Danno nominale | Colpi | Durata |
| --- | --- | --- | --- | --- |
| Pyroclastic Targeting Turret | Leggendaria | 102 HP, +35% solo con Artificiere realmente attivo | 1 | 1 turno proprio |
| Abyssal Compression Cannon | C / R / E / L | 16 / 40 / 95 / 133 HP | 1 | 1 turno proprio |
| Twin Hydroballistic Battery | Rara | 18 HP per colpo, 36 HP totali | 2 | 1 turno proprio |

Nessun costo Energia; copertura, Difese, Terreni, bersagli e valori del motore conservati. Il Personaggio Artificiere resta in progettazione e non viene attivato dall'inserimento dell'Arma.

## Identità degli effetti

Prima di realizzare gli effetti sono state confrontate le 29 famiglie già create. Il Cannone forma un cilindro trasparente di acqua compressa, con bolle di cavitazione, pellicola liquida e gocce, seguito da uno spruzzo idraulico a corona. Rara aggiunge pelle di taglio e ondulazioni, Epica una cavitazione più articolata e riccioli d'acqua al contatto, Leggendaria due pieghe liquide e rifrazioni mobili. Non vengono aggiunti impatti.

La Batteria emette due creste d'acqua ripiegate e schiumose, distanziate di 430 ms. Ogni onda ha il suo contatto a lamina sul bersaglio effettivo: se il primo supporto viene distrutto, la seconda segue il nuovo bersaglio deciso dal motore. Su Difesa l'acqua si appiattisce sulla protezione, senza ferita o contraccolpo dello scafo; senza emissione non appare alcun colpo.

La Torretta Leggendaria conserva la cresta piroclastica r2 e sviluppa due riccioli di fiamma e cenere. Mantiene un solo colpo, senza stato Bruciatura inventato. Il bonus Personaggio si mostra soltanto se l'evento reale lo attiva.

Il motore pluricolpo espone ora metadati di emissione, blocco e distruzione anche a danno zero. Questo permette di distinguere un'onda fermata dalla Difesa da un'Arma che non può sparare, senza cambiare la risoluzione HP.

## Risorse e verifica

I dodici PNG nativi 3072×4608 sono riproducibili dalla ricetta originale e controllati con SHA-256 prima della pubblicazione; i sei originali e le basi restano invariati. Testi esterni: `abyssTwinTexts.en.json` / `.it.json`. Ripristino: `scripts/restore-abyss-twin-fronts.mjs`. Stato e hash: `src/fleetNext/abyssTwinIntegrationReview.json`.

590 test mirati passati, TypeScript, Vite e struttura riusciti. Collaudo reale StackBlitz concluso su `f820c35424ef7dfc1125cd16cb6245d58be98c89`: 898 sorgenti, otto casi A/B, sei varianti, 22 proiettili, due slot, 0/1/2 supporti, madre, Difesa e cambio bersaglio. Corretti due reset rimasti del setter Smontaggio archiviato; registrazione successiva alla correzione senza errori durante i casi. 82 test ripetuti dopo questa correzione.

[Video con audio, 1:23](https://chatgpt.com/library?file_id=libfile_6e59748ca4b08191baf986c90583b130&account_id=personal) · [Originale integrale](https://chatgpt.com/library?file_id=libfile_fd9666b660d88191aead94a6d1fac20d&account_id=personal). Velocità originale e audio della scheda. Nuovi effetti da valutare dall'autore; vibrazione fisica sul telefono non verificata. [Rapporto completo](collaudi/abyss-twin-2026-11-30/VERIFICA.md).
