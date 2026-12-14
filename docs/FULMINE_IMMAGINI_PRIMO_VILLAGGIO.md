# Fulmine — immagini per il primo territorio della campagna

Scheda di produzione grafica. Riferimento: [Campagna touch — Fulmine](CAMPAGNA_TOUCH_TERRITORI.md). Questa scheda non aggiunge asset al gioco e non attiva la scena.

## Consegne PNG

| File da consegnare | Priorità | Tipo | Misure |
| --- | --- | --- | --- |
| `fulmine-sala-generatore.png` | Necessario | Fondale a schermo intero, opaco, senza trasparenza | 2160 × 3840 px, 9:16 |
| `fulmine-arena-voltillery.png` | Facoltativo, solo se si sceglie una seconda sala | Fondale a schermo intero, opaco, senza trasparenza | 2160 × 3840 px, 9:16 |

Usare PNG in sRGB, senza testo, filigrane, cornici o interfaccia. Consegnare le immagini separate, non un collage. Questi sono i nomi dei file sorgente da consegnare; l’eventuale conversione in WebP per il gioco viene dopo.

## 1. `fulmine-sala-generatore.png`

**Cos’è:** l’interno vuoto di una centrale del 2040, nel mondo di Helios. Stesso livello di realismo della Biblioteca e della Cripta: pietra chiara con venature vere, metallo spazzolato, rame brunito, giunzioni e fissaggi plausibili. Vetrate alte su montagne e cielo temporalesco; luce fredda dall’esterno e accenti caldi sobri all’interno. Una centrale credibile, non una sala astronave generica, non cartone e non neon ovunque.

**Inquadratura:** frontale, centrata, leggermente dall’alto. Pavimento continuo e libero per circa i due terzi inferiori. Mantieni sgombra la zona centrale e quella attorno al centro: devono ospitare il cilindro, i condotti e tutti e nove gli sfidanti, disposti in cerchio. Colloca i dettagli architettonici in alto e sui lati; non affidare la composizione a elementi importanti sul bordo, che cambiano visibilità su telefoni stretti e Fold. Lascia leggibile l’angolo superiore sinistro per il ritorno e il conteggio.

**Non disegnare:** generatore, macchine, Voltillery, avatar, piedistalli, buche, gradini o anelli nell’area di gioco, fasci di luce di avanzamento, fulmini davanti alla camera, ombre di oggetti non presenti, simboli, titoli o pulsanti. Gli oggetti 3D verranno appoggiati sul pavimento e proietteranno le proprie ombre.

## 2. `fulmine-arena-voltillery.png` — solo se serve

**Cos’è:** il cuore della centrale dopo l’apertura. Stessa architettura della prima sala, ma più profonda: struttura e condotti luminosi ai lati, centro libero per Voltillery. Stessa camera, prospettiva, altezza del pavimento, materiali e direzione della luce. Il giocatore deve capire che è ancora nello stesso impianto, non che è stato teletrasportato.

**Non disegnare:** Voltillery, altri veicoli, il cilindro in movimento, raggi al centro, testo o pulsanti. Non produrre questo PNG se l’arena si rivela nella stessa sala: l’apertura animata è sufficiente. Se si usa un secondo fondale, deve apparire dietro l’apertura, non sostituire l’animazione con uno stacco.

## Adesivi, oggetti ed effetti: cosa non va nei PNG

- **Nessun adesivo o ritaglio PNG è richiesto.** I due fondali sono immagini ambientali intere e opache: niente bordo bianco, ombra da adesivo o sagome incollate.
- **Generatore, segmenti mobili, condotti, nove postazioni, sfidanti e Voltillery:** restano oggetti con volume nella scena, in strati separati dal fondale. Riutilizzare i modelli ufficiali degli sfidanti e di Voltillery e il generatore interattivo della prova; niente immagini appiattite al loro posto.
- **Fasci, accensione dei condotti, scintille e ombre di contatto:** si controllano nel gioco. Se in futuro servisse una texture per particelle, dovrà avere sfondo trasparente, senza bordo o ambientazione incorporata; non fa parte di questa consegna.
- **Niente immagini da rifare** per carte, icone, testi o comandi della Home in questa fase.

## Verifica prima di produrre il secondo PNG

Montare prima il solo fondale della sala e guardarlo con il cilindro e le macchine nel gioco, su Android stretto e Fold. Controllare che il pavimento sostenga visivamente i modelli e che durante la rotazione gli sfidanti restino leggibili. Verificare che l’arena e Voltillery non siano visibili prima di nove vittorie distinte. Solo a quel punto decidere se produrre il secondo fondale.
