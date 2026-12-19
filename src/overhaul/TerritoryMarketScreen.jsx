import React from 'react';
import {createRoot} from 'react-dom/client';
import {ShopTrialRoom} from './ShopTrialRoom.jsx';
import {arenaText} from './arenaText.js';
import {robotElementGlyph} from '../terrainRobotFronts.js';
import {FLEET_ELEMENTS} from '../fleetNext/elementalAffinities.js';
import './ApprovedVillageHome.css';
import './TerritoryMarketScreen.css';

const cities={
 fulmine:['Fulmine','ionic','ϟ'],fuoco:['Fuoco','plasma','◈'],acqua:['Acqua','refrigerant','◒'],
 ombra:['Ombra','void','◐'],metallo:['Metallo','metallic','⬡'],ghiaccio:['Ghiaccio','cryogenic','❄'],
 vento:['Vento','aerial','≋'],luce:['Luce','radiant','✹'],terra:['Terra','mineral','◆'],gravita:['Gravità','gravity','◉']
};
export function mountTerritoryMarket(root){
 const params=new URLSearchParams(location.search),city=params.get('mercatoTerritorio'), entry=Object.hasOwn(cities,city)&&cities[city];
 const bridge=window.frameElement?.campaignMarket;
 if(!entry||bridge?.city!==city){
  root.textContent='Apri lo Shop direttamente dalla città nella mappa della campagna.';
  return;
 }
 const [label,element,symbol]=entry, w={...arenaText(params.get('lang')||'it'),shop:'Mercato · '+label};
 document.body.dataset.marketElement=element;
 const assets=import.meta.env.VITE_ASSET_ROOT||'';
 const artRoot=import.meta.env.MODE==='release'&&/^https:\/\/raw\.githubusercontent\.com\/marcoteghini1988-ai\/test7\/[a-f0-9]{40}\/public\/assets\/?$/.test(assets)?
  assets.replace(/assets\/?$/,''):import.meta.env.BASE_URL;
 const market=Object.freeze({city,label,element,symbol:FLEET_ELEMENTS[element]?.symbol||symbol,glyph:robotElementGlyph(element),bridge,price:n=>n>0?Math.ceil(n/20):0,
  panorama:artRoot+'campagna/mercati/panorami/'+city+'.webp'});
 function close(){window.parent.postMessage({type:'campaign-market-close'},location.origin);}
 createRoot(root).render(<section className="approved-village-panel territory-market-shell" role="dialog" aria-label={w.shop} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();close();}}}>
  <header className="approved-village-panel-head"><button type="button" className="territory-market-back" onClick={close} aria-label="Torna in città">‹</button></header>
  <div className="approved-village-panel-scroll"><ShopTrialRoom words={w} market={market}/></div>
 </section>);
}
