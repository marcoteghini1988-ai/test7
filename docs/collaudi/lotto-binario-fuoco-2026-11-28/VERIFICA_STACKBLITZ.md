# Collaudo delle sei carte Fuoco — 28 novembre 2026

Il successivo «ok» dell'autore approva i sei fronti inglesi e gli effetti della revisione 2. L'integrazione è pubblicata in `f5c3dd8d74f8f74120c5aa9c7a53d85e171c35dc`. Il commit automatico successivo `23a541e311f96d65ad24959e9d8b1b1f79991afc` modifica soltanto un precedente rapporto, senza cambiare il sorgente collaudato.

## Carte e immagini

Registro: **64 varianti approvate** — 22 Metallo, 31 Fulmine, 11 Fuoco.

| Carta EN | Rarità |
| --- | --- |
| Binary Overload Cannon | Legendary |
| Thermophagic Coupler Cannon | Epic, Legendary |
| Pressurized Crucible Howitzer | Rare, Epic, Legendary |

I sei fronti EN e le sei basi neutre sono copie byte per byte degli originali approvati, a 3072×4608 RGBA. Le dodici voci GitHub sono state confrontate con i blob locali. Nel browser tutte le sei basi sono risultate caricate a 3072×4608 dal commit collaudato. Il passaggio EN/IT dell'Obice Leggendario conserva lo stesso URL dell'immagine; cambiano i testi separati. Le etichette generali della plancia restano in parte italiane.

## Partita osservata

Copia esistente: `https://stackblitz.com/edit/github-edu2s6xy`.
Pagina di collaudo: `.maglio-review.html`, che monta **OfficialFleetBattle3D** con scenari preparati dal risolutore effettivo. Non è il precedente studio isolato Canvas.

Sincronizzazione verificata nell'editor: commit `f5c3dd8d74f8f74120c5aa9c7a53d85e171c35dc`, **833 sorgenti**, 87 aggiornamenti. Verificati entrambi i lati nei dodici scenari completati:

| Caso | Riscontro osservato |
| --- | --- |
| Binario T1, due supporti | Primo supporto: 174→164 HP per entrambi i lati; madri invariate |
| Binario T2 | Costo madre: 820→771 HP per entrambi; nessun proiettile di attacco |
| Binario T5 | Danni distinti ai due supporti e alla madre; snapshot finale simmetrico A/B: 110, 582, 132 HP |
| Obice Raro, supporto | 96→72 HP per entrambi |
| Obice Epico, secondo slot, madre | 631→580 HP per entrambi |
| Obice Leggendario, supporto | 174→94 HP per entrambi |
| Accoppiatore Epico T1 | Ricarica del Binario, carica e cura effettive; snapshot finale simmetrico A/B |
| Accoppiatore Epico T2 | Finale del Binario e secondo colpo; snapshot finale simmetrico A/B |
| Accoppiatore Leggendario T1 | Ago rapido, carica a tre nastri e cura effettiva |
| Accoppiatore Leggendario T2 | Finale combinato e secondo colpo; snapshot finale simmetrico A/B |
| Obice Leggendario, Difesa | Colpo A bloccato: madre B resta 820; normale risposta B: madre A 750 |
| Accoppiatore T2, madre inizialmente piena | Nessuna cura fittizia A prima della risposta B; la cura B può avvenire dopo il danno ricevuto nel medesimo scambio |

Senza Binario, la carta Accoppiatore mostra il requisito e `aria-disabled=true`. I controlli automatici coprono inoltre blocco del fuoco, scadenza, prerequisiti, assenza di doppio prelievo, carica e cure limitate agli HP effettivi.

Gli attacchi A/B entrano dai rispettivi bordi. Binario, ago dell'Accoppiatore e capsula dell'Obice usano i renderer condivisi, tempi e suoni specifici; i flussi HP non producono colpi aggiuntivi. Non sono state cambiate le regole o i valori approvati. Il riscontro aptico fisico sul telefono non è stato attestato.

## Registrazione

La scheda del gioco è stata acquisita tramite getDisplayMedia con l'audio della scheda. Il video originale conserva i tempi nativi. La copia MP4 cambia contenitore/codec e scala, senza accelerazione, doppiaggio o audio aggiunto.

- [Video MP4 della partita](https://chatgpt.com/library?file_id=libfile_ff42e49a99448191bb7b7fcceb65d8d0&account_id=personal): 230,109 s, 720×1280, H.264, AAC mono 48 kHz, 15.966.234 byte.
- [Originale WebM](https://chatgpt.com/library?file_id=libfile_9816fc65e60081919a5144c4954d0776&account_id=personal): 900×1600, VP9/Opus, 104.793.055 byte.
- SHA-256 MP4: `5286585cca72413ccd98f1138e2119edf1e36b1eae3ef01ebed6c7ae4226aeb6`.
- SHA-256 WebM: `124aed424e393a5b405e6e6905bb7339144584a673938930ab4b947cbe77cce0`.

Il filmato contiene anche i tempi di preparazione dei casi. La fluidità osservata dipende dalla sessione browser. Il livello audio decodificato della copia MP4 ha media -23,9 dB e picco 0 dB; non è stata applicata una normalizzazione successiva.

## Controlli automatici

- Suite mirata iniziale: 16/16; successivi controlli di asset, testi, UI, catalogo e regressioni: 100/100.
- Suite completa: **2448/2449**. Resta l'asserzione storica in `officialSpecialCardArt.test.js` sui titoli impressi negli SVG originali: `PERFORANTE` rispetto al nuovo nome `TAGLIASCORTA`. Test, catalogo e illustrazione interessati non sono modificati da questa integrazione. Non presentare la suite completa come interamente verde.
- TypeScript e Vite: riusciti, 322 moduli. Per il limite di spazio del disco, la verifica finale evita la seconda copia degli asset pubblici e li include tramite hard link, conservandone tutti i byte.
- Preflight: riuscito, comprese struttura, plancia, riferimenti ai sorgenti, asset e associazioni dei renderer.

## Salvataggio StackBlitz

**Il nuovo avvio persistente non è salvato con successo.** Due tentativi nell'editor, a terminale automatico fermo e con modifica nativa, hanno dato errore del servizio; il reload ha ripreso `9fd9a4652d4ab67af25b08369a021c49fd3920ca` e 812 sorgenti. Il collaudo è comunque stato eseguito sul nuovo codice verificato. Dopo il controllo di reload la stessa copia è stata risincronizzata al commit collaudato e riaperta aggiornata, senza ulteriori dichiarazioni di persistenza.

Codice, PNG e rapporti rimangono salvati su GitHub. Una prossima sessione deve distinguere il vecchio bootstrap salvato dalla copia aggiornata in esecuzione e riprendere dal commit canonico nuovo. Non creare un altro progetto.
