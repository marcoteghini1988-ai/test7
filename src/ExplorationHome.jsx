import {approvedCryptView} from './overhaul/cryptProgression.js';
import {readFleetInventory} from './fleetNext/collection.js';
import {readShipCollection} from './shipCollection.js';
import {ApprovedArenaPanel,ApprovedShopVillagePanel,ApprovedHangarPanel,useApprovedVillageInventory} from './overhaul/VillagePanels.jsx';
import CryptExterior from "./overhaul/CryptExterior.jsx";
import HeliosCampaignMap from './overhaul/HeliosCampaignMap.jsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { playSound } from './audio';
import { SUIT_SIGNS } from './fleetNext/shipCore.js';
import { officialNumericDeckBackPath, officialNumericDeckBackName } from './officialDeckBackArt.js';
import { MAP_WIDTH, MAP_HEIGHT, START } from './explorationPaths.js';
import './ExplorationHome.css';

// StackBlitz streams public artwork from the same GitHub commit as its code.
const EXPLORATION_ART_ROOT = import.meta.env.BASE_URL.replace(/\/?$/, '/')+'exploration';
const DECK_ASSET_ROOT = (import.meta.env.VITE_ASSET_ROOT || '/assets').replace(/\/+$/, '');
const MAP_IMAGE = `${EXPLORATION_ART_ROOT}/valley-map-hd.webp`;

const PLACES = [
  { id: 'workshop', x: 295, y: 650, labelX: 260, labelY: 540, icon: '⚙', color: '#ffd77d', it: 'Officina', en: 'Workshop', action: 'onOpenLoadout' },
  { id: 'market', x: 770, y: 705, labelX: 820, labelY: 515, icon: '✧', color: '#7ce9ff', it: 'Mercato', en: 'Market', action: 'onOpenShop' },
  { id: 'arena', x: 690, y: 225, labelX: 820, labelY: 230, icon: '◈', color: '#ef9aff', it: 'Arena', en: 'Arena', action: 'onOpenAdventure' },
  { id: 'garden', x: 490, y: 1000, labelX: 815, labelY: 920, icon: '✦', color: '#b3f3a2', it: 'Contratti', en: 'Contracts', action: 'onOpenBounties' },
];

const COPY = {
  it: {
    area: 'IL SENTIERO', subtitle: 'Valle delle officine', guide: 'Tocca il sentiero per camminare', blocked: 'Cammina solo sulla strada lastricata',
    goal: 'Raggiungi i luoghi della valle', map: 'Mappa', close: 'Chiudi', enter: 'Entra',
    nearby: 'Hai raggiunto', menu: 'Tutte le modalità', walk: 'Cammina',
    workshop: 'Prepara il tuo assetto e il mazzo.', market: 'Apri lo shop e scopri le carte.',
    arena: 'Scegli un settore e affronta i boss.', garden: 'Consulta le missioni e riscuoti i premi.',
    campaign: 'Campagna', resume: 'Riprendi il settore', pvp: 'Duello 1v1', betting: 'Scommesse',
    daily: 'Sfida del giorno', leaderboard: 'Classifica', rules: 'Regole', settings: 'Impostazioni',
    sector: 'Settore', locked: 'Si sblocca al settore 61', deck: 'Mazzo equipaggiato', aces: 'Assi e sinergie', today: 'Oggi',
  },
  en: {
    area: 'THE PATH', subtitle: 'Workshop Valley', guide: 'Tap the path to walk', blocked: 'Walk on the stone path',
    goal: 'Explore the valley landmarks', map: 'Map', close: 'Close', enter: 'Enter',
    nearby: 'You reached', menu: 'All game modes', walk: 'Walk',
    workshop: 'Prepare your loadout and deck.', market: 'Open the shop and explore the cards.',
    arena: 'Choose a sector and face the bosses.', garden: 'Review contracts and collect rewards.',
    campaign: 'Campaign', resume: 'Resume sector', pvp: '1v1 Duel', betting: 'Wagers',
    daily: 'Daily challenge', leaderboard: 'Leaderboard', rules: 'Rules', settings: 'Settings',
    sector: 'Sector', locked: 'Unlocks at sector 61', deck: 'Equipped deck', aces: 'Aces and synergies', today: 'Today',
  },
};

const FIREFLIES = Array.from({ length: 18 }, (_, index) => ({
  x: (index * 197 + 73) % MAP_WIDTH,
  y: (index * 311 + 111) % MAP_HEIGHT,
  delay: `${-(index * 0.79).toFixed(2)}s`,
}));

const SUITS = [
  { symbol: SUIT_SIGNS.H, it: 'Cuori', en: 'Hearts', effect: '+8% HP Max Cura (+12% Toro)', sound: 'biotherapy' },
  { symbol: SUIT_SIGNS.D, it: 'Quadri', en: 'Diamonds', effect: '+2 Polvere', sound: 'dust_extract' },
  { symbol: SUIT_SIGNS.S, it: 'Picche', en: 'Spades', effect: '+3 HP Danno Diretto', sound: 'suit_spades' },
  { symbol: SUIT_SIGNS.C, it: 'Fiori', en: 'Clubs', effect: '+5s Serbatoio Tempo', sound: 'suit_clubs' },
];

export default function ExplorationHome({
  playerLevel=1, locale = 'it', nickname = 'Pilota', hasCompletedSector1 = false,
  selectedDeck = 'neutral_starter', triggerPopup = null, dailyData = null,
  currentPlanetLevel = 1, currentPlanetName = 'Terra',
  currentGlobalAdventureSector = 1, dailyBountiesState,
  handleQuickResumeRadar = () => {}, onOpenDailyModal = () => {},
  onOpenLoadout = () => {}, onOpenShop = () => {}, onOpenLeaderboard = () => {},
  onOpenCrypt, onOpenBounties = () => {}, onOpenRules = () => {}, onOpenSettings = () => {},
  onOpenAdventure = () => {}, onOpenBetting = () => {}, onOpenPvP = () => {},
}) {
  const t = COPY[locale] || COPY.en;
  const stageRef = useRef(null);
  const drag = useRef(null);
  const [position,setPosition] = useState(START);
  const [stage, setStage] = useState({ width: 390, height: 750 });
  const [activePlace, setActivePlace] = useState(null);
  const [building,setBuilding]=useState(null);
  const {view:villageView}=useApprovedVillageInventory();
  const [menuOpen, setMenuOpen] = useState(false);
  const callbacks = useMemo(() => ({
    onOpenLoadout, onOpenShop, onOpenLeaderboard, onOpenBounties,
    onOpenRules, onOpenSettings, onOpenAdventure, onOpenBetting, onOpenPvP,
    onOpenDailyModal, handleQuickResumeRadar,
  }), [onOpenLoadout, onOpenShop, onOpenLeaderboard, onOpenBounties, onOpenRules,
    onOpenSettings, onOpenAdventure, onOpenBetting, onOpenPvP, onOpenDailyModal,
    handleQuickResumeRadar]);

  const openAction = (key) => {
    setActivePlace(null);
    setMenuOpen(false);
    try { playSound('click'); } catch (_) { /* Audio is optional. */ }
    callbacks[key]?.();
  };

  const showSuit = (suit) => {
    try { playSound(suit.sound); } catch (_) {}
    const message = `${suit.symbol} ${suit[locale] || suit.en}: ${suit.effect}`;
    if (typeof triggerPopup === 'function') triggerPopup(message);
  };

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      setStage({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const scale = Math.max(stage.width * 2.02 / MAP_WIDTH, stage.height * 1.22 / MAP_HEIGHT);
  const worldWidth = MAP_WIDTH * scale;
  const worldHeight = MAP_HEIGHT * scale;
  const cameraX = Math.min(0, Math.max(stage.width - worldWidth, stage.width * 0.5 - position.x * scale));
  const cameraY = Math.min(0, Math.max(stage.height - worldHeight, stage.height * 0.62 - position.y * scale));
  const panStart = event => {
    if (event.target.closest('button, header, aside, [role="dialog"], .exploration-place-panel, .exploration-menu-scrim')) return;
    drag.current={x:event.clientX,y:event.clientY,origin:position};
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const panMove = event => {
    if (!drag.current) return;
    const {x,y,origin}=drag.current;
    setPosition({
      x:Math.max(stage.width*.5/scale, Math.min(MAP_WIDTH-stage.width*.5/scale,origin.x+(x-event.clientX)/scale)),
      y:Math.max(stage.height*.62/scale, Math.min(MAP_HEIGHT-stage.height*.38/scale,origin.y+(y-event.clientY)/scale))
    });
  };
  const menuItems = [
    [t.campaign, '◈', 'onOpenAdventure'],
    [locale === 'it' ? 'Assetto' : 'Loadout', '⚙', 'onOpenLoadout'],
    ['Shop', '✧', 'onOpenShop'],
    [locale === 'it' ? 'Missioni' : 'Missions', '✦', 'onOpenBounties'],
    [t.pvp, '⚔', 'onOpenPvP'],
    [t.betting, '◇', 'onOpenBetting'],
    [t.leaderboard, '♜', 'onOpenLeaderboard'],
    [t.rules, '☷', 'onOpenRules'],
    [t.settings, '⚙', 'onOpenSettings'],
  ];
  if (currentGlobalAdventureSector >= 61) menuItems.splice(6, 0, [t.daily, '✺', 'onOpenDailyModal']);
  const claimable = (dailyBountiesState?.bounties || []).filter((bounty) => bounty?.completed && !bounty?.claimed).length;

  return (
    <section className="exploration-home" aria-label={t.area}>
      <div className="exploration-stage" ref={stageRef} style={{touchAction:"none"}} onPointerDown={panStart} onPointerMove={panMove} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
        <div className="exploration-world" style={{ transform: `translate3d(${cameraX}px, ${cameraY}px, 0) scale(${scale})` }}>
          <img className="exploration-map-art" src={MAP_IMAGE} width={MAP_WIDTH} height={MAP_HEIGHT} alt="" draggable="false" />
          <div className="exploration-portal-glow" aria-hidden="true" />
          <div className="exploration-water-glow" aria-hidden="true" />
          {FIREFLIES.map((fly, index) => (
            <i key={index} className="exploration-firefly" style={{ left: fly.x, top: fly.y, animationDelay: fly.delay }} aria-hidden="true" />
          ))}
          {['hangar','shop','arena'].map(id=>{
           const name={hangar:'Hangar',shop:'Shop',arena:'Arena'}[id];
           return <button key={id} className={'crypt-exterior-building '+id+'-building'} aria-label={name} onClick={()=>setBuilding(id)}><CryptExterior building={id} track={villageView.village.tracks[id]}/><span>{name}</span></button>;
          })}
          {onOpenCrypt&&<CryptDoor onOpen={onOpenCrypt}/>}
          {PLACES.map((place) => (
            <button key={place.id} type="button"
              className={`exploration-place exploration-place-${place.id}`}
              style={{
                left: place.labelX, top: place.labelY, '--place-color': place.color,
                visibility: place.labelX * scale + cameraX > 76
                  && place.labelX * scale + cameraX < stage.width - 76
                  && place.labelY * scale + cameraY > 92
                  && place.labelY * scale + cameraY < stage.height - 42 ? 'visible' : 'hidden',
              }}
              onClick={(event) => { event.stopPropagation(); setActivePlace(place); }}
              aria-label={`${place[locale] || place.en}`}>
              <span className="exploration-place-icon" aria-hidden="true">{place.icon}</span>
              <span className="exploration-place-title">{place[locale] || place.en}</span>
            </button>
          ))}
        </div>
        <div className="exploration-vignette" aria-hidden="true" />

        {building&&<div className="hangar-home-panel" role="dialog" aria-label={building}><button onClick={()=>setBuilding(null)}>Torna alla Home</button> {building==='hangar'?<ApprovedHangarPanel playerLevel={playerLevel}/>:building==='shop'?<ApprovedShopVillagePanel playerLevel={playerLevel}/>:<ApprovedArenaPanel playerLevel={playerLevel} modeActions={{normal:onOpenPvP,wagers:onOpenBetting}}/>}</div>}
        <header className="exploration-hud">
          <div className="exploration-hud-copy">
            <span className="exploration-eyebrow">✦ {t.area} ✦</span>
            <h1>{t.subtitle}</h1>
            <span className="exploration-goal">{t.goal}</span>
          </div>
          <div style={{display:'flex',gap:5,pointerEvents:'auto'}}>

            <HeliosCampaignMap locale={locale} onCampaign={()=>openAction('onOpenAdventure')}/>
            <button type="button" className="exploration-menu-button" onClick={() => setMenuOpen(true)} aria-label={t.menu}><span aria-hidden="true">☷</span></button>
          </div>
        </header>

        <div className="exploration-bottom-bar">
          <div className="exploration-guide"><span className="exploration-guide-pulse" />{locale==='it'?'Tocca un luogo':'Tap a location'}</div>
          <button className="exploration-sector" type="button" onClick={() => setActivePlace(PLACES[2])}>
            ◈ {t.sector} {hasCompletedSector1 ? `${currentPlanetName} ${currentPlanetLevel}` : '1'}
          </button>
        </div>

        {activePlace && (
          <div className="exploration-place-panel" role="dialog" aria-label={activePlace[locale] || activePlace.en}>
            <button className="exploration-panel-close" type="button" onClick={() => setActivePlace(null)} aria-label={t.close}>×</button>
            <span className="exploration-panel-kicker">{t.nearby}</span>
            <h2><span style={{ color: activePlace.color }}>{activePlace.icon}</span> {activePlace[locale] || activePlace.en}</h2>
            <p>{t[activePlace.id]}</p>
            <div className="exploration-panel-actions">
              <button type="button" className="exploration-primary-action" onClick={() => openAction(activePlace.action)}>{t.enter}</button>
              {activePlace.id === 'arena' && hasCompletedSector1 && (
                <button type="button" onClick={() => openAction('handleQuickResumeRadar')}>{t.resume}</button>
              )}
              {activePlace.id === 'arena' && <button type="button" onClick={() => openAction('onOpenPvP')}>{t.pvp}</button>}
            </div>
          </div>
        )}

        {menuOpen && (
          <div className="exploration-menu-scrim" onClick={() => setMenuOpen(false)}>
            <div className="exploration-menu" role="dialog" aria-label={t.menu} onClick={(event) => event.stopPropagation()}>
              <div className="exploration-menu-head"><h2>{t.menu}</h2><button type="button" onClick={() => setMenuOpen(false)} aria-label={t.close}>×</button></div>
              <div className="exploration-menu-grid">
                <button type="button" onClick={() => {
                  const route = import.meta.env.MODE === 'release'
                    ? `/world2475/scripts/overhaul/helios-home.html?lang=${locale}`
                    : `/world2475/scripts/overhaul/region2475-assembly-preview.html?regionalArt=4&regionalInterior=1&museum=1&campaign=1&finalValley=1&lang=${locale}`;
                  window.location.assign(route);
                }}>
                  <span aria-hidden="true">◈</span><span>{import.meta.env.MODE === 'release'
                    ? (locale === 'it' ? 'Cittadella' : 'Citadel')
                    : (locale === 'it' ? 'Mondo 2475 · visita completa' : 'World 2475 · full exploration')}</span>
                </button>
                {menuItems.map(([label, icon, action]) => (
                  <button type="button" key={action} onClick={() => openAction(action)}>
                    <span aria-hidden="true">{icon}</span><span>{label}</span>
                    {action === 'onOpenBounties' && claimable > 0 && <strong>{claimable}</strong>}
                  </button>
                ))}
              </div>
              <div className="exploration-deck-row">
                <button type="button" onClick={() => openAction('onOpenLoadout')} aria-label={t.deck}>
                  <span className="exploration-deck-art" aria-hidden="true">
                    <img src={officialNumericDeckBackPath(selectedDeck).replace(/^\/assets/, DECK_ASSET_ROOT)}
                      alt="" width="42" height="62" onError={(event) => { event.currentTarget.hidden = true; }} />
                  </span>
                  <span><small>{t.deck}</small><strong>{selectedDeck === 'neutral_starter' && locale === 'en'
                    ? 'Neutral deck' : officialNumericDeckBackName(selectedDeck)}</strong></span>
                </button>
              </div>
              <div className="exploration-aces">
                <span>{t.aces}</span>
                <div>{SUITS.map((suit) => (
                  <button type="button" key={suit.en} title={`${suit[locale] || suit.en}: ${suit.effect}`}
                    onClick={() => showSuit(suit)} aria-label={`${suit[locale] || suit.en}: ${suit.effect}`}>
                    {suit.symbol}
                  </button>
                ))}</div>
              </div>
              {currentGlobalAdventureSector >= 61 && dailyData && (
                <p className="exploration-lock-note">✺ {t.today}: {dailyData.hasAttemptedToday ? (dailyData.todayResult?.victory ? '✓' : '—') : '●'}</p>
              )}
              {currentGlobalAdventureSector < 61 && <p className="exploration-lock-note">✺ {t.daily}: {t.locked}</p>}
              <small>{nickname} · {t.guide}</small>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function CryptDoor({onOpen}){
 const read=()=>approvedCryptView(readFleetInventory(),readShipCollection());
 const [view,setView]=useState(read);
 useEffect(()=>{
  const refresh=()=>setView(read());
  const remaining=view.stations.filter(s=>s.job).map(s=>s.remainingMs);
  const timer=remaining.length?setTimeout(refresh,Math.min(...remaining)+50):null;
  window.addEventListener('storage',refresh);window.addEventListener('eclissi-shop-changed',refresh);
  return()=>{clearTimeout(timer);window.removeEventListener('storage',refresh);window.removeEventListener('eclissi-shop-changed',refresh);};
 },[view]);
 const lit=view.secretTerritoryUnlocked&&!view.portalRevealed;
 return <button className={'crypt-exterior-building'+(lit?' crypt-sky-light':'')} aria-label={lit?'Segui il fascio della Cripta':'Cripta'} onClick={onOpen}><CryptExterior restored={view.stations.map(s=>s.restored)}/><span>Cripta</span></button>;
}
