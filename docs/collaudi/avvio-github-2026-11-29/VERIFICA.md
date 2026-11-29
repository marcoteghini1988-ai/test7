# Collegamento GitHub → StackBlitz verificato il 29 novembre 2026

Repository canonico: `marcoteghini1988-ai/test7`, ramo `main`.
Copia di collaudo esistente: https://stackblitz.com/edit/github-edu2s6xy .
Codice e risorse si salvano su GitHub; StackBlitz conserva solo la
configurazione che li carica per eseguire l'anteprima.

## Correzioni e riavvio effettivo

Il launcher ora risolve `main` a ogni apertura, scarica i sorgenti con
verifica degli hash e usa le immagini dello stesso commit immutabile.
Conserva tutti i dodici script e le altre impostazioni del package.
Il riferimento fisso rimane disponibile per ripetere collaudi storici.

Il servizio restituiva HTTP 413 tentando di salvare l'intero albero della
copia StackBlitz. Il solo spostamento dei file dal terminale non bastava.
A terminale fermo sono state rimosse dall'albero dell'editor le copie
`src`, `scripts`, `docs` e `public`, recuperabili da GitHub. Nessun file è
stato rimosso dal repository. Sono rimasti i file iniziali, il package
completo, il lockfile e la configurazione locale. Il salvataggio del
launcher leggero è riuscito e il suo contenuto è stato riletto dopo reload.
Non creare altre copie o fork e non salvare l'intero albero dopo il sync.

La prima versione del launcher usava `fetch` con `cache: no-store`:
il bridge WebContainer chiudeva la connessione con `SocketError: other
side closed`. Le richieste agli stessi due endpoint, senza l'opzione,
hanno restituito HTTP 200. L'opzione è stata rimossa e il caso incluso
nei controlli del launcher.

Osservazioni del riavvio riuscito:

| Controllo | Esito osservato |
| --- | --- |
| Package dopo reload | Launcher per `main`, dodici script conservati |
| Commit GitHub caricato | `117b93071bfef7f3b05fe1cd4996c54e7b943718` |
| Registro `.stackblitz-sync.json` | Repository corretto, `applied: true`, 834 sorgenti, 828 aggiornamenti |
| Avvio Vite | v6.4.3 pronto, porta 5173 |
| Pagina di collaudo | `.maglio-review.html` con `OfficialFleetBattle3D` |
| Selettore Carte Arma | 64 varianti approvate |

## Carte e testi

Sono state aperte le sei carte del lotto Fuoco precedente, già approvato
e integrato. Le basi caricate sono PNG nativi a **3072×4608**, tutti
provenienti dal commit riportato sopra:

- Binary Overload Cannon, Legendary.
- Thermophagic Coupler Cannon, Epic e Legendary.
- Pressurized Crucible Howitzer, Rare, Epic e Legendary.

Le due immagini dell'Accoppiatore sono state ricontrollate dopo il primo
caricamento: dimensioni native e `complete: true`. Nel fronte Leggendario
il cambio EN→IT cambia nome e testi, mantenendo lo stesso URL della base;
è poi stato ripristinato l'inglese. Nessun fronte è stato rigenerato.

## Prova del turno

Scenario Lince/Lince, Obice Leggendario e due supporti per lato. Il
giocatore ha selezionato la carta dalla mano e premuto ESEGUI. La plancia
ha risolto i due lati e restituito il comando al giocatore:

| Unità | Prima | Dopo |
| --- | ---: | ---: |
| Primo supporto avversario | 174 | 94 |
| Primo supporto giocatore | 174 | 94 |
| Madre avversario | 820 | 820 |
| Madre giocatore | 820 | 820 |
| Secondo supporto di ciascun lato | 174 | 174 |

Il comando ESEGUI è tornato abilitato. È una prova di riavvio e
risoluzione del turno sul nuovo collegamento, non una ripetizione completa
dei dodici scenari del lotto precedente. Non sono attestati un nuovo
collaudo audio completo o la vibrazione fisica sul telefono. I filmati
del 28/11 restano documentazione della versione allora registrata.

## Controlli automatici

Sette test del launcher e del sincronizzatore passati. Coprono due
versioni successive di `main`, immagini fissate allo stesso commit,
conservazione delle impostazioni, riferimenti fissi e invalidi, sorgenti
corrotte e servizio non disponibile. Non è stata ripetuta la suite di
combattimento completa: questo intervento modifica l'avvio dell'anteprima,
non le regole di gioco o gli asset approvati. Il fallimento storico della
suite sui titoli impressi negli SVG non è stato corretto da questo lavoro.
