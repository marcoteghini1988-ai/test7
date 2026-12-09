import ExplorationAbilitySheet from './ExplorationAbilitySheet.jsx';
import React,{useState} from 'react';
import {card,cardDisplayFacePath} from '../fleetNext/rules.js';
import {cardTextName,cardTextDescription} from '../cardTextPresentation.js';
import {describeEffect} from '../fleetNext/simpleEffects.js';
import {CollectionBook} from './CollectionBook.jsx';
import {collectionAlbum,collectionSummary} from './progressionCatalog.js';
import {useWorldLocale} from './worldUiLocale.js';
import './StarterSelectionScene.css';
import './CollectionBook.css';
export default function AlbumScene({inventory,onBack,state}){
 const {t}=useWorldLocale(),[inspect,setInspect]=useState(null),[abilities,setAbilities]=useState(false),owned=inventory?.owned||{},entries=collectionAlbum(owned),summary=collectionSummary(owned),chosen=inspect&&card(inspect);let description='';if(chosen){try{description=cardTextDescription(chosen,describeEffect(chosen,1))||'';}catch{description=chosen.effetto||''}}
 return <section className="ds-scene ds-album-scene" aria-label={t('Album collezione','Collection album')}><header className="ds-scene-head ds-workbench-head"><button className="ds-round" onClick={onBack} aria-label={t('Indietro','Back')}>‹</button><div><small>{t('ARCHIVIO DELLE RELIQUIE','RELIC ARCHIVE')}</small><h1>{t('Album delle carte','Card album')}</h1></div><span>✧</span></header><div className="ds-album-summary"><span>{summary.obtained} / {summary.total} {t('raccolte','collected')}</span><progress max={summary.total} value={summary.obtained}/><span>{summary.percentage}%</span></div><button className="exploration-sheet-link" onClick={()=>setAbilities(true)}>{t('Taccuino delle reliquie','Relic journal')}</button>{abilities&&<ExplorationAbilitySheet state={state} onClose={()=>setAbilities(false)}/>}<CollectionBook entries={entries} onInspect={setInspect}/>{chosen&&<div className="ds-inspector" role="dialog" aria-label={t('Dettagli carta','Card details')}><button className="ds-round" onClick={()=>setInspect(null)} aria-label={t('Chiudi','Close')}>×</button><div><img src={cardDisplayFacePath(inspect)} alt={cardTextName(chosen)}/><h2>{cardTextName(chosen)}</h2><p>{description}</p><small>{t('Copie possedute','Owned copies')}: {owned[inspect]||0}</small></div></div>}</section>
}
