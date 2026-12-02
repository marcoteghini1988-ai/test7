import React, {useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import OfficialFleetBattle3D from '../../../src/OfficialFleetBattle3D.jsx';
import {triphaseProfile} from '../../../src/triphaseSpec.js';
import {setCardTextLocale} from '../../../src/cardTextLocale.js';
import {createTriphaseReview, variants, chainCards} from './battle.js';
import '../../../src/index.css';

setCardTextLocale('en');
const params = new URLSearchParams(location.search);
const combo = params.get('case') === 'combo';
const initialId = combo ? chainCards[0] : variants[Number(params.get('case') || 1) - 1] || variants[0];
const names = ['I', 'II', 'III'];
const label = id => { const p = triphaseProfile(id); return 'Trifase ' + names[p.stage - 1] + ' · ' + p.rarity; };
const captions = ['Una scintilla guida la scarica della bobina.', 'Due filamenti si avvolgono sullo stesso asse.',
  'La scarica attraversa una gabbia conduttrice.', 'Alette di plasma si aprono sul filamento centrale.',
  'La carica avanza tra due rotaie.', 'Le rotaie si incrociano e la carica si ricongiunge.',
  'Due ali laterali guidano la scarica tra le rotaie.', 'Tre lobi di plasma convergono sul bersaglio.',
  'Tre corone ruotano intorno allo stesso nucleo.'];
const links = ['La prima bobina carica lo slot.', 'Le rotaie raccolgono la carica di Trifase I.',
  'La corona concentra la carica di Trifase II.'];

function Review() {
  const battle = useMemo(() => createTriphaseReview(initialId, combo), []);
  const [id, setId] = useState(initialId), p = triphaseProfile(id), n = variants.indexOf(id);
  function cardSelected(event) {
    if (!combo) return;
    const hand = event.target.closest('[data-fleet-hand-index]');
    const path = hand?.querySelector('img')?.getAttribute('src') || '';
    const chosen = chainCards.find(card => path.endsWith('/' + card + '.webp'));
    if (chosen) setId(chosen);
  }
  return <main className="tr-review">
    {params.get('record') !== '1' && <nav><label>Prova in battaglia <select
      value={combo ? 'combo' : String(variants.indexOf(initialId) + 1)}
      onChange={event => {location.search = '?case=' + event.target.value;}}>
      {variants.map((v,i) => <option key={v} value={i+1}>{label(v)}</option>)}
      <option value="combo">Combo I → II → III</option></select></label></nav>}
    <header>
      <img src={'/assets/fleet-weapon-fronts/robot-attack/preview/' + id + '.webp'} alt=""/>
      <div><small>{combo ? 'FULMINE  /  COMBO  ·  TURNO PROPRIO ' + p.stage + ' DI 3' :
        'FULMINE  /  ATTIVAZIONE SINGOLA  ·  ' + (n+1) + ' DI 9'}</small>
        <h1>{label(id)}</h1><p>{combo ? links[p.stage-1] : captions[n]}</p></div>
    </header>
    <div className="tr-host" onClickCapture={cardSelected}><OfficialFleetBattle3D initialBattle={battle}
      nickname="GIOCATORE" opponentNickname="AVVERSARIO" gameMode="pvp" onExit={()=>location.reload()}/></div>
  </main>;
}
createRoot(document.getElementById('root')).render(<Review/>);
