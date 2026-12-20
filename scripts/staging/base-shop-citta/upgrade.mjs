import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{
 if(s.split(a).length!==2)throw new Error('Mini scheda Mercato: aggancio non univoco: '+a.slice(0,100));
 return s.replace(a,b);
};
export function patchHome(s){
 if(s.includes('compactHomeUpgrade'))return s;
 s=one(s," const upgradeTrack=({hangarUpgrade:'hangar',shopUpgrade:'shop'})[panel];",` const upgradeTrack=({hangarUpgrade:'hangar',shopUpgrade:'shop'})[panel];
 const compactUpgradeTitle=({shopUpgrade:'Migliora il Mercato',arenaUpgrade:'Migliora l’Arena',hangarUpgrade:'Migliora l’Officina'})[panel];
 const compactHomeUpgrade=globalThis.__eclissiStageStorage===true&&!trial&&!restorationTrial&&!cryptTrial&&!!compactUpgradeTitle;`);
 s=one(s,'data-away={!!panel||!!collaudo.active||showShortcut}','data-away={(!!panel&&!compactHomeUpgrade)||!!collaudo.active||showShortcut}');
 s=one(s,'playerLevel={effectiveLevel} locale={locale}/>:panel===\'arenaInfo\'','playerLevel={effectiveLevel} locale={locale} compact={compactHomeUpgrade}/>:panel===\'arenaInfo\'');
 s=one(s,'onCompleted={restorationTrial?finishRestoration:undefined} locale={locale}/>','onCompleted={restorationTrial?finishRestoration:undefined} locale={locale} compact={compactHomeUpgrade}/>');
 const anchor="  {panel&&panel!=='crypt'&&<div className=\"thread-interior\" inert={kit}>";
 return one(s,anchor,`  {compactHomeUpgrade&&<div className="home-shop-upgrade-sheet" role="dialog" aria-modal="true" aria-labelledby="home-shop-upgrade-title" onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}}}>
   <header><h2 id="home-shop-upgrade-title">{compactUpgradeTitle}</h2><button type="button" className="jade-key" onClick={close} aria-label="Chiudi miglioramento" autoFocus>×</button></header>
   <div className="home-shop-upgrade-content">{place}</div>
  </div>}
  {panel&&panel!=='crypt'&&!compactHomeUpgrade&&<div className="thread-interior" inert={kit}>`);
}
export function patchUpgradeControl(s){
 if(s.includes('home-shop-upgrade-split'))return s;
 s=one(s,"export function VillageUpgradeControl({track,playerLevel,locale='it',onCompleted}){","export function VillageUpgradeControl({track,playerLevel,locale='it',onCompleted,compact=false}){");
 s=one(s,'   <button type="button" disabled={!offer.ok&&!payment} onClick={async()=>{',`   {compact&&payment&&<p className="home-shop-upgrade-split">Saldo: {payment.credits} Crediti · Mancano {payment.missing} Crediti</p>}
   <button type="button" className={compact?'jade-key':undefined} disabled={!offer.ok&&!payment}
     data-action={compact?(payment?'prismi':'migliora'):undefined} onClick={async()=>{`);
 s=one(s,'await confirmUpgrade({ok:true,homeCreditPlan:payment})','await confirmUpgrade({ok:true,homeCreditPlan:payment},{chosen:compact})');
 return one(s,'   }}>{text.upgrade.toUpperCase()}</button>',`   }}>{compact?(payment?'Usa '+payment.count+' '+(payment.count===1?'Prisma':'Prismi'):'Migliora'):text.upgrade.toUpperCase()}</button>`);
}
export function patchCSS(s){
 if(s.includes('.home-shop-upgrade-sheet'))return s;
 return s+`\n/* Native Home only: the existing room stays visible behind the compact upgrade sheet. */
.home-shop-upgrade-sheet{position:fixed;z-index:140;inset:auto max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));width:min(420px,calc(100vw - 24px));max-width:100%;margin-inline:auto;max-height:min(67dvh,385px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;display:grid;gap:8px;padding:12px 14px 14px;color:#fff4d7;background:#112724f3;border:1px solid #ac925c;border-radius:12px;box-shadow:0 12px 38px #000b;font:500 .9rem/1.35 system-ui}
.home-shop-upgrade-sheet header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0;padding:0;position:static;background:none}
.home-shop-upgrade-sheet h2,.home-shop-upgrade-sheet h3,.home-shop-upgrade-sheet p{margin:0 0 .4rem;color:inherit}
.home-shop-upgrade-sheet h2{font-size:clamp(1rem,3.8vw,1.3rem)}
.home-shop-upgrade-sheet h3{font-size:.92rem}
.home-shop-upgrade-sheet .jade-key{min-height:44px}
.home-shop-upgrade-sheet header button{flex:0 0 44px;padding:0;justify-content:center;font-size:1.55rem}
.home-shop-upgrade-sheet .home-shop-upgrade-split{color:#d5e4d8}
.home-shop-upgrade-sheet [data-action="prismi"]{border:1px solid #ae89d6;color:#f1ddff}
.home-shop-upgrade-sheet button:focus-visible{outline:2px solid #edcb7e;outline-offset:3px}
`;
}
export function patchPrismDialog(s){
 if(s.includes('data-prism-quote'))return s;
 s=one(s,'pending=useRef(null), dialog=useRef(null), id=useId();','pending=useRef(null), dialog=useRef(null), id=useId(), [choosing,setChoosing]=useState(false);');
 s=one(s,' function request(qu){',' function request(qu,{chosen=false}={}){');
 s=one(s,'setOffer(qu.homeCreditPlan);','setChoosing(!chosen&&!qu.homeCreditPlan.direct);setOffer(qu.homeCreditPlan);');
 s=one(s,' const credits=offer?.creditLabel'," useEffect(()=>{if(offer&&dialog.current?.open)dialog.current.querySelector('button')?.focus();},[choosing]);\n const credits=offer?.creditLabel");
 s=one(s,'<dialog className="market-prism-confirm" ref={dialog}', '<dialog className="market-prism-confirm" data-prism-quote={choosing?"quote":"confirm"} ref={dialog}');
 s=one(s,"{offer.direct?'Confermi l’accelerazione?':'Confermi il pagamento?'}","{choosing?'Dettagli del costo':offer.direct?'Confermi l’accelerazione?':'Confermi il pagamento?'}");
 return one(s,'<button type="button" className="jade-key" onClick={()=>choose(true)}>Conferma</button>',`<button type="button" className="jade-key" onClick={()=>choosing?setChoosing(false):choose(true)}>{choosing?'Usa '+offer.count+' '+(offer.count===1?'Prisma':'Prismi'):'Conferma'}</button>`);
}
export function patchPrismCSS(s){
 if(s.includes('[data-prism-quote="quote"]'))return s;
 return s+`\n.market-prism-confirm[data-prism-quote="quote"]{inset:auto 0 max(12px,env(safe-area-inset-bottom)) 0;margin:0 auto;width:min(92vw,380px);max-height:70dvh;overflow:auto;padding:14px}
.market-prism-confirm[data-prism-quote="quote"]::backdrop{background:#03151242}
`;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.STAGE_NATIVE_UNLOCKS!=='1')throw Error('Solo sorgente di collaudo.');
 const d=join(resolve(process.argv[2]||'.'),'src','overhaul');
 const inputs=[['ApprovedVillageHome.jsx',patchHome],['VillagePanels.jsx',patchUpgradeControl],['ApprovedVillageHome.css',patchCSS],['StageHomePrismDialog.jsx',patchPrismDialog],['StageHomePrismDialog.css',patchPrismCSS]];
 const values=await Promise.all(inputs.map(async([n,f])=>[join(d,n),f(await readFile(join(d,n),'utf8'))]));
 await Promise.all(values.map(([p,s])=>writeFile(p,s)));
}
