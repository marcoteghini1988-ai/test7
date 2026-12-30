# R199 — Primo custode della Torre, prova 2,5D da Mixamo

Stage esatto: `61d22b2b602dddf4744ed0b14679b3a00141c66a`, derivato da R198 `adfd46d717f68c7e1cf8c0f590b1a8d94daa462b`.

Il guardiano del piano terra (stessa identità, abito e libro originali) presidia davanti alla base della scala alla coordinata della lastra 69,5% / 85%, poi lascia libero il passaggio, conservando il comportamento e l'animazione di lettura approvati. Conservati gli altri tre personaggi e le ricompense; il duello resta una simulazione locale di collaudo espressamente scelta dall'utente.

Metodo: Adobe Mixamo, clip *Unarmed Turn Left 90*, *Start Walking*, *Stop Walking*, scaricate come FBX senza skin alla frequenza di 30 fps da un account autorizzato; importate in Blender 4.3.2. Le pose proiettate sono state usate come riferimento per 31 cels originali illustrati, rigide a corpo intero, con due cels originali di apertura libro. La curva di spostamento è ricavata dalla partenza e dall'arresto della cattura (0,857 m, giunzione source frame 37/25), adattata alla lastra della Torre. La grafica resta 2,5D, non un modello 3D in esecuzione. Nessuna risorsa FBX originale viene pubblicata o redistribuita. Riferimento condizioni d'uso Adobe: https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html.

Atlas 6×6, 33 cels effettivi, 384×480 per cel, frequenza di riproduzione 18 fps. Niente deformazioni o spostamenti separati degli arti. È una prova mirata del primo guardiano, non approvazione degli altri movimenti da parte del giocatore.

QA nativa Android 393×852 e Fold 720×920: [2/2 verifiche](https://github.com/marcoteghini1988-ai/test7/actions/runs/52698372233). Prima della vittoria resta il blocco scala; dopo la vittoria simulata il custode si sposta, si vede la lettura, la scala è utilizzabile; premi, altri custodi, salvataggi e panorama in vetta sono invariati. Entrambe le dimensioni sono emulate. Verifica visiva delle catture dei tre stati e dei cels effettivi.
