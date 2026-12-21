# Collaudo campagna: centrali a due depositi

Riferimento funzionale: Fulmine (Voltèra), con la prova Luce già impostata su due depositi. I depositi usano i crediti e l'energia dell'elemento della singola centrale e non modificano le esclusive ricompense Luce. La produzione crediti impiega 96 ore per riempire da zero il deposito del livello corrente.

## Ingresso e comportamento

- Selezionare la Centrale sulla mappa della città; prima ricostruirla. Dopo la ricostruzione il miglioramento si trova solo dentro.
- Scorrere tra Crediti ed Energia; con tastiera, freccia sinistra/destra. L'uscita resta subito sotto la barra originale del giocatore.
- Entrambe le stanze hanno livelli indipendenti 1–4, costi e durata successivi, contatore reale, livello massimo e indicazione visuale dei moduli installati.
- Previsione della capienza e della produzione prima dell'acquisto. Le tre durate e i costi per deposito seguono quelli di Fulmine già codificati. Pagamento della parte mancante con conferma esplicita, senza spesa se annullato.
- I depositi preesistenti conservano importi, sblocchi e acquisti. L'eventuale eccedenza sopra la nuova capienza non va persa e sospende l'accredito fino alla prima spesa.
- Effetti e audio durante la produzione e i lavori, con rispetto della riduzione movimento, della visibilità, e degli effetti sonori disattivati nelle impostazioni. Non tocca le due stanze speciali dei territori.

## Installazione e test

Solo sul pacchetto di collaudo: `node install.mjs dist-staging` dopo gli installer già previsti delle centrali e degli HUD e prima del manifesto remoto. Elementi coperti: Acqua, Fuoco, Ombra, Metallo, Ghiaccio, Vento, Terra, Gravità. Non sostituisce le scene di Fulmine e Luce. L'arte locale di partenza è già presente nel collaudo.
