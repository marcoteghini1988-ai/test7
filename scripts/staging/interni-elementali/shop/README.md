# Interni del mercato, integrazione di collaudo
Il motore Home/Fulmine è già il percorso reale per tutti i mercati della campagna.
L'apertura passa da `campagna/mercati/ingresso.js` a TerritoryMarketScreen → ShopTrialRoom, quindi usa catalogo elementale, saldo locale, preventivo per mancanza di crediti, conferma, ricevuta e carte persistenti. Non si aggiunge una seconda implementazione.

Applicare `node install.mjs /percorso/dist-stage` sul prodotto del collaudo, dopo che esistono `campagna/mercati/ingresso.js`, `campagna/ui-comune/comune.css` e il bundle `TerritoryMarketScreen-*.js`. Non eseguire sul prodotto ufficiale. L'installer aggiunge solo gli asset presenti in `locali` e raccorda i panorami tramite iframe già autorizzato; la cartella degli altri mercati e il sistema dei salvataggi non cambiano. Gli asset locali sono caricati solo con storage di collaudo attivo. Mantiene i quattro punti, coordinate prodotti, gesti, prezzi, inventario e interazioni già esistenti. All'interno dei mercati l'intestazione e la lista prodotti non si sovrappongono.

Acqua: sala coerente con Mercato dei Pontili (pietra, travi a vista, vetrate rettangolari sul fiume alpino, non arcate su canale mediterraneo). Meccanica provata tramite Home → Mappa → Acqua → Mercato nello snapshot release 87d6ed2 caricato localmente; non è una pubblicazione né un controllo di un telefono fisico.

| Città | Scena di collaudo |
|---|---|
| Acqua | Rifatta: travi e vetrate rettangolari sul fiume della valle, scorte su mensole di legno. |
| Metallo | Rifatta: lamiere rivettate e ferro brunito, darsena e carroponte oltre le finestre. |
| Ghiaccio | Rifatta: tende d'ambra separate, passaggi aperti sulla neve, scorte ancorate ai ripiani ridisegnati. |
| Gravità | Rifatta: volta bassa, tenda ramata, gola e rocce sospese alle finestre. |
| Fuoco | Conservata: tendaggi ramati e luce calda coerenti col tetto in tela a spicchi. |
| Ombra | Conservata: tavole, stoffe scure e luce di candela; stesso ambiente del banco esterno. |
| Vento | Conservata: vele e drappi tesi aperti verso l'altopiano, come la tenda esterna. |
| Terra | Conservata: pietra e banchi da cava dietro la tenda verde. |
| Luce | Conservata: sala dorata con vetrate colorate. |
| Fulmine | Riferimento meccanico; nessun rifacimento del panorama. |

Compatibilità: lo Shop per i nove elementi conserva gli stessi banchi (mazzi, pacchetti, singole, scambi) e la forma ufficiale dei pacchetti; glifo/riflessi e assortimento variano per elemento. Il saldo locale resta visibile in panoramica in basso, senza duplicare la barra ufficiale sopra. Il pacchetto Comune di Acqua è stato comprato e aperto fino a cinque carte nello snapshot su telefono/Fold emulati (in entrambe le sessioni partita locale nuova: 8 Crediti Acqua, offerta 4 Prismi a saldo zero, Annulla non apre, Conferma prosegue, ritorno in città). Gli effetti e meccaniche non pertinenti non sono toccati.
