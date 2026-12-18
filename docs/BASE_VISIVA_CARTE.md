# Base visiva delle quattro rarità
La base è composta dal [template SVG a livelli](./BASE_VISIVA_CARTE.svg) (650 × 975) e dal [layout usato dal gioco](../src/cardFrontLayout.js). Il [criterio di impaginazione](./CRITERIO_CARTE_A_TUTTA_IMMAGINE.md) resta valido. Questo riferimento riguarda tutte le categorie: Robot Attack, Strategia, Counter/Difesa, Macchine Madri, Supporti, Matrici e le altre.
## Tre piani, una sola scena
1. **Sfondo e atmosfera**: costruire profondità e luce a partire dal luogo, non da una tinta aggiunta sopra l’immagine.
2. **Soggetto**: stessa sagoma riconoscibile e stessa identità. Cambiano lavorazione, riflessi e dettagli, non la forma per marcare la rarità.
3. **Terreno e primo piano**: mostrare come la luce attraversa o si riflette sulla materia. Portare il trattamento fino al bordo in basso, senza oscurare il testo.
Il template è una maschera di lavoro, non un fondale da stampare. Nascondere guide, segnaposto e livelli di verifica quando si esporta. Testi e icone sono disegnati dal gioco, restano localizzabili ed ereditano gli stessi punti fissi; il colore categoria si legge dall’icona e dall’etichetta, non da un contorno colorato.
| Rarità | Trattamento di tutta la scena |
|---|---|
| Comune | Grafite e superfici opache; luce semplice, pochi piani ben leggibili. |
| Rara | Riflessi caldi localizzati e materiali più lavorati; anche il terreno e lo sfondo riprendono la luce. |
| Epica | Metalli satinati e luce più articolata, volumi nitidi, più piani visibili. Niente effetto leggendario ridotto a bagliori. |
| Leggendaria | Finizione metallizzata o iridescenza selettiva resa direttamente durante l’illustrazione: cambia il modo in cui l’intero luogo reagisce alla luce. Nessun filtro uniforme, pioggia di stelle, cornice o movimento necessario. I cristalli non bastano a definire la rarità. |
## Verifica prima di produrre altre carte
- Confrontare Epica e Leggendaria in scala mano (circa 104 px di larghezza), senza usare l’etichetta come indizio.
- Attivare `04-maschera-collaudo`. La rara finitura della Leggendaria deve leggersi ancora nell’aria, nello sfondo o sul terreno. Adattare la maschera alla sagoma effettiva. Se non passa, rifare la scena, non aggiungere gemme.
- Controllare nomi lunghi, traduzioni e altezza dei testi in mano. Tenere libere le ancore e non incorporare alcuna scritta nell’immagine.
- Riferimenti approvati: **Lanciafiamme a Ventaglio** per la gerarchia tra quattro rarità; **Cannone a Nucleo Incandescente** per la differenza Epica/Leggendaria: la caldera, le colate e i riflessi nel terreno distinguono le versioni anche lontano dal robot. Non sostituire i loro asset con l’esempio SVG.
