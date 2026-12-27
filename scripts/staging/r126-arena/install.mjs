// R126 Arena stage-only replay. Preserves canonical app URL and other patches.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from "node:fs";
import {join} from "node:path";
const dir=process.argv[2]||"dist-stage";
const app=join(dir,"assets/index-4C3M3Nce.js");
const patches=[
  [
    "function EQe(e,t,a,i,n,r=[]){",
    "function EQe(e,t,a,i,n,r=[],r126Locks=[]){",
    "function r126ArenaPadlock(ctx,x,y,w,h){\n ctx.save();ctx.translate(x,y);ctx.scale(w/120,h/144);ctx.lineJoin=\"round\";ctx.lineCap=\"round\";\n const metal=(x0,y0,x1,y1,stops)=>{const a=ctx.createLinearGradient(x0,y0,x1,y1);for(const [p,c] of stops)a.addColorStop(p,c);return a};\n const rounded=(x0,y0,ww,hh,r)=>{ctx.beginPath();ctx.roundRect(x0,y0,ww,hh,r)};\n // The two bolted keeps sit on the door leaves; the central bronze hasp\n // actually joins their meeting stile. It is not a floating UI symbol.\n ctx.shadowColor=\"#060709c0\";ctx.shadowBlur=3;ctx.shadowOffsetY=3;\n for(const [a,b] of [[7,53],[67,7]]){rounded(a,48,46,22,4);ctx.fillStyle=metal(a,48,a,70,[[0,\"#c4a67a\"],[.25,\"#786249\"],[.65,\"#3e342d\"],[1,\"#b29166\"]]);ctx.fill();ctx.strokeStyle=\"#342a20\";ctx.lineWidth=2;ctx.stroke()}\n ctx.shadowColor=\"transparent\";for(const xx of [15,43,76,105]){ctx.beginPath();ctx.arc(xx,59,3.8,0,Math.PI*2);ctx.fillStyle=\"#29231e\";ctx.fill();ctx.strokeStyle=\"#c5a77f\";ctx.lineWidth=1.1;ctx.stroke();ctx.beginPath();ctx.moveTo(xx-1.6,58);ctx.lineTo(xx+1.6,60);ctx.strokeStyle=\"#a18b6e\";ctx.stroke()}\n rounded(48,44,24,31,5);ctx.fillStyle=metal(48,44,72,75,[[0,\"#544c3f\"],[.22,\"#c6ba9d\"],[.46,\"#817866\"],[1,\"#302b24\"]]);ctx.fill();ctx.strokeStyle=\"#241e18\";ctx.lineWidth=1.8;ctx.stroke();\n // Cylindrical steel shackle, dark side wall, reflected warm overhead light.\n const shackle=()=>{ctx.beginPath();ctx.moveTo(36,80);ctx.lineTo(36,42);ctx.bezierCurveTo(36,10,84,10,84,42);ctx.lineTo(84,80)};\n shackle();ctx.strokeStyle=\"#1a1e20\";ctx.lineWidth=18;ctx.stroke();\n shackle();ctx.strokeStyle=metal(31,18,89,80,[[0,\"#b3b0a3\"],[.16,\"#eddfb8\"],[.38,\"#777e7a\"],[.6,\"#3c474a\"],[.82,\"#939b95\"],[1,\"#2b3437\"]]);ctx.lineWidth=12.5;ctx.stroke();\n ctx.beginPath();ctx.moveTo(33,50);ctx.lineTo(33,41);ctx.bezierCurveTo(33,14,70,11,80,27);ctx.strokeStyle=\"#f1ddb3b8\";ctx.lineWidth=2.2;ctx.stroke();\n // Cast lock body: beveled outer face, visible thickness on right and underneath.\n ctx.shadowColor=\"#080503c9\";ctx.shadowBlur=5;ctx.shadowOffsetX=2.8;ctx.shadowOffsetY=4;\n rounded(25,72,74,63,8);ctx.fillStyle=\"#332820\";ctx.fill();ctx.shadowColor=\"transparent\";\n rounded(19,67,75,63,7);ctx.fillStyle=metal(19,66,95,132,[[0,\"#f1cb85\"],[.14,\"#9f7a43\"],[.47,\"#745332\"],[.82,\"#ab7e48\"],[1,\"#3f2a1b\"]]);ctx.fill();ctx.strokeStyle=\"#38281b\";ctx.lineWidth=2;ctx.stroke();\n rounded(24,72,65,52,4.4);ctx.fillStyle=metal(27,72,89,127,[[0,\"#c5a16b\"],[.22,\"#987646\"],[.5,\"#ad8755\"],[.75,\"#7f5a36\"],[1,\"#b58953\"]]);ctx.fill();ctx.strokeStyle=\"#e1b979b5\";ctx.lineWidth=1;ctx.stroke();\n ctx.save();rounded(26,73,61,50,4);ctx.clip();for(let i=0;i<50;i++){const xx=25+(i*19.37)%63,yy=73+(i*11.83)%50;ctx.strokeStyle=i%3?\"#d3b18920\":\"#39281e33\";ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+1.5+(i%5),yy-.3);ctx.stroke()}ctx.restore();\n ctx.beginPath();ctx.arc(57,95,9,0,Math.PI*2);ctx.fillStyle=\"#5c4230\";ctx.fill();ctx.strokeStyle=\"#e6c594b8\";ctx.lineWidth=1.4;ctx.stroke();\n ctx.beginPath();ctx.arc(57,93,4.9,0,Math.PI*2);ctx.moveTo(56,96);ctx.lineTo(52.5,108);ctx.lineTo(61.5,108);ctx.lineTo(58,96);ctx.closePath();ctx.fillStyle=\"#1e1a17\";ctx.fill();\n ctx.beginPath();ctx.moveTo(23,76);ctx.lineTo(23,116);ctx.strokeStyle=\"#e9c88d77\";ctx.lineWidth=1.7;ctx.stroke();\n ctx.restore();\n}\n"
  ],
  [
    "P=Array.from({length:i},()=>({open:-1,bitmap:L()}))",
    "P=Array.from({length:i},(_,r126Index)=>({open:-1,bitmap:L(),locked:!!r126Locks[r126Index]}))"
  ],
  [
    "Et.drawImage(N,c.width*.5,re,dt,$,ze+tt*.5+fe,Ye,tt*.5,te),Et.restore(),De.p=",
    "Et.drawImage(N,c.width*.5,re,dt,$,ze+tt*.5+fe,Ye,tt*.5,te),je.locked&&r126ArenaPadlock(Et,ze+tt*.375,Ye+te*.415,tt*.25,te*.225),Et.restore(),De.p="
  ],
  [
    "const te=P[tt],fe=tt===Et&&H&&Math.abs(xt)<.045?1:0",
    "const te=P[tt],fe=tt===Et&&H&&Math.abs(xt)<.045&&!te.locked?1:0"
  ],
  [
    "e.dataset.arenaProjection=\"smooth-circular-swipe-r18\",e.dataset.arenaWalkStage=",
    "e.dataset.r126Locked=String(P[Et].locked),e.dataset.r126GateOpen=P[Et].open.toFixed(3),e.dataset.arenaProjection=\"smooth-circular-swipe-r18\",e.dataset.arenaWalkStage="
  ],
  [
    "function VQe(e,t,a,i){",
    "function VQe(e,t,a,i,r126Level){",
    null
  ],
  [
    "(d[1]+d[3])*f]:[]})},a),n(r[0]",
    "(d[1]+d[3])*f]:[]})},a,t.map(mode=>r126Level<hX[mode].requiresLevel)),n(r[0]"
  ],
  [
    "function WQe(e,t,a,i,n,r,o,s,l){return VQe(e,i,o,s)}",
    "function WQe(e,t,a,i,n,r,o,s,l,r126Level){return VQe(e,i,o,s,r126Level)}"
  ],
  [
    "function KQe({upperGallery:e,modes:t,mode:a,select:i,t:n,crests:r,status:o,paused:s,onAttendant:l,onDoor:c,doorEnabled:d})",
    "function KQe({upperGallery:e,modes:t,mode:a,select:i,t:n,crests:r,status:o,paused:s,onAttendant:l,onDoor:c,doorEnabled:d,arenaLevel:r126Level})"
  ],
  [
    "we.slice(I,2*I),P,we[2*I]),X())",
    "we.slice(I,2*I),P,we[2*I],r126Level),X())"
  ],
  [
    "cancelAnimationFrame(y.current)}},[t,r,e]),G.useEffect",
    "cancelAnimationFrame(y.current)}},[t,r,e,r126Level]),G.useEffect"
  ],
  [
    "Xle={normal:UQe,wagers:zQe,arenas:BQe,daily:_Qe,elite:GQe}",
    "Xle=Object.fromEntries([\"normal\",\"wagers\",\"arenas\",\"daily\",\"elite\"].map(k=>[k,\"/test7/collaudo-gioco/assets/r126-arena-\"+k+\".webp\"]))"
  ],
  [
    "function iZe({modeActions:e={},locale:t=\"it\"})",
    "function iZe({modeActions:e={},locale:t=\"it\"})",
    "const r126ArenaGuideSeen=new Set(),r126ArenaGuideKey=\"eclissi.arena.attendant-guides.v1\",r126ArenaPortraits=Object.fromEntries([\"normal\",\"wagers\",\"arenas\",\"daily\",\"elite\"].map(k=>[k,\"/test7/collaudo-gioco/assets/r126-arena-\"+k+\"-portrait.webp\"]));\nfunction r126ArenaGuideWasSeen(k){if(r126ArenaGuideSeen.has(k))return true;try{return JSON.parse(localStorage.getItem(r126ArenaGuideKey)||\"{}\")[k]===true}catch{return false}}\nfunction r126ArenaGuideMark(k){r126ArenaGuideSeen.add(k);try{const seen=JSON.parse(localStorage.getItem(r126ArenaGuideKey)||\"{}\");seen[k]=true;localStorage.setItem(r126ArenaGuideKey,JSON.stringify(seen))}catch{}}\nconst r126ArenaGuideActions={\n it:{normal:\"Benvenuto! Qui impari a conoscere il tuo assetto. Quando sei pronto premi Gioca per la prima prova simulata.\",wagers:\"Ti spiego come scegliere la puntata: premi Gioca, seleziona la risorsa o le carte ammesse e controlla la conferma prima di iniziare.\",arenas:\"Qui sfidi una formazione avversaria. Premi Gioca per la prova: potrai organizzare la difesa e consultare le classifiche quando il servizio sarà collegato.\",daily:\"La prova del giorno è uguale per tutti. Premi Gioca per affrontare il mazzo e l’avversario già preparati.\",elite:\"Da qui inizi gli incontri Elite. Premi Gioca e controlla gli attacchi settimanali rimasti prima di confermare.\"},\n en:{normal:\"Welcome! Get to know your loadout here. When ready, choose Enter for your first simulated trial.\",wagers:\"Choose Enter, select an eligible resource or cards for your stake and review the confirmation before starting.\",arenas:\"Here you challenge an opposing formation. Choose Enter for a trial; organize defense and check rankings when the service connects.\",daily:\"Today's trial is the same for everyone. Choose Enter to face the prepared deck and opponent.\",elite:\"Start Elite matches here. Choose Enter and check your remaining weekly attacks before confirming.\"},\n fr:{normal:\"Bienvenue ! Familiarise-toi avec ton équipement. Choisis Entrer pour ton premier essai simulé.\",wagers:\"Choisis Entrer, sélectionne une ressource ou des cartes autorisées, puis vérifie la confirmation.\",arenas:\"Affronte une formation adverse. Choisis Entrer pour l’essai ; prépare ta défense et consulte les classements lorsque le service sera connecté.\",daily:\"L’épreuve du jour est identique pour tous. Choisis Entrer pour affronter le deck et l’adversaire préparés.\",elite:\"Commence les rencontres Elite ici. Choisis Entrer puis vérifie les attaques restantes cette semaine.\"},\n de:{normal:\"Willkommen! Lerne hier deine Aufstellung kennen. Wähle Eintreten für den ersten simulierten Versuch.\",wagers:\"Wähle Eintreten, eine zulässige Ressource oder Karten und prüfe die Bestätigung.\",arenas:\"Fordere eine gegnerische Aufstellung heraus. Wähle Eintreten; Verteidigung und Ranglisten folgen mit dem Onlinedienst.\",daily:\"Die Tagesprüfung ist für alle gleich. Wähle Eintreten für das vorbereitete Deck und den Gegner.\",elite:\"Starte hier Elite-Partien. Wähle Eintreten und prüfe vor der Bestätigung deine verbleibenden Wochenangriffe.\"},\n es:{normal:\"¡Bienvenido! Conoce aquí tu formación. Pulsa Entrar para la primera prueba simulada.\",wagers:\"Pulsa Entrar, elige un recurso o cartas admitidas y revisa la confirmación.\",arenas:\"Desafía una formación rival. Pulsa Entrar para la prueba; organiza tu defensa y consulta clasificaciones cuando se conecte el servicio.\",daily:\"La prueba del día es igual para todos. Pulsa Entrar para enfrentarte al mazo y rival preparados.\",elite:\"Comienza aquí los encuentros Elite. Pulsa Entrar y revisa los ataques semanales restantes antes de confirmar.\"},\n zh:{normal:\"欢迎！在这里熟悉你的配置。准备好后，选择进入，开始第一次模拟挑战。\",wagers:\"选择进入，挑选允许的资源或卡牌作为筹码，开始前查看确认信息。\",arenas:\"在这里挑战对方阵容。选择进入体验；服务上线后可布置防守并查看排名。\",daily:\"每日挑战对所有玩家相同。选择进入，挑战预设牌组和对手。\",elite:\"在这里开始精英对战。选择进入，确认前查看本周剩余进攻次数。\"}\n};\nfunction r126ArenaGuideText(lang,mode){return(r126ArenaGuideActions[lang]||r126ArenaGuideActions.en)[mode]}\n"
  ],
  [
    "c=n.arenaModes.includes(r),d=c&&typeof e[r]==\"function\",u=hX[r].requiresLevel,p=c?",
    "u=hX[r].requiresLevel,c=n.arenaModes.includes(r)&&n.arenaLevel>=u,d=c&&typeof e[r]==\"function\",p=c?"
  ],
  [
    "g=G.useRef(null);return G.useEffect(()=>{var E;const y=f.current;s?",
    "g=G.useRef(null),r126Root=G.useRef(null);G.useEffect(()=>{const root=r126Root.current;if(!root||!c||s||r126ArenaGuideWasSeen(r))return;let shown=false;const ready=()=>{if(shown||!root.isConnected||root.dataset.mode!==r||root.dataset.arenaPortalReady!==\"true\")return;shown=true;r126ArenaGuideMark(r);l(\"guide\")};const watch=new MutationObserver(ready);watch.observe(root,{attributes:true,attributeFilter:[\"data-arena-portal-ready\"]});ready();return()=>watch.disconnect()},[r,c,s,n.arenaLevel]);return G.useEffect(()=>{var E;const y=f.current;s?"
  ],
  [
    "m.jsxs(\"section\",{className:\"arena-room\",\"aria-label\":a.name,\"data-mode\":r,\"data-arena-portal-ready\":\"false\",children:[m.jsx(KQe,{upperGallery:",
    "m.jsxs(\"section\",{ref:r126Root,className:\"arena-room\",\"aria-label\":a.name,\"data-mode\":r,\"data-r126-arena-level\":n.arenaLevel,\"data-r126-requires-level\":u,\"data-r126-locked\":String(!c),\"data-arena-portal-ready\":\"false\",children:[m.jsx(KQe,{arenaLevel:n.arenaLevel,upperGallery:"
  ],
  [
    "m.jsxs(\"dialog\",{ref:f,\"aria-label\":a.rules,onKeyDown:y=>",
    "m.jsxs(\"dialog\",{ref:f,\"aria-label\":a.rules,\"data-r126-guide\":s===\"guide\"?\"true\":void 0,onKeyDown:y=>"
  ],
  [
    "className:\"arena-attendant-dialog\",children:[m.jsx(\"img\",{src:Xle[r],alt:\"\"}),",
    "className:\"arena-attendant-dialog\",children:[m.jsx(\"img\",{src:r126ArenaPortraits[r],alt:\"\",style:{width:\"68px\",height:\"68px\",objectFit:\"cover\",objectPosition:\"center\",borderRadius:\"3px\"}}),"
  ],
  [
    "m.jsx(\"p\",{children:p}),r===\"normal\"&&m.jsx(\"p\",{children:i[1]})",
    "m.jsx(\"p\",{children:p}),s===\"guide\"&&m.jsx(\"p\",{className:\"arena-guide-action\",style:{color:\"#fff1c8\",fontWeight:600,lineHeight:1.45},children:r126ArenaGuideText(a.lang,r)}),r===\"normal\"&&m.jsx(\"p\",{children:i[1]})"
  ],
  [
    "K&&(K.dataset.arenaPortalReady=String(V.current));for(const Q of",
    "K&&(K.dataset.arenaPortalReady=String(V.current),K.dataset.r126LockedReady=String(!x.current&&!C.current&&Math.abs(p.current-f.current)<.09&&r126Level<hX[t[lZ(Math.round(p.current),I)]].requiresLevel));for(const Q of"
  ],
  [
    "X&&(X.dataset.arenaPortalReady=\"false\");const Q=()=>{x.current=!1",
    "X&&(X.dataset.arenaPortalReady=\"false\",X.dataset.r126LockedReady=\"false\");const Q=()=>{x.current=!1"
  ],
  [
    "J&&(J.dataset.arenaPortalReady=\"false\"),cancelAnimationFrame(y.current)",
    "J&&(J.dataset.arenaPortalReady=\"false\",J.dataset.r126LockedReady=\"false\"),cancelAnimationFrame(y.current)"
  ],
  [
    "\"data-r126-locked\":String(!c),\"data-arena-portal-ready\":\"false\"",
    "\"data-r126-locked\":String(!c),\"data-r126-locked-ready\":\"false\",\"data-arena-portal-ready\":\"false\""
  ]
];
let src=readFileSync(app,"utf8");
if(!src.includes("r126LockedReady=String")||!src.includes("r126ArenaGuideActions"))for(const [before,after,prefix] of patches){
 const replacement=(prefix||"")+after;
 if(src.includes(replacement))continue;
 const hits=src.split(before).length-1;
 if(hits!==1)throw Error("R126 Arena anchor count "+hits+": "+before.slice(0,100));
 src=src.replace(before,()=>replacement);
}
writeFileSync(app,src);
const cssFile=join(dir,"assets/index-NOLCrPSa.css");
let css=readFileSync(cssFile,"utf8");
for(const [before,after] of [[".arena-room[data-arena-portal-ready=false] .arena-rostrum{visibility:hidden;pointer-events:none}",".arena-room[data-arena-portal-ready=false]:not([data-r126-locked-ready=true]) .arena-rostrum{visibility:hidden;pointer-events:none}"],[".arena-room[data-arena-portal-ready=false] .arena-rostrum button{pointer-events:none}",".arena-room[data-arena-portal-ready=false]:not([data-r126-locked-ready=true]) .arena-rostrum button{pointer-events:none}"]]){if(css.includes(after))continue;if(css.split(before).length!==2)throw Error("R126 Arena CSS anchor: "+before);css=css.replace(before,after)}
writeFileSync(cssFile,css);
const dirAssets=join(dir,"assets");mkdirSync(dirAssets,{recursive:true});
for(const role of ["normal","wagers","arenas","daily","elite"])for(const suffix of [".webp","-portrait.webp"]){
 const name="r126-arena-"+role+suffix;
 copyFileSync(new URL("./assets/"+name,import.meta.url),join(dirAssets,name));
}
console.log("R126 Arena five native level gates, illustrated door attendants and one-time guides installed.");
