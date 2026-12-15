# Città Fulmine · sei edifici
Nuovo collaudo autonomo nello stile della Home. Non unire il ramo a main. Non modifica gioco, Home, Biblioteca, assets ufficiali o salvataggi.
 
## Avvio
`npm run dev` avvia il server statico senza dipendenze; `npm test` controlla le regole del collaudo. Il contenuto usa l’intero viewport. Il bottone ⛶ attiva anche la modalità schermo intero del browser quando supportata; non è necessario per usare la prova. Toccare la parte opaca di una struttura: risalta soltanto quel ritaglio, mentre le azioni vengono mostrate sul fondo dello schermo.
 
## I sei edifici
1. Torre d’osservazione. Visitabile anche prima di restaurarla in questa prova. Il panorama in quota guarda oltre Fulmine, verso la Biblioteca ufficiale di Helios; il binocolo ingrandisce quella stessa veduta.
2. Hangar/officina per le macchine compatibili di elemento Fuoco. Ruolo e valuta visualizzati; miglioramenti reali e catalogo non collegati.
3. Shop con le voci pacchetti Fuoco e miglioramenti carte Fuoco. Proprietà, prezzi e vendite reali non collegati.
4. Edificio delle serrature. Tre chiavi di prova aprono tre botole distinte. Provenienza delle chiavi e ricompense non sono fissate.
5. Arena di Voltillery e Soreno Nerqavol; accessibile dopo nove vittorie distinte simulate anche prima del suo restauro.
6. Edificio da recuperare. Si può visitare nello stato restaurato; il contenuto è ancora da definire.
 
Tutti partono in rovina e possono essere restaurati una sola volta, dopo la sconfitta simulata del boss. Per poter verificare i sei restauri, la prova assegna 300 crediti Fulmine alla vittoria simulata e ne richiede 50 per edificio. Sono numeri di collaudo, non prezzi o premi decisi per il gioco. Non è coinvolto alcun denaro. I salvataggi ufficiali non sono letti né modificati.
 
## Arte e verifica
Il fondale Fulmine è indipendente dai sei edifici: viali in basalto, terrazze, condotti in rame e danni locali nella stessa scena. Ogni edificio ha una coppia di file `-rovina` e `-ok` ancorata allo stesso lotto. La vista della torre ha il proprio panorama e usa la Biblioteca di Helios dal repo, non un ritaglio della scena frontale. I personaggi vengono dai modelli canonici usati nel collaudo precedente. Il puzzle è un prototipo funzionale, non un interno definitivo.
 
[Registro di riferimento](https://github.com/marcoteghini1988-ai/test7/blob/main/docs/REGISTRO_PASSAGGI_CAMPAGNA_2040.md), precisato dalle decisioni di Marco del 15 dicembre 2026: sei edifici, base Fulmine, vista Biblioteca, valuta Fulmine, contenuti Fuoco indicati per hangar e shop.
