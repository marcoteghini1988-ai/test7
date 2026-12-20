import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const src=join(resolve(process.argv[2]||'.'),'src','overhaul');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Scale Mercato Home: '+a);return s.replace(a,b);};
const shop=join(src,'ShopTrialRoom.jsx'), staff=join(src,'marketStaff.jsx'), css=join(src,'marketStaff.css');
let s=one(await readFile(shop,'utf8'),'<div className="market-world" style={{transformOrigin:', '<div className="market-world" data-home-stock={!market&&!shopTrial?true:undefined} style={{transformOrigin:');
s=one(s,'    <img draggable="false" src={market?.panorama??shopBackdrop} alt=""/>',`    <img draggable="false" src={market?.panorama??shopBackdrop} alt=""/>
    {!market&&!shopTrial&&<img className="home-market-exchange-scale" src={new URL('./banco-scambi-proporzionato.webp',import.meta.url).href} alt="" draggable="false" aria-hidden="true"/>}`);
let t=await readFile(staff,'utf8');
t=one(t,"x:18.8,y:77.5,h:38.2,ratio:.667,column:'0%',mask:'64%'", "x:22.8,y:87.4,h:38.2,ratio:.667,column:'0%'");
t=one(t,"x:65.9,y:78.5,h:39.2,ratio:.667,column:'50%',mask:'66.5%'", "x:70.25,y:87.4,h:39.2,ratio:.667,column:'50%'");
const c=await readFile(css,'utf8')+`
/* Home only: scale the displayed products, never the interaction regions or the
   actual purchase/inspection view. Plant the items at the original shelf lips. */
.market-room .market-world[data-home-stock=true] .glass-stock{align-items:flex-end;right:22%}
.market-room .market-world[data-home-stock=true]>img.home-market-exchange-scale{position:absolute;left:75.038%;top:35.94%;width:20.928%;height:55.485%;inset-inline-end:auto;z-index:0}
.market-room .market-world[data-home-stock=true] [data-stall=swap] i{top:36.4%;left:27%;right:27%;height:2.9%;background:#34230b;box-shadow:none}
.market-room .market-world[data-home-stock=true] [data-stall=swap] i[data-active=true]{background:#e2d79c;box-shadow:0 0 6px #9ae396}

.market-room .market-world[data-home-stock=true] [data-stall=decks] .deck-spine{height:64%;box-shadow:1px 1px #392518,3px 2px #d9b588,4px 2px #342318,6px 4px 3px #140c08}
.market-room .market-world[data-home-stock=true] [data-stall=singles] .glass-stock .stall-face{height:62%}
.market-room .market-world[data-home-stock=true] [data-stall=packs] .shelf .foil{height:62%}
.market-room .market-world[data-home-stock=true] .market-staff:is([data-staff-stop=decks],[data-staff-stop=singles]){z-index:3}
`;
await Promise.all([writeFile(shop,s),writeFile(staff,t),writeFile(css,c),copyFile(new URL('./banco-scambi-proporzionato.webp',import.meta.url),join(src,'banco-scambi-proporzionato.webp'))]);
