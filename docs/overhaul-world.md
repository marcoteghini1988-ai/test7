# Villaggio, regioni, ambienti boss — integrazione e collaudo

## Componenti

`src/overhaul/Village3D.jsx`:

```jsx
<Village3D avatar={avatar} onAvatarChange={setAvatar}
  nickname={nickname} maxUnlockedPlanet={maxUnlockedPlanet}
  xp={persistentCampaignXP} portalRequirements={REGION_XP_REQUIREMENTS}
  onNavigate={buildingId => /* arena, shop, hangar, challenges */}
  onEnterRegion={historicalPlanetId => /* open region */} />
```

Avatar: `male` o `female`, identica funzionalità e nessun vantaggio di gioco.
La scelta può essere controllata dal salvataggio esistente. I portali mantengono
gli ID storici 1,2,3,6,7,8,9,11,14,17,19,20; richiedono contemporaneamente la
progressione ufficiale e, se fornite, le soglie XP. Nessun XP viene assegnato o
modificato dal renderer. Usare la quantità cumulativa corretta, non il residuo
della barra XP del livello pilota.

`src/overhaul/Region3D.jsx`:

```jsx
<Region3D planetId={historicalPlanetId} avatar={avatar}
  unlockedLevel={officialUnlockedLocalSector} stars={campaignStarsMap}
  isChestClaimed={s => progression.claimed.includes(
    'chest:'+s.planetId+':'+s.sectorLevel)}
  onBattle={s => launchExistingBattle(s.planetId,s.sectorLevel,s.globalSector)}
  onOpenChest={s => claimRewardThroughProgressionReducer(s)}
  onBack={returnToVillage} />
```

Gli incontri non sono inventati: per ogni regione ci sono i nove settori
ordinari e il boss ufficiale (10°), 120 globali in totale. Il parametro
`globalSector` è l'ordine canonico 1–120, non un prodotto dell'ID storico.
I guardiani presenti sono segnalatori 3D dell'incontro, non risolvono una
battaglia alternativa. Le scene non modificano il motore o le ricompense.
I forzieri sono soltanto ai settori 3,6,9 e richiedono completamento;
il controller verifica l'idempotenza, assegna le ricompense e aggiorna
`isChestClaimed`. Nessuna carta premio segreta viene mostrata prima
dell'apertura. Fornire lo stato ufficiale di completamento e sblocco.

Navigazione: tocco sulla scena, WASD/frecce, D-pad touchscreen, mappa
panoramica e lista accessibile (cammino A* collision-aware). L'interazione
si abilita all'arrivo. I blocchi di progressione non sono mai aggirati;
in mancanza di WebGL il menu consente accesso alla destinazione legittima
senza movimento. In browser compatibili, tutto il mondo, gli edifici,
le porte, i guardiani, i forzieri e i due rig avatar sono mesh 3D originali.
Materiali/mesh vengono riutilizzati mediante instancing, renderer e risorse
sono disposti all'uscita. Gli ambienti sono interpretazioni low-poly
stilizzate, non immagini fotorealistiche.

## Ambienti boss

`createBossArenaWorld(THREE, historicalPlanetId)` da `worldBossArenas.js`
restituisce `{group, update(timeSeconds,intensity), dispose(), sky, accent,
title}`. Si tratta del mondo base PBR senza overlay Terrain o regole.
Per preservare il contesto WebGL unico del combattimento, usare
`BossArena3DBackdrop.jsx` con `{planetId, wide=true, className, style}`
come primo livello assoluto della plancia (parent con position:relative,
gli elementi battaglia sopra z-index 0). Usa i WebP originali pre-renderizzati
da quelle scene, 1400×900 wide e 840×1493 portrait; non aggiunge un altro canvas.
L'overlay Terrain resta indipendente e deve essere sopra questo sfondo.
Nessuna immagine viene sostituita a un asset ufficiale.

## QA

```bash
node --test scripts/overhaul/world-logic.test.js
node_modules/.bin/vite --host 127.0.0.1 --port 5194
CHROME_BIN=/tmp/chromium python scripts/overhaul/world-capture.py
```

Il browser headless con WebGL2 effettivo verifica le scene, cattura le
24 immagini delle arene (asset del gioco), esplora e testa le callback
di edificio, portale, battaglia e apertura del forziere. Per non rigenerare
le immagini usare `--no-assets`; per solo immagini usare `--assets-only`.
Le catture di evidenza si trovano in `scripts/overhaul/world-qa-captures`,
distinte dagli asset da conservare in `public/assets/world-overhaul`.
Il collaudo dell'integrazione finale con App e la plancia vera va eseguito
anche dopo il montaggio del controller.
