# Lince Solare C01 — seconda Macchina Madre ufficiale

Approvazione dell'autore: quattro rarità di carta e aspetto fronte/retro da
mostrare nella battaglia. Gli effetti di movimento saranno lavorati più avanti.
ID e nome di catalogo restano `C01`, «Lince Solare»; elemento Fuoco (`plasma`).
Le carte madri si equipaggiano nella collezione, non sono carte del mazzo.

## Carta

I quattro fronti senza scritte 3072×4608 si trovano in
`public/assets/mother-cards/lince-solare/{common,rare,epic,legendary}-text-base.png`.
Usano le quattro cornici originali del 24 novembre, il simbolo Macchina Madre
nello slot sinistro e Fuoco nello slot destro. Il pannello blu identifica la
categoria, mentre la finitura esterna distingue la rarità. La Leggendaria
mantiene scafo prevalentemente chiaro, con riflessi prismatici circoscritti.
L'arte di partenza dei quattro fronti è in
`asset-sources/mother-machines/lince-solare/card-art-four-rarities.png`.
`scripts/compose-lince-solare-bases.py --cards-only` ricrea le basi.

`motherMachineCards.js` sovrappone i testi EN/IT tramite
`MotherMachineCardFront.jsx`. Il nome proprio di catalogo resta «Lince Solare»
anche nella localizzazione inglese. Il Shop e l'Hangar mostrano la vera carta
e il pulsante «Ingrandisci carta». Il testo delle Energie significa due o
quattro **Carte Energia fisiche di qualsiasi elemento**.

| Rarità | HP in battaglia ufficiale | ATK | DEF | Aspetto delle armi |
| --- | ---: | ---: | ---: | --- |
| Comune | 339 | 34 | 2% | Laser rosso centrale |
| Rara | 451 | 68 | 3% | Laser centrale, dettagli in bronzo |
| Epica | 631 | 150 | 4% | Laser centrale ed emettitore termico |
| Leggendaria | 820 | 155 | 5% | Laser centrale ed emettitore solare |

La precedente anteprima raster mostrava 295 HP per la Comune; nel motore
ufficiale `STRATEGIC_NO_DRAIN_BALANCE` moltiplica gli HP Comuni per 1,15.
Il numero testuale del gioco è ora 339, senza cambiare gli HP del motore. La
stessa correzione di stampa si applica alla Comune di Voltillery. La DEF riduce
il danno che arriva agli HP della madre: 100 HP in ingresso diventano circa
95 con DEF 5% oppure 96 con DEF 4%, dopo gli eventuali limiti e altri effetti.

## Battaglia

Otto PNG RGBA 1000×1000 in
`public/assets/mother-machines/lince-solare/{rarity}-{front,rear}.png`.
Le otto immagini singole originali, con sfondo trasparente, si trovano in
`asset-sources/mother-machines/lince-solare/`. La ricetta con `--battle-only`
produce gli sprite nel viewport originale. Il giocatore vede il retro con
due grandi turbine, l'avversario il fronte con la bocca del laser; la rarità
effettivamente equipaggiata sceglie la variante. Il punto visivo di uscita W02
del nemico è allineato alla bocca del laser nel nuovo fronte.

Il Generatore del motore conserva un colpo per prenotazione: rapido con 2
Carte Energia, potente con 4. Il secondo emettitore è presente nel disegno
Epico/Leggendario, ma non infligge un secondo danno autonomo. La futura
coreografia del doppio raggio e gli effetti di movimento non sono stati
implementati in questa fase. Componenti, posizioni della plancia, supporti,
regole di danno e carte arma restano governati dal motore esistente.

## Collaudo

`node --test src/motherMachineCards.test.js src/linceSolareBattleArt.test.js
src/tacticalVisualGeometry.test.js src/fleetNext/motherBalance.test.js`
controlla PNG, valori, lingua, verso delle viste e coordinate dei colpi.
`npx tsc -b` e `npx vite build` compilano; Vite SSR verifica il markup delle
quattro rarità di carta e delle due viste in battaglia.
