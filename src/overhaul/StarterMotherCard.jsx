import React from 'react';
import {starterMotherDefinition} from './starterMotherData.js';
import {starterMotherCardAsset} from './starterMotherArt.js';
export default function StarterMotherCard({id,locale='en',className='',style}){
 const data=starterMotherDefinition(id);if(!data)return null;
 return <img className={'starter-mother-card '+className} style={style} draggable={false}
  src={starterMotherCardAsset(id,locale)} alt={data.name+' · '+(locale==='it'?data.elementIt:data.elementEn)+' · HP '+data.maxHp+' · ATK '+data.attackPower+' · DEF '+data.defensePercent+'%'}
  data-starter-mother-id={id} data-mother-card-rarity="Comune"/>;
}
export {StarterMotherCard};
