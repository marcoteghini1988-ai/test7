import cards from './prebossCards.json' with {type:'json'};
export const PREBOSS_CARDS=Object.freeze(cards);
export const PREBOSS_BY_ID=new Map(cards.map(c=>[c.id,c]));
