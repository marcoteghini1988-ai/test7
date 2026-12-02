# Sostituzione o creazione delle carte Robot Attack dalla vecchia categoria Carte Arma

Ogni chat lavora su un solo elemento nel repository `marcoteghini1988-ai/test7`, ramo `main`. Per esempio, se l’autore dice «Lavoriamo sulle Robot Attack Luce», usa il Fuoco come riferimento grafico e prepara le carte Luce.

## 1. Ritrova le dieci famiglie e le loro evoluzioni

Consulta su GitHub il catalogo di conversione, le carte giocabili e i lotti già approvati in attesa di inserimento. Prepara l’elenco delle **10 famiglie** dell’elemento assegnato. Per ciascuna annota nome, ID della famiglia, ID e rarità di ogni variante prevista, effetto approvato e grafica disponibile. Conta separatamente famiglie e varianti. Se il conteggio differisce da dieci, indica le famiglie trovate e gli eventuali posti ancora da definire. [Catalogo per elemento e rarità](ROBOT_ATTACK_CATALOGO.md) · [Carte ed evoluzioni nel gioco](../src/fleetNext/weaponRarityEvolutions.js)

| Situazione della singola variante | Come procedere |
| --- | --- |
| Esiste una vecchia carta Arma illustrata | Prepara la nuova immagine Robot Attack per la stessa carta, con lo stesso ID, la stessa rarità e lo stesso effetto. |
| La carta e il suo effetto sono approvati, ma manca la grafica o l’inserimento | Crea direttamente la carta in formato Robot Attack con le regole approvate. |
| Esiste già una Robot Attack approvata | Usa il fronte approvato e includilo nel lotto da mostrare. |
| Manca anche la definizione della carta o del suo effetto | Segnala cosa resta da decidere e procedi con le carte già definite. |

## 2. Disegna il robot a partire dal suo attacco

Apri le Robot Attack Fuoco già inserite. Confronta il Mortaio Magmatico dalla Rara alla Leggendaria per vedere come si riconoscono lo stesso robot e il suo attacco attraverso le evoluzioni. [Rara](../public/assets/fleet-weapon-fronts/robot-attack/weapon-designed-plasma-mortaio-magmatico.webp) · [Epica](../public/assets/fleet-weapon-fronts/robot-attack/weapon-designed-plasma-mortaio-magmatico-rarity-e.webp) · [Leggendaria](../public/assets/fleet-weapon-fronts/robot-attack/weapon-designed-plasma-mortaio-magmatico-rarity-l.webp)

Per la famiglia su cui lavori, leggi cosa succede davvero in battaglia. Disegna un robot originale e riconoscibile che esegue quell’attacco. Mostra da quale parte del corpo parte e come si manifesta l’elemento. A ogni rarità aggiungi un dettaglio meccanico visibile anche sul telefono. La conversione riguarda la grafica. Usa i nomi, i valori, i bersagli, il numero di colpi, la durata, i costi e gli effetti di battaglia già approvati per quella variante. [Procedura grafica ufficiale](PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md)

## 3. Componi la carta con i file ufficiali

- Usa la **cornice HD originale** della rarità, nel formato 3072 × 4608 con il pannello rosso. [Quattro cornici ufficiali](riferimenti-carte/basi-rarita-ufficiali-2026-11-24/arma-rosso)
- **In alto a sinistra** inserisci direttamente il file ufficiale del volto robotico con una sola lente centrale. Usa la stessa icona su ogni elemento e in ogni esportazione. [Icona Robot Attack](../public/assets/fleet-ui/robot-attack.svg)
- **In alto a destra** inserisci il simbolo ufficiale dell’elemento assegnato. Controlla che l’illustrazione lasci visibili entrambi i medaglioni per intero. [Simboli degli elementi](riferimenti-carte/adesivi-slot-2026-11-24/elementi)
- Prepara il fronte completo e la base senza testo. Usa **Robot Attack** come categoria in entrambe le lingue, con inglese predefinito e testo italiano su un livello separato. [Esempio di base senza testo](../public/assets/fleet-weapon-fronts/robot-attack/weapon-designed-plasma-mortaio-magmatico-text-base.webp)

## 4. Mostra il lotto completo prima di sostituire

Mostra **in chat tutte e dieci le carte con tutte le evoluzioni previste**, raggruppate per famiglia e ordinate per rarità. Ogni anteprima deve mostrare il fronte completo. Indica il totale delle famiglie e quello delle varianti mostrate, segnalando le eventuali mancanti. Fino all’approvazione dell’autore, tieni le anteprime separate dal gioco e conserva tutte le vecchie carte e i loro file.

## 5. Inserisci le varianti approvate e rimuovi le vecchie immagini

1. Quando l’autore dice **«ok, approvate»**, integra su `test7/main` le varianti che ha approvato. Per una sostituzione, collega fronte e base allo stesso ID che usano già mazzi, collezione ed evoluzioni. Per una carta in attesa del primo inserimento, pubblica direttamente la Robot Attack. Registra i due file con i rispettivi hash SHA-256. [Registro delle integrazioni](../src/fleetNext/approvedWeaponIntegration.json)
2. Controlla nel gioco la carta in collezione, in mano, in entrambi gli slot Robot Attack e durante l’attivazione. Verifica le icone, i testi EN/IT e la corrispondenza con l’effetto approvato. [Controllo dei medaglioni](../scripts/check-robot-attack-icons.py)
3. **Solo per ogni variante approvata, inserita e verificata**, elimina dal progetto il vecchio fronte Arma, la vecchia base, le vecchie illustrazioni sorgente, le anteprime e le copie archiviate o suddivise in parti. Aggiorna i riferimenti e gli script di ripristino che potrebbero ricrearle. Se un archivio contiene anche altre carte, rimuovi soltanto i file esclusivi della variante sostituita e conserva le risorse condivise.
4. Verifica che il gioco e gli script carichino i file corretti dopo la pulizia. Aggiorna nel catalogo le righe dell’elemento assegnato e indica all’autore quali famiglie e rarità sono state inserite e quali aspettano ancora l’approvazione.
