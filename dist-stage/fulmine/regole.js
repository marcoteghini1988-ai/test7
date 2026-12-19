(function(){
const keys=['torre','hangar','shop','serrature','arena','recupero','centrale'];
const incontri=Array.from({length:9},(_,i)=>'TEN-IONIC-'+String(i+1).padStart(2,'0'));
const costo=50,premio=300,bonusCollaudo=50;
const condottoAcceso=s=>s.riparati.has('centrale');
const create=()=>({wins:new Set(),boss:false,crediti:0,riparati:new Set(),botole:new Set()});
const arenaAperta=s=>incontri.every(i=>s.wins.has(i));
function vittoria(s,i){if(!incontri.includes(i)||s.wins.has(i))return false;s.wins.add(i);return true;}
function sconfiggiBoss(s){if(!arenaAperta(s)||s.boss)return false;s.boss=true;s.crediti+=premio+bonusCollaudo;return true;}
function ripara(s,k,stage=false){if(!keys.includes(k)||(!s.boss&&!stage)||s.riparati.has(k)||(!stage&&s.crediti<costo))return false;s.riparati.add(k);if(!stage)s.crediti-=costo;return true;}
function apriBotola(s,k,stage=false){if((!stage&&!s.riparati.has('serrature'))||!Number.isInteger(k)||k<1||k>3||s.botole.has(k))return false;s.botole.add(k);return true;}
const R={keys,incontri,costo,premio,bonusCollaudo,condottoAcceso,create,arenaAperta,vittoria,sconfiggiBoss,ripara,apriBotola};
if(typeof module!=='undefined'&&module.exports)module.exports=R;
else globalThis.FulmineRegole=R;
})();
