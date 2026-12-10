# Campagna touch — 12 territori

Fonte unica: ramo `main`. Il gioco resta centrato sulle carte e sulle battaglie: niente personaggio da muovere, niente elenco di caselle. Ogni territorio ha una propria interazione ambientale. Le nove sfide pre-boss e il boss già definiti per territorio restano invariati.

## Fulmine — Generatore centrale (concept approvato 10 dicembre 2026)

### Sequenza di gioco
1. Dalla pergamena, toccare il territorio Fulmine apre una scena verticale 9:16 con un generatore cilindrico tridimensionale al centro e nove sfidanti disposti fisicamente intorno, a raggiera. Non sono caselle di un menu.
2. Scorrendo orizzontalmente con il dito il generatore ruota sul proprio asse insieme alla disposizione circolare degli sfidanti. Il fronte mette in evidenza lo sfidante selezionabile; il gesto di rotazione non avvia la sfida. Toccare lo sfidante avvia la battaglia esistente.
3. Si affrontano i nove sfidanti in progressione usando le identità, i mazzi e le macchine pre-boss canonici. Una vittoria effettivamente registrata accende il condotto energetico corrispondente sul generatore; una sconfitta o una seconda vittoria sullo stesso incontro non alimenta altri condotti. Il salvataggio esistente resta fonte della progressione.
4. Dopo la nona vittoria, tutti i condotti convergono con fasci luminosi verso il centro. Il generatore si accende, la struttura si apre e una sequenza cinematografica continua rivela l'arena a tema del boss con la sua Macchina Madre. Il filmato non costituisce una vittoria automatica.
5. Toccare il boss/Madre nell'arena apre la battaglia ufficiale. Dopo la riapertura dell'area deve rimanere disponibile se già sbloccato: non si chiedono altre nove vittorie o di recuperare progressi perduti.

### Direzione visiva e interazione
- Modello 3D originale del generatore con nove punti/condotti distinguibili, basamento e parti mobili; niente sprite piatti presentati come 3D. Gli sfidanti sono presenze fisiche visibili attorno al nucleo, con risorse ufficiali, non pulsanti rettangolari.
- Rotazione fluida e controllabile con un dito, inerzia breve e arresto leggibile sullo sfidante. Separa tap e swipe; nessun avvio involontario della battaglia durante la rotazione. Usare l'arenа boss e il motore di battaglia ufficiali, senza copiare il gioco.
- Fasci di luce progressivi coerenti con l'energia del territorio. La sequenza di apertura deve mostrare il movimento reale dei pezzi e la transizione all'arena, non un cambio di schermata improvviso. Audio e vibrazione da convalidare.
- Nessun nuovo costo, puzzle obbligatorio, potere, risorsa o modifica al bilanciamento introdotti da questa presentazione.

### Criteri di collaudo futuro
- A 0/9 il boss è chiuso; da 1 a 8/9 i punti riflettono unicamente le vittorie persistenti e distinte; a 9/9 si apre l'arena. Una sconfitta, il ritorno alla Home, refresh o riavvio non azzerano né incrementano impropriamente il progresso.
- Tutti i nove incontri canonici raggiungibili in successione; tap e swipe con touch su telefono, camera stabile e leggibilità; accesso al boss soltanto dopo il nono sfidante.
- Verificare transizione video/animazione, accesso alla battaglia reale, prestazioni e audio su mobile. Modelli e animazioni devono essere mostrati all'utente prima del collaudo definitivo.

**Stato:** concept approvato e documentato; implementazione runtime, modelli originali, sequenza di apertura, collegamento e collaudo non ancora completati. Nessun asset schematico del concept è considerato grafica definitiva.

## Altri 11 territori
Da progettare individualmente con l'utente; non replicare il generatore del Fulmine. Il 13º territorio segreto resta nascosto secondo le regole di campagna già approvate.
