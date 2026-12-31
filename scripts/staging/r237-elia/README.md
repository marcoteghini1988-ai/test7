# R237 — Elia Ferran, prova originale del tecnico

Prova limitata alla prima stanza della Centrale di Fulmine. Modello anatomico, abiti, materiali, scheletro e animazioni sono stati costruiti a partire da una scena Blender vuota e da un concept originale. Non sono stati riutilizzati personaggio, rig o animazioni di Mira. Il motore Three.js riproduce cinque clip (Idle, Walk, Pivot, Inspect, Build); il cammino è parametrizzato sulla distanza, con contatto dei piedi e direzione coerente.

Il nuovo tecnico raggiunge il deposito attivo, interagisce con esso, esce e compare sul pianerottolo superiore dietro la ringhiera, quindi torna al piano basso. Il comportamento non cambia il sistema economico né i personaggi delle altre stanze. Il modulo contiene anche la clip di lavoro relativa al deposito in costruzione.

Controllo browser: ingresso reale dalla mappa nelle simulazioni di viewport Android 393×852 e Fold 720×920; osservate le fasi di cammino, rotazione, riposo, ispezione e passaggio superiore, senza errori JavaScript. Nel test Fold a tempo controllato è stato osservato anche il ritorno al deposito. Il test non certifica prestazioni su un dispositivo fisico né rappresenta approvazione artistica. Da collaudare manualmente prima di estendere il metodo.

La scena e gli asset di prova si trovano sul ramo collaudo-gioco-assets, in dist-stage/fulmine/residenti/arte/cf236/. Il materiale della recente correzione Arena Luce è mantenuto.
