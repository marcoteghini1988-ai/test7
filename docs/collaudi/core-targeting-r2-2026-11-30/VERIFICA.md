# Nucleo / Torretta — rifacimento effetti, revisione 2

L'autore ha respinto la revisione 1: «sono simili a quelli creati per altre
carte», «crea qualcosa di unico per ogni carta arma» e «queste rifalle».
I fronti erano approvati e non sono stati modificati. Il rifacimento riguarda
le quattro evoluzioni Incandescent Core Cannon e le due Pyroclastic Targeting
Turret. La nuova resa viene mostrata per la valutazione dell'autore; il fatto
che sia implementata e collaudata non equivale ad approvazione estetica.

## Confronto prima della creazione

Aperti il registro delle 82 varianti e i renderer delle 29 famiglie già create.
Il [catalogo delle identità](../../CATALOGO_IDENTITA_EFFETTI_ARMI.json) descrive
sagoma/movimento, contatto e materia di ogni famiglia, con ID e rarità.
Sono già presenti magma in parabola, capsule balistiche, aghi termici, fusi
compressi, getti elicoidali, vortici cavi e cortine a ventaglio. La sfera liscia
e il piccolo dardo della revisione 1 riprendevano troppe di quelle forme.

Regola salvata in AGENTS.md e REGOLE_PERMANENTI_EFFETTI_CARTE.md: aprire il
catalogo prima di ogni nuovo effetto, confrontare anche movimento, scia,
contatto e suono, distinguere le famiglie e mantenere parentela fra le rarità.
Una tinta, un ID o test diversi non provano unicità visiva: serve il video.

## Nuove identità

| Famiglia | Volo | Contatto | Suono |
| --- | --- | --- | --- |
| Incandescent Core Cannon | Massa di combustione irregolare, lobi a convezione e lingue di fuoco, coda corta di brace e fuliggine | Una deflagrazione a lobi che sale dal punto reale dello scafo e svanisce | Soffio di fornace, pressione bassa e crepitio |
| Pyroclastic Targeting Turret | Cresta asimmetrica di fiamma e cenere; devia su una S poco profonda e si riallinea al bersaglio | Una vampata tangenziale che si disperde in cenere, distinta dal getto ascendente del Cannone | Sibilo di gas caldi e crepitio secco |

Le evoluzioni aumentano strati, dettaglio e complessità dello stesso fenomeno.
La natura resta Fuoco, senza aggiungere geometrie elettriche o colori freddi
per simulare la rarità. Tutte le particelle fanno parte di un unico colpo:
nessun aumento di danni, Bruciature, penetrazione, bersagli o costi.
Origini variabili ai bordi A/B, vero scafo, reazione e ripristino esistenti.
Difesa: fiamma che si apre sullo scudo; niente combustione della nave.
Quota HP zero: piccolo contatto; fuoco impedito: nessun lancio.

## Prova reale e video

Sorgente `55cde2db1908dd4440beddf00f8b7858f665acfc`, 882 file: package salvato e ricaricato nella
stessa copia StackBlitz. Un primo download si è interrotto per SocketError;
un normale riavvio npm ha completato i sorgenti e Vite. Nessun percorso o
servizio alternativo usato per la partita.
Scenario di collaudo sulla vera OfficialFleetBattle3D e sul motore reale;
selezione dalla mano, slot ed ESEGUI. Non è un renderer separato o un PvP di rete.
Sei varianti A/B, slot 1/2 e 2/1/0 supporti: dodici colpi con i nuovi motivi
DOM, zero Energia spesa. La Torretta Epica è stata provata anche con Difesa
su entrambi i lati: zero danno e fase shield-contact. Arma impedita: nessun
proiettile e tutte le sei barre HP intatte.

[Video nuovo con audio, 1:04](https://chatgpt.com/library?file_id=libfile_167ddf0421c4819183b6ee5f896b4569&account_id=personal) · [Originale WebM](https://chatgpt.com/library?file_id=libfile_9b4cf6f3174481918cd76f35140e87e2&account_id=personal).
MP4 900×1600, 30 fps, H.264/AAC 48 kHz mono, 7.243.452 byte, 64,381 s.
Audio reale della scheda, media −24,6 dB e picco −0,5 dB; nessun audio
sostitutivo. Eliminati soltanto intervalli inattivi, velocità originale.
Fotogrammi di volo e contatto controllati dopo la registrazione.
Dati osservati: [verifica.json](verifica.json).

455 test mirati passati, inclusi 106 del lotto, regressioni delle famiglie
precedenti e 17 Strategie; TypeScript, build Vite e struttura passati.
L'asserzione di completezza del catalogo impedisce di aggiungere fronti al
registro senza registrarne la famiglia nel confronto. Non pretende di
misurare automaticamente l'unicità estetica.

Restano da verificare la vibrazione fisica sul telefono e la futura scheda
Artificiere. La CI generale conserva i controlli storici non superati già
descritti nel rapporto del lotto: non viene dichiarata interamente verde.
