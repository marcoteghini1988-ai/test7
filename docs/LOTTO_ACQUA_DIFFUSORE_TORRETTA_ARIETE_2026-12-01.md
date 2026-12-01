> Stato corrente: i sei fronti sono approvati con «ok, gli effetti?» e attivi nel registro a 100. Effetti implementati, collaudati live e approvati dall’autore con «ok» dopo il video compatibile. Stato: `src/fleetNext/waterTrackingIntegrationReview.json`.

# Sei carte Acqua — Diffusore, Torretta, Ariete — 1 dicembre 2026

Il precedente lotto Gemellata E/L, Doppia Mandata R/E/L e Diffusore R è approvato anche negli effetti con «ok procedi» dopo il video da 2:24. Il suo stato non è più in review.

Questi **sei fronti approvati sono inseriti**. Il registro giocabile è a 100. Le meccaniche e i valori esistenti restano quelli del motore.

| Carta proposta in inglese | Rarità | Valori nominali effettivi | Condizione |
| --- | --- | --- | --- |
| Tidal Fan Diffuser | Epic | 58 / 43 / 37 HP per bersaglio | 0 / 1 / 2 Carte Energia Acqua: fino a 1 / 2 / 3 bersagli |
| Tidal Fan Diffuser | Legendary | 81 / 61 / 54 HP per bersaglio | Stessa funzione |
| Hydrotracking Turret | Rare | 22 HP, eventuali 14 HP aggiuntivi | Secondo colpo solo con Personaggio attivo e altro bersaglio disponibile |
| Hydrotracking Turret | Epic | 53 HP, eventuali 34 HP aggiuntivi | Stessa funzione |
| Hydrotracking Turret | Legendary | 74 HP, eventuali 46 HP aggiuntivi | Stessa funzione |
| Abyssal Hydraulic Ram | Rare | 22 / 36 / 48 HP, un colpo | 0 / 1 / 2 Carte Energia Acqua fisiche presenti |

Tutte durano un turno proprio. Diffusore e Ariete non consumano Energie. Il Diffusore può raggiungere la madre ignorando la copertura; la Torretta può farlo con il suo colpo bonus. Le Difese restano applicabili. La Torretta non ha un costo Energia; il secondo colpo non viene mostrato come incondizionato.

I nomi inglesi sono quelli dei fronti approvati; gli ID restano quelli del catalogo. La Torretta ha ID storico “crioguidata” ma elemento Acqua: l'illustrazione e l'effetto rappresentano acqua liquida. Nessuna conversione a Ghiaccio.

## Video e collaudo ufficiale

[Video dei 17 casi, 3:07 con audio](https://chatgpt.com/library?file_id=libfile_1422184556b48191b85d9b768c9c5f54&account_id=personal) · [Registrazione originale](https://chatgpt.com/library?file_id=libfile_f1b028fc7db081919dbd6574b2f0d402&account_id=personal).

915 sorgenti StackBlitz dal commit `ed3eb56de6f7d7bad80109aa310674ea825ca4a9`, sei varianti, 57 proiettili A/B, due slot, veri livelli Energia e Personaggio assente/attivo/scaduto. Difese, madre, bersaglio bonus assente e distruzione del supporto inclusi. Contatti e reazioni degli scafi osservati per le tre famiglie; nessun errore applicativo durante la registrazione. 177 nuovi test e 680 regressioni passati, TypeScript/Vite/struttura riusciti. Esclusioni e limiti del CI generale in `docs/collaudi/water-tracking-2026-12-01/VERIFICA.md`. L’autore ha approvato i sei effetti con «ok» dopo la consegna del [video MP4 compatibile](https://chatgpt.com/library?file_id=libfile_2cfc4c7ce3388191960c3450225b70cf&account_id=personal).

## Grafica e verifiche

Il Diffusore Epico conserva il Raro e aggiunge collettore e pistoni d'argento; il Leggendario conserva il tutto e aggiunge quattro piastre prismatiche articolate. La Torretta Rara ha scafo ovale, due serbatoi, braccio snodato e ugello in gimbal; l'Epica aggiunge stabilizzatori e attuatore d'argento, la Leggendaria un giogo prismatico. L'Ariete è un apparato completo a pistoni con bocca larga, diverso da getti e ventagli. Niente pareti, piedistalli di scena o pistole.

Cornici Arma rosse PNG autentiche, simboli autentici, carattere originale e geometria 3072×4608. Le undici sorgenti sono verificate per SHA-256; dodici impaginazioni EN/IT superano i controlli di ingombro, e la prova raster italiana usa la stessa base senza testo. Le sei illustrazioni AI native sono 1448×1086: questo è distinto dalla risoluzione finale dei fronti. 15 scenari offline verificano i valori effettivi del motore; la sinergia del Personaggio è isolata come condizione, senza progettare nuovi personaggi. I dodici PNG finali e le basi senza testo sono materializzati su GitHub e verificati per hash: esattamente i byte approvati, senza rigenerazioni.

## Effetti implementati e collaudati

- Diffusore E/L: sviluppano il ventaglio liquido approvato, con maggiore aerazione e pieghe aperte, stessi lobi e bersagli reali.
- Torretta: getto liquido sottile con una curva di puntamento e spruzzo obliquo. Il secondo getto segue soltanto il bonus effettivo del Personaggio verso un altro bersaglio, con riscontro anche sulla carta Personaggio.
- Ariete: un solo impulso idraulico corto, largo e deformabile; il fronte si schiaccia sullo scafo e si apre in lamine laterali e gocce pesanti. Nessun cilindro di vetro o sfera luminosa rigida.

Origini variabili ai bordi A/B, vere Energie nei loro slot, contatti e reazioni sugli scafi, suoni liquidi e pattern aptici coordinati seguono gli eventi del motore. Le animazioni sono implementate e osservate dal vivo; la vibrazione fisica sul telefono non è stata provata.

## Consegna e sorgenti

[Confronto delle sei carte](https://chatgpt.com/library?file_id=libfile_6bff6e598e4c81918bd478d99d4c40b6&account_id=personal) · [PNG HD e basi senza testo](https://chatgpt.com/library?file_id=libfile_fdc12401075481918ed2817b83f3e88f&account_id=personal). Ogni file singolo è nel manifesto JSON.

Ricetta: `asset-sources/card-reviews/water-fan-tracking-ram-20261201/`. Conserva sei PNG originali delle illustrazioni, prompt finali, fonti e hash, compositori, testi indipendenti e verifiche. La ricerca web preliminare delle locuzioni “Hydrotracking Turret” e “Abyssal Hydraulic Ram” non ha mostrato un omonimo esatto nell'output consultato; non è una verifica completa dei marchi o una garanzia di esclusività.
