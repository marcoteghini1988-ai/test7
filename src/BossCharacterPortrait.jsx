import React from 'react';
import {bosses,characterArt} from './fleetNext/launchCharacters.js';
import {useCardTextLocale} from './CardTextLayer.jsx';

export default function BossCharacterPortrait({type,className=''}) {
 const lang=useCardTextLocale(),character=bosses[type];
 if(!character)return null;
 return <span className={'boss-character-portrait '+className} aria-hidden="true">
  <img src={characterArt(type,false,lang)} alt={character[lang].name} style={{width:"100%",height:"100%",objectFit:"contain"}}/>
 </span>;
}
