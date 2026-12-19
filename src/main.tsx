import {arenaTrial,shopTrial,shopReceipt} from './overhaul/arenaTrial.js'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

import {createFleetInventory,writeFleetInventory} from './fleetNext/collection.js'
import {VILLAGE_UPGRADE_CANDIDATES} from './overhaul/villageProgression.js'

if(shopTrial){
 const steps=VILLAGE_UPGRADE_CANDIDATES.shop
 const inventory=createFleetInventory()
 inventory.credits=50000 // Temporary play money, never written to the player's storage.
 inventory.minerals=steps.reduce((sum,step)=>sum+step.minerals,0)
 shopTrial.setItem('eclissi_level',String(Math.max(...steps.map(step=>step.xpLevel))))
 writeFleetInventory(shopReceipt()?.inventory??inventory,shopTrial)
}
if(arenaTrial){
 const steps=VILLAGE_UPGRADE_CANDIDATES.arena
 const inventory=createFleetInventory()
 inventory.minerals=steps.reduce((sum,step)=>sum+step.minerals,0)
 arenaTrial.setItem('eclissi_level',String(Math.max(...steps.map(step=>step.xpLevel))))
 writeFleetInventory(inventory,arenaTrial)
}

const territoryMarket=new URLSearchParams(location.search).has('mercatoTerritorio');
if(territoryMarket){
 void import('./overhaul/TerritoryMarketScreen.jsx').then(({mountTerritoryMarket})=>mountTerritoryMarket(document.getElementById('root')!));
}else{
// Un solo ingresso ufficiale: la plancia 3D e la progressione partono dall'app principale.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

}
