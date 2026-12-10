import HeliosCampaignMap from './overhaul/HeliosCampaignMap.jsx';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playSound } from './audio';
import { SUIT_SIGNS } from './fleetNext/shipCore.js';
import { officialNumericDeckBackPath, officialNumericDeckBackName } from './officialDeckBackArt.js';
import { MAP_WIDTH, MAP_HEIGHT, START, WALK_SPEED, WALK_FRAME_DISTANCE, ROAD_GRAPH,
  nearestRoadNode, roadRoute, restorePathPosition, isWalkable } from './explorationPaths.js';
import './ExplorationHome.css';

// StackBlitz streams public artwork from the same GitHub commit as its code.
const EXPLORATION_ART_ROOT = import.meta.env.VITE_ASSET_ROOT
  ? `${import.meta.env.VITE_ASSET_ROOT.replace(/\/+$/, '').replace(/\/assets$/, '')}/exploration`
  : '/exploration';
const DECK_ASSET_ROOT = (import.meta.env.VITE_ASSET_ROOT || '/assets').replace(/\/+$/, '');
const MAP_IMAGE = `${EXPLORATION_ART_ROOT}/valley-map-hd.webp`;
const EXPLORER_WALK_SHEET = `${EXPLORATION_ART_ROOT}/explorer-walk-4dir.webp`;
const WALK_FRAME_POSITIONS = ['0%', '33.3333%', '66.6667%', '100%'];
const WALK_DIRECTION_ROWS = { up: '0%', down: '33.3333%', left: '66.6667%', right: '100%' };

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

function loadPosition() {
  try {
    const saved = JSON.parse(sessionStorage.getItem('eclissi_explorer_position') || 'null');
    return restorePathPosition(saved);
  } catch (_) { /* Session storage may be unavailable. */ }
  return START;
}

export default function ExplorationHome({
  locale = 'it', nickname = 'Pilota', hasCompletedSector1 = false,
  selectedDeck = 'neutral_starter', triggerPopup = null, dailyData = null,
  currentPlanetLevel = 1, currentPlanetName = 'Terra',
  currentGlobalAdventureSector = 1, dailyBountiesState,
  handleQuickResumeRadar = () => {}, onOpenDailyModal = () => {},
  onOpenLoadout = () => {}, onOpenShop = () => {}, onOpenLeaderboard = () => {},
  onOpenBounties = () => {}, onOpenRules = () => {}, onOpenSettings = () => {},
  onOpenAdventure = () => {}, onOpenBetting = () => {}, onOpenPvP = () => {},
}) {
  const t = COPY[locale] || COPY.en;
  const stageRef = useRef(null);
  const positionRef = useRef(loadPosition());
  const routeRef = useRef([]);
  const arrivalRef = useRef(null);
  const strideRef = useRef(0);
  const [position, setPosition] = useState(positionRef.current);
  const [stage, setStage] = useState({ width: 390, height: 750 });
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState('up');
  const [walkFrame, setWalkFrame] = useState(1);
  const [activePlace, setActivePlace] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tapMarker, setTapMarker] = useState(null);
  const [blockedTap, setBlockedTap] = useState(false);
  const blockedTapTimer = useRef(null);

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

  useEffect(() => () => window.clearTimeout(blockedTapTimer.current), []);

  useEffect(() => {
    let frame;
    let lastTime = 0;
    const animate = (time) => {
      const delta = Math.min((time - (lastTime || time)) / 1000, 0.05);
      lastTime = time;
      const waypoint = routeRef.current[0];
      if (waypoint) {
        const current = positionRef.current;
        const dx = waypoint.x - current.x;
        const dy = waypoint.y - current.y;
        const distance = Math.hypot(dx, dy);
        const distanceThisFrame = WALK_SPEED * delta;
        if (distance > 1) {
          setFacing(Math.abs(dx) > Math.abs(dy) * 0.95
            ? (dx < 0 ? 'left' : 'right')
            : (dy < 0 ? 'up' : 'down'));
        }
        const travelled = Math.min(distance, distanceThisFrame);
        strideRef.current += travelled;
        setWalkFrame(Math.floor(strideRef.current / WALK_FRAME_DISTANCE) % 4);
        if (distance <= distanceThisFrame + 1) {
          positionRef.current = waypoint;
          routeRef.current.shift();
        } else {
          positionRef.current = {
            x: current.x + (dx / distance) * distanceThisFrame,
            y: current.y + (dy / distance) * distanceThisFrame,
          };
        }
        setPosition(positionRef.current);
        if (routeRef.current.length === 0) {
          setWalking(false);
          setWalkFrame(1);
          setTapMarker(null);
          try { sessionStorage.setItem('eclissi_explorer_position', JSON.stringify(positionRef.current)); } catch (_) {}
          if (arrivalRef.current) {
            setActivePlace(arrivalRef.current);
            arrivalRef.current = null;
            try { playSound('click'); } catch (_) {}
          }
        }
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  const travelTo = useCallback((target, place = null) => {
    const path = roadRoute(positionRef.current, target);
    routeRef.current = path.filter((node, index) => index > 0
      || Math.hypot(node.x - positionRef.current.x, node.y - positionRef.current.y) > 2);
    arrivalRef.current = place;
    strideRef.current = 0;
    setWalkFrame(routeRef.current.length > 0 ? 0 : 1);
    setActivePlace(null);
    setMenuOpen(false);
    setBlockedTap(false);
    setWalking(routeRef.current.length > 0);
    setTapMarker(routeRef.current.length > 0 ? path.at(-1) : null);
    if (routeRef.current.length === 0 && place) setActivePlace(place);
  }, []);

  const scale = Math.max(stage.width * 2.02 / MAP_WIDTH, stage.height * 1.22 / MAP_HEIGHT);
  const worldWidth = MAP_WIDTH * scale;
  const worldHeight = MAP_HEIGHT * scale;
  const cameraX = Math.min(0, Math.max(stage.width - worldWidth, stage.width * 0.5 - position.x * scale));
  const cameraY = Math.min(0, Math.max(stage.height - worldHeight, stage.height * 0.62 - position.y * scale));
  const avatarHeight = 83 + (position.y / MAP_HEIGHT) * 33;

  const onMapPointerUp = (event) => {
    if (event.target.closest('button, .exploration-place-panel, .exploration-menu-scrim, .exploration-hud, .exploration-bottom-bar')) return;
    const bounds = stageRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const target = {
      x: Math.max(0, Math.min(MAP_WIDTH, (event.clientX - bounds.left - cameraX) / scale)),
      y: Math.max(0, Math.min(MAP_HEIGHT, (event.clientY - bounds.top - cameraY) / scale)),
    };
    if (!isWalkable(target)) {
      setBlockedTap(true);
      window.clearTimeout(blockedTapTimer.current);
      blockedTapTimer.current = window.setTimeout(() => setBlockedTap(false), 1700);
      return;
    }
    travelTo(target);
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || menuOpen || activePlace || document.querySelector('.helios-campaign-map[open]')) return;
      const direction = {
        ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
        ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
      }[event.code];
      if (!direction) return;
      event.preventDefault();
      const nearby = ROAD_GRAPH.edges[nearestRoadNode(positionRef.current)]
        .map(({ node }) => ROAD_GRAPH.nodes[node])
        .filter((node) => (node.x - positionRef.current.x) * direction[0]
          + (node.y - positionRef.current.y) * direction[1] > 5)
        .sort((a, b) => ((b.x - positionRef.current.x) * direction[0]
          + (b.y - positionRef.current.y) * direction[1])
          - ((a.x - positionRef.current.x) * direction[0]
          + (a.y - positionRef.current.y) * direction[1]));
      if (nearby[0]) travelTo(nearby[0]);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePlace, menuOpen, travelTo]);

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
      <div className="exploration-stage" ref={stageRef} onPointerUp={onMapPointerUp}>
        <div className="exploration-world" style={{ transform: `translate3d(${cameraX}px, ${cameraY}px, 0) scale(${scale})` }}>
          <img className="exploration-map-art" src={MAP_IMAGE} width={MAP_WIDTH} height={MAP_HEIGHT} alt="" draggable="false" />
          <div className="exploration-portal-glow" aria-hidden="true" />
          <div className="exploration-water-glow" aria-hidden="true" />
          {FIREFLIES.map((fly, index) => (
            <i key={index} className="exploration-firefly" style={{ left: fly.x, top: fly.y, animationDelay: fly.delay }} aria-hidden="true" />
          ))}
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
              onClick={(event) => { event.stopPropagation(); travelTo(place, place); }}
              aria-label={`${t.walk}: ${place[locale] || place.en}`}>
              <span className="exploration-place-icon" aria-hidden="true">{place.icon}</span>
              <span className="exploration-place-title">{place[locale] || place.en}</span>
            </button>
          ))}
          {tapMarker && <div className="exploration-tap-marker" style={{ left: tapMarker.x, top: tapMarker.y }} aria-hidden="true" />}
          <div className={`exploration-avatar ${walking ? 'is-walking' : ''} face-${facing}`}
            style={{
              left: position.x, top: position.y, '--avatar-height': `${avatarHeight}px`,
              '--walk-col': WALK_FRAME_POSITIONS[walkFrame], '--walk-row': WALK_DIRECTION_ROWS[facing],
            }}
            data-world-x={Math.round(position.x)} data-world-y={Math.round(position.y)}
            data-facing={facing} data-walk-frame={walkFrame} aria-hidden="true">
            <div className="exploration-avatar-shadow" />
            <div className="exploration-avatar-sprite" style={{ backgroundImage: `url(${EXPLORER_WALK_SHEET})` }} />
          </div>
        </div>
        <div className="exploration-vignette" aria-hidden="true" />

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
          <div className="exploration-guide"><span className="exploration-guide-pulse" />{blockedTap ? t.blocked : t.guide}</div>
          <button className="exploration-sector" type="button" onClick={() => travelTo(PLACES[2], PLACES[2])}>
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
