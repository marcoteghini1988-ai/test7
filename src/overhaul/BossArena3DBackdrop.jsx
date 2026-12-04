import React from 'react';
import {worldRegion} from './worldCatalog.js';
import './worldBossArena.css';

// Static capture from the actual twelve PBR world scenes: the battle renderer
// remains the only active WebGL context. Terrain overlays should sit above this.
const ROOT=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
export function bossArenaBackdropPath(planetId,wide=true){
 const region=worldRegion(planetId);return region?ROOT+'/world-overhaul/boss-'+region.id+'-'+(wide?'wide':'portrait')+'.webp':null;
}
export default function BossArena3DBackdrop({planetId,wide=true,className='',style}){
 const src=bossArenaBackdropPath(planetId,wide);
 if(!src)return null;
 return <div className={'world-boss-arena-backdrop '+className} data-boss-environment={planetId} aria-hidden="true" style={style}><img src={src} alt="" draggable={false}/><div className="world-boss-arena-shade"/></div>;
}
export {BossArena3DBackdrop};
