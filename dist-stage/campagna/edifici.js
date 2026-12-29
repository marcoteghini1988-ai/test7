(() => {
'use strict';
const names={
 "fulmine": {
  "centrale": {
   "en": "Lightning Plant",
   "de": "Blitzkraftwerk",
   "es": "Central del Rayo",
   "fr": "Centrale de la Foudre",
   "zh": "雷电发电站"
  },
  "torre": {
   "en": "Observation Tower",
   "de": "Aussichtsturm",
   "es": "Torre de observación",
   "fr": "Tour d’observation",
   "zh": "瞭望塔"
  },
  "hangar": {
   "en": "Hangar workshop",
   "de": "Hangarwerkstatt",
   "es": "Hangar y taller",
   "fr": "Atelier du hangar",
   "zh": "机库工坊"
  },
  "shop": {
   "en": "Shop",
   "de": "Laden",
   "es": "Tienda",
   "fr": "Boutique",
   "zh": "商店"
  },
  "serrature": {
   "en": "House of Four Locks",
   "de": "Haus der vier Schlösser",
   "es": "Casa de las cuatro cerraduras",
   "fr": "Maison des quatre serrures",
   "zh": "四锁之屋"
  },
  "recupero": {
   "en": "Building to restore",
   "de": "Bauruine",
   "es": "Edificio por restaurar",
   "fr": "Bâtiment à restaurer",
   "zh": "待修复建筑"
  },
  "arena": {
   "en": "Voltillery Arena",
   "de": "Voltillery-Arena",
   "es": "Arena de Voltillery",
   "fr": "Arène de Voltillery",
   "zh": "Voltillery 竞技场"
  }
 },
 "luce": {
  "landmark": {
   "en": "House of Mirrors",
   "de": "Spiegelhaus",
   "es": "Casa de los Espejos",
   "fr": "Maison des miroirs",
   "zh": "镜屋"
  },
  "production": {
   "en": "Three Lamps Plant",
   "de": "Drei-Lampen-Kraftwerk",
   "es": "Central de las Tres Lámparas",
   "fr": "Centrale des trois lampes",
   "zh": "三灯发电站"
  },
  "arena": {
   "en": "Royal Eclipse Arena",
   "de": "Arena der königlichen Finsternis",
   "es": "Arena del Eclipse Real",
   "fr": "Arène de l’éclipse royale",
   "zh": "皇家日蚀竞技场"
  },
  "workshop": {
   "en": "Lens Workshop",
   "de": "Linsenwerkstatt",
   "es": "Taller de Lentes",
   "fr": "Atelier des lentilles",
   "zh": "透镜工坊"
  },
  "shop": {
   "en": "Water Lily Market",
   "de": "Seerosenmarkt",
   "es": "Mercado del Nenúfar",
   "fr": "Marché du nénuphar",
   "zh": "睡莲市场"
  },
  "locks": {
   "en": "Four Reflections Chamber",
   "de": "Kammer der vier Reflexionen",
   "es": "Cámara de los Cuatro Reflejos",
   "fr": "Chambre des quatre reflets",
   "zh": "四重倒影室"
  },
  "salvage": {
   "en": "Hall of Choices",
   "de": "Halle der Entscheidungen",
   "es": "Sala de las Decisiones",
   "fr": "Salle des choix",
   "zh": "抉择大厅"
  }
 },
 "acqua": {
  "landmark": {
   "en": "Tidal Lodge",
   "de": "Gezeitenloge",
   "es": "Logia de las Mareas",
   "fr": "Loge des marées",
   "zh": "潮汐长廊"
  },
  "production": {
   "en": "Tidal Wheel Plant",
   "de": "Gezeitenradkraftwerk",
   "es": "Central de la Rueda de Marea",
   "fr": "Centrale de la roue à marée",
   "zh": "潮轮发电站"
  },
  "arena": {
   "en": "Basin Arena",
   "de": "Beckenarena",
   "es": "Arena de la Cuenca",
   "fr": "Arène du bassin",
   "zh": "水池竞技场"
  },
  "workshop": {
   "en": "Tide Workshop",
   "de": "Gezeitenwerkstatt",
   "es": "Taller de las Mareas",
   "fr": "Atelier des marées",
   "zh": "潮汐工坊"
  },
  "shop": {
   "en": "Pier Market",
   "de": "Stegmarkt",
   "es": "Mercado de los Muelles",
   "fr": "Marché des pontons",
   "zh": "码头市场"
  },
  "locks": {
   "en": "Shell Chamber",
   "de": "Muschelkammer",
   "es": "Cámara de la Concha",
   "fr": "Chambre du coquillage",
   "zh": "贝壳室"
  },
  "salvage": {
   "en": "Boathouse",
   "de": "Bootshaus",
   "es": "Cobertizo de Barcos",
   "fr": "Hangar à bateaux",
   "zh": "船库"
  }
 },
 "ombra": {
  "landmark": {
   "en": "Threshold Castle",
   "de": "Schwellenburg",
   "es": "Castillo del Umbral",
   "fr": "Château du seuil",
   "zh": "门槛城堡"
  },
  "production": {
   "en": "Penumbra Plant",
   "de": "Halbschattenkraftwerk",
   "es": "Central de la Penumbra",
   "fr": "Centrale de la pénombre",
   "zh": "半影发电站"
  },
  "arena": {
   "en": "Raven Arena",
   "de": "Rabenarena",
   "es": "Arena del Cuervo",
   "fr": "Arène du corbeau",
   "zh": "乌鸦竞技场"
  },
  "workshop": {
   "en": "Lantern Workshop",
   "de": "Laternenwerkstatt",
   "es": "Taller de Faroles",
   "fr": "Atelier des lanternes",
   "zh": "灯笼工坊"
  },
  "shop": {
   "en": "Candle Market",
   "de": "Kerzenmarkt",
   "es": "Mercado de Velas",
   "fr": "Marché aux bougies",
   "zh": "蜡烛市场"
  },
  "locks": {
   "en": "Hall of Four Seals",
   "de": "Halle der vier Siegel",
   "es": "Sala de los Cuatro Sellos",
   "fr": "Salle des quatre sceaux",
   "zh": "四印大厅"
  },
  "salvage": {
   "en": "Keeper’s House",
   "de": "Wächterhaus",
   "es": "Casa del Guardián",
   "fr": "Maison du gardien",
   "zh": "守卫之家"
  }
 },
 "metallo": {
  "landmark": {
   "en": "Dock Freight Terminal",
   "de": "Hafen-Frachtterminal",
   "es": "Terminal de Carga del Puerto",
   "fr": "Terminal de fret du port",
   "zh": "港口货运站"
  },
  "production": {
   "en": "Dock Foundry",
   "de": "Hafengießerei",
   "es": "Fundición del Puerto",
   "fr": "Fonderie du port",
   "zh": "船坞铸造厂"
  },
  "arena": {
   "en": "Steel Wings Arena",
   "de": "Arena der Stahlflügel",
   "es": "Arena de Alas de Acero",
   "fr": "Arène des ailes d’acier",
   "zh": "钢翼竞技场"
  },
  "workshop": {
   "en": "Crown Workshop",
   "de": "Kronenwerkstatt",
   "es": "Taller de la Corona",
   "fr": "Atelier de la couronne",
   "zh": "王冠工坊"
  },
  "shop": {
   "en": "Sheet Metal Market",
   "de": "Blechmarkt",
   "es": "Mercado de Chapas",
   "fr": "Marché des tôles",
   "zh": "金属板市场"
  },
  "locks": {
   "en": "Alloy Vault",
   "de": "Legierungstresor",
   "es": "Cámara de Aleaciones",
   "fr": "Coffre des alliages",
   "zh": "合金金库"
  },
  "salvage": {
   "en": "Scrapyard",
   "de": "Schrottplatz",
   "es": "Desguace",
   "fr": "Ferraillerie",
   "zh": "废料场"
  }
 },
 "ghiaccio": {
  "landmark": {
   "en": "Prism Lookout",
   "de": "Prismenaussicht",
   "es": "Mirador del Prisma",
   "fr": "Belvédère du prisme",
   "zh": "棱镜观景台"
  },
  "production": {
   "en": "Thaw Plant",
   "de": "Tauwerk",
   "es": "Central del Deshielo",
   "fr": "Centrale du dégel",
   "zh": "融冰发电站"
  },
  "arena": {
   "en": "Frost Blades Arena",
   "de": "Frostklingenarena",
   "es": "Arena de Hojas de Escarcha",
   "fr": "Arène des lames de givre",
   "zh": "霜刃竞技场"
  },
  "workshop": {
   "en": "Winch Workshop",
   "de": "Windenwerkstatt",
   "es": "Taller del Cabrestante",
   "fr": "Atelier du treuil",
   "zh": "绞盘工坊"
  },
  "shop": {
   "en": "Amber Tent Market",
   "de": "Bernsteinzeltmarkt",
   "es": "Mercado de Tiendas de Ámbar",
   "fr": "Marché des tentes d’ambre",
   "zh": "琥珀帐篷市场"
  },
  "locks": {
   "en": "Permafrost Vault",
   "de": "Permafrosttresor",
   "es": "Caja fuerte del Permafrost",
   "fr": "Coffre du pergélisol",
   "zh": "冻土金库"
  },
  "salvage": {
   "en": "Turbine Depot",
   "de": "Turbinenlager",
   "es": "Depósito de Turbinas",
   "fr": "Dépôt des turbines",
   "zh": "涡轮仓库"
  }
 },
 "vento": {
  "landmark": {
   "en": "Aeolian Harp Lookout",
   "de": "Windharfenblick",
   "es": "Mirador de las Arpas Eólicas",
   "fr": "Belvédère des harpes éoliennes",
   "zh": "风琴观景台"
  },
  "production": {
   "en": "Seven Sails Plant",
   "de": "Sieben-Segel-Kraftwerk",
   "es": "Central de las Siete Velas",
   "fr": "Centrale des sept voiles",
   "zh": "七帆发电站"
  },
  "arena": {
   "en": "Gale Arena",
   "de": "Strömungsarena",
   "es": "Arena de las Corrientes",
   "fr": "Arène des courants",
   "zh": "气流竞技场"
  },
  "workshop": {
   "en": "Rotor Workshop",
   "de": "Rotorwerkstatt",
   "es": "Taller de Rotores",
   "fr": "Atelier des rotors",
   "zh": "转子工坊"
  },
  "shop": {
   "en": "High Tent Market",
   "de": "Hochzeltmarkt",
   "es": "Mercado de Tiendas Altas",
   "fr": "Marché des hautes tentes",
   "zh": "高帐篷市场"
  },
  "locks": {
   "en": "Compass Rose Chamber",
   "de": "Windrosenkammer",
   "es": "Cámara de la Rosa de los Vientos",
   "fr": "Chambre de la rose des vents",
   "zh": "罗盘室"
  },
  "salvage": {
   "en": "Blade Depot",
   "de": "Flügellager",
   "es": "Depósito de Aspas",
   "fr": "Dépôt des pales",
   "zh": "叶片仓库"
  }
 },
 "fuoco": {
  "landmark": {
   "en": "Seven Flames Brazier",
   "de": "Feuerschale der sieben Flammen",
   "es": "Brasero de las Siete Llamas",
   "fr": "Brasier des sept flammes",
   "zh": "七焰火盆"
  },
  "production": {
   "en": "Ember Plant",
   "de": "Glutkraftwerk",
   "es": "Central de las Brasas",
   "fr": "Centrale des braises",
   "zh": "余烬发电站"
  },
  "arena": {
   "en": "Colossus Arena",
   "de": "Kolossarena",
   "es": "Arena del Coloso",
   "fr": "Arène du colosse",
   "zh": "巨像竞技场"
  },
  "workshop": {
   "en": "Red Hammer Workshop",
   "de": "Rothammerwerkstatt",
   "es": "Taller del Martillo Rojo",
   "fr": "Atelier du marteau rouge",
   "zh": "红锤工坊"
  },
  "shop": {
   "en": "Copper Tent Market",
   "de": "Kupferzeltmarkt",
   "es": "Mercado de Tiendas de Cobre",
   "fr": "Marché des tentes cuivrées",
   "zh": "铜帐篷市场"
  },
  "locks": {
   "en": "Copper Disc Chamber",
   "de": "Kupferscheibenkammer",
   "es": "Cámara de Discos de Cobre",
   "fr": "Chambre des disques de cuivre",
   "zh": "铜盘室"
  },
  "salvage": {
   "en": "Scorched Arch Yard",
   "de": "Brandbogenbaustelle",
   "es": "Obra de los Arcos Quemados",
   "fr": "Chantier des arches brûlées",
   "zh": "焦拱工地"
  }
 },
 "gravita": {
  "landmark": {
   "en": "Two Skies Pendulum",
   "de": "Pendel der zwei Himmel",
   "es": "Péndulo de los Dos Cielos",
   "fr": "Pendule des deux ciels",
   "zh": "双天钟摆"
  },
  "production": {
   "en": "Counterweight Plant",
   "de": "Gegengewichtskraftwerk",
   "es": "Central de Contrapesos",
   "fr": "Centrale des contrepoids",
   "zh": "配重发电站"
  },
  "arena": {
   "en": "Nadir Arena",
   "de": "Nadirarena",
   "es": "Arena del Nadir",
   "fr": "Arène du nadir",
   "zh": "天底竞技场"
  },
  "workshop": {
   "en": "Trim Workshop",
   "de": "Trimmwerkstatt",
   "es": "Taller de Ajuste",
   "fr": "Atelier de réglage",
   "zh": "调校工坊"
  },
  "shop": {
   "en": "Vault Market",
   "de": "Gewölbemarkt",
   "es": "Mercado de las Bóvedas",
   "fr": "Marché des voûtes",
   "zh": "穹顶市场"
  },
  "locks": {
   "en": "Block Safe",
   "de": "Blocktresor",
   "es": "Caja fuerte de bloques",
   "fr": "Coffre à blocs",
   "zh": "方块保险箱"
  },
  "salvage": {
   "en": "Drifting Mass Yard",
   "de": "Bauplatz der Wandermassen",
   "es": "Obra de las Masas Errantes",
   "fr": "Chantier des masses errantes",
   "zh": "漂移物工地"
  }
 },
 "terra": {
  "landmark": {
   "en": "Black Vein Tunnels",
   "de": "Schwarzaderstollen",
   "es": "Galerías de la Veta Negra",
   "fr": "Galeries de la veine noire",
   "zh": "黑脉矿道"
  },
  "production": {
   "en": "Underground Plant",
   "de": "Unterirdisches Kraftwerk",
   "es": "Central Subterránea",
   "fr": "Centrale souterraine",
   "zh": "地下发电站"
  },
  "arena": {
   "en": "Terrace Arena",
   "de": "Terrassenarena",
   "es": "Arena de los Bancales",
   "fr": "Arène des gradins",
   "zh": "阶地竞技场"
  },
  "workshop": {
   "en": "Basalt Sawmill",
   "de": "Basaltsägewerk",
   "es": "Serrería de Basalto",
   "fr": "Scierie du basalte",
   "zh": "玄武岩锯厂"
  },
  "shop": {
   "en": "Quarry Market",
   "de": "Steinbrechermarkt",
   "es": "Mercado de los Canteros",
   "fr": "Marché des carriers",
   "zh": "采石市场"
  },
  "locks": {
   "en": "Fault Vault",
   "de": "Verwerfungstresor",
   "es": "Caja fuerte de la Falla",
   "fr": "Coffre de la faille",
   "zh": "断层金库"
  },
  "salvage": {
   "en": "Recovery Shaft",
   "de": "Bergungsschacht",
   "es": "Pozo de Recuperación",
   "fr": "Puits de récupération",
   "zh": "回收井"
  }
 }
};
const messages={
 "it": {
  "info": "Info",
  "enter": "Entra",
  "inspect": "Ispeziona",
  "restore": "Restaura",
  "upgrade": "Migliora",
  "close": "Chiudi",
  "level": "Livello",
  "credits": "crediti",
  "boss": "Restauro dopo il boss",
  "locked": "Ingresso dopo 9 vittorie",
  "done": "Restaurato",
  "ruin": "In rovina",
  "consume": "Usa 5 energia",
  "rebuild": "Ricostruisci",
  "energy": "Energia",
  "low": "Scorte insufficienti",
  "complete": "Operazione completata",
  "test": "Prova",
  "free": "Spazio libero",
  "full": "pieno",
  "reconstruction": "Ricostruzione",
  "current": "Attuale",
  "pending": "Da sbloccare",
  "available": "Disponibile",
  "provisional": "Valori provvisori",
  "production": "Produzione",
  "levels": "Livelli",
  "resources": "Risorse",
  "need": "Servono crediti",
  "after": "Dopo il boss"
 },
 "en": {
  "info": "Info",
  "enter": "Enter",
  "inspect": "Inspect",
  "restore": "Restore",
  "upgrade": "Upgrade",
  "close": "Close",
  "level": "Level",
  "credits": "credits",
  "boss": "Restore after defeating the boss",
  "locked": "Win 9 encounters to enter",
  "done": "Restored",
  "ruin": "Ruins",
  "consume": "Use 5 energy",
  "rebuild": "Rebuild",
  "energy": "Energy",
  "low": "Insufficient resources",
  "complete": "Completed",
  "test": "Test",
  "free": "Free space",
  "full": "full",
  "reconstruction": "Reconstruction",
  "current": "Current",
  "pending": "Locked",
  "available": "Available",
  "provisional": "Provisional values",
  "production": "Production",
  "levels": "Levels",
  "resources": "Resources",
  "need": "Credits required",
  "after": "After the boss"
 },
 "de": {
  "info": "Info",
  "enter": "Betreten",
  "inspect": "Ansehen",
  "restore": "Reparieren",
  "upgrade": "Ausbauen",
  "close": "Schließen",
  "level": "Stufe",
  "credits": "Credits",
  "boss": "Reparatur nach dem Boss-Sieg",
  "locked": "Eintritt nach 9 Siegen",
  "done": "Repariert",
  "ruin": "Ruine",
  "consume": "5 Energie nutzen",
  "rebuild": "Aufbauen",
  "energy": "Energie",
  "low": "Zu wenig Ressourcen",
  "complete": "Abgeschlossen",
  "test": "Test",
  "free": "Freier Platz",
  "full": "voll",
  "reconstruction": "Wiederaufbau",
  "current": "Aktuell",
  "pending": "Gesperrt",
  "available": "Verfügbar",
  "provisional": "Vorläufige Werte",
  "production": "Produktion",
  "levels": "Stufen",
  "resources": "Ressourcen",
  "need": "Credits nötig",
  "after": "Nach dem Boss"
 },
 "es": {
  "info": "Info",
  "enter": "Entrar",
  "inspect": "Examinar",
  "restore": "Restaurar",
  "upgrade": "Mejorar",
  "close": "Cerrar",
  "level": "Nivel",
  "credits": "créditos",
  "boss": "Restaura al vencer al jefe",
  "locked": "Gana 9 encuentros para entrar",
  "done": "Restaurado",
  "ruin": "En ruinas",
  "consume": "Usar 5 energía",
  "rebuild": "Reconstruir",
  "energy": "Energía",
  "low": "Recursos insuficientes",
  "complete": "Completado",
  "test": "Prueba",
  "free": "Espacio libre",
  "full": "lleno",
  "reconstruction": "Reconstrucción",
  "current": "Actual",
  "pending": "Bloqueado",
  "available": "Disponible",
  "provisional": "Valores provisionales",
  "production": "Producción",
  "levels": "Niveles",
  "resources": "Recursos",
  "need": "Faltan créditos",
  "after": "Tras el jefe"
 },
 "fr": {
  "info": "Infos",
  "enter": "Entrer",
  "inspect": "Examiner",
  "restore": "Restaurer",
  "upgrade": "Améliorer",
  "close": "Fermer",
  "level": "Niveau",
  "credits": "crédits",
  "boss": "Restauration après le boss",
  "locked": "9 victoires pour entrer",
  "done": "Restauré",
  "ruin": "En ruine",
  "consume": "Utiliser 5 énergies",
  "rebuild": "Rebâtir",
  "energy": "Énergie",
  "low": "Ressources insuffisantes",
  "complete": "Terminé",
  "test": "Test",
  "free": "Place libre",
  "full": "plein",
  "reconstruction": "Reconstruction",
  "current": "Actuel",
  "pending": "Verrouillé",
  "available": "Disponible",
  "provisional": "Valeurs provisoires",
  "production": "Production",
  "levels": "Niveaux",
  "resources": "Ressources",
  "need": "Crédits requis",
  "after": "Après le boss"
 },
 "zh": {
  "info": "详情",
  "enter": "进入",
  "inspect": "查看",
  "restore": "修复",
  "upgrade": "升级",
  "close": "关闭",
  "level": "等级",
  "credits": "信用点",
  "boss": "击败首领后可修复",
  "locked": "获胜9次后可进入",
  "done": "已修复",
  "ruin": "废墟",
  "consume": "消耗5能量",
  "rebuild": "重建",
  "energy": "能量",
  "low": "资源不足",
  "complete": "已完成",
  "test": "测试",
  "free": "剩余空间",
  "full": "已满",
  "reconstruction": "重建",
  "current": "当前",
  "pending": "未解锁",
  "available": "可用",
  "provisional": "暂定数值",
  "production": "生产",
  "levels": "等级",
  "resources": "资源",
  "need": "需要信用点",
  "after": "击败首领后"
 }
};
const key=new URLSearchParams(location.search).get('lang')||'it';
let lang=Object.hasOwn(messages,key)?key:'it';
const t={...messages[lang]};
const approvedIT={luce:{locks:'Camera dei Quattro Riflessi',salvage:'Sala delle Scelte'},ombra:{locks:'Sala dei Quattro Suggelli'}};const name=(city,id,fallback)=>lang==='it'?(approvedIT[city]?.[id]||fallback):(names[city]?.[id]?.[lang]||fallback);
function panel(app,plate,refresh){
 const host=document.createElement('div');
 host.hidden=true;
 host.lang=lang;
 app.append(host);
 host.addEventListener('click',e=>e.stopPropagation());
 const tag=document.createElement('span');
 tag.dataset.r116CityTag='';tag.setAttribute('aria-hidden','true');
 tag.style.cssText='position:fixed;z-index:120;pointer-events:none;max-width:min(220px,52vw);text-align:center;font:bold 13px/16px Georgia,serif;background:#071c24e6;color:#ffe7ae;border:1px solid #d7b878;border-radius:12px;padding:2px 9px';
 tag.hidden=true;
 app.append(tag);
 const style=document.createElement('style');
 style.textContent=`
 #app #azioni-pannello[data-jade="summary"]{display:none!important}
 #app #azioni-pannello[data-jade="detail"]:not([hidden]){position:fixed!important;top:auto!important;left:50%!important;right:auto!important;bottom:125px!important;transform:translateX(-50%)!important;max-height:calc(100dvh - 198px)!important;max-width:94vw!important;width:min(390px,92vw)!important;overflow:auto!important;z-index:900!important}
 #app #azioni-pannello[data-jade]::after,#app #azioni-pannello[data-jade]::before{display:none!important}
 #app #azioni-pannello[data-jade] #stato-azioni{display:none!important}
 #app #azioni-pannello[data-jade] #descrizione{display:block!important}
 `;
 app.append(style);
 let frame,active,controls,signature;
 const root=Jade.create(host,b=>{
  if(b===info){
   Jade.notice(root);
   const open=plate.dataset.jade!=='detail';
   plate.dataset.jade=open?'detail':'summary';
   info.setAttribute('aria-expanded',String(open));
   return;
  }
  const item=b===enter?controls.entry:controls.upgrade;
  if(!item||item.disabled){
   Jade.notice(root,b===enter?controls.entryNote:controls.upgradeNote);
   return;
  }
  Jade.notice(root);
  item.fire();
 });
 const q=s=>root.querySelector(s),bar=q('.bar'),info=q('.info'),enter=q('.enter'),up=q('.up'),close=q('.close');
 bar.classList.add('city');
 info.querySelector('i').textContent=t.info;
 close.title=t.close;close.setAttribute('aria-label',t.close);
 window.addEventListener('message',event=>{
  if(event.source!==parent||event.origin!==location.origin||event.data?.type!=='campagna2040:lingua')return;
  const next=event.data.locale;
  if(!Object.hasOwn(messages,next)||next===lang)return;
  lang=next;
  Object.assign(t,messages[lang]);
  host.lang=plate.lang=lang;
  info.querySelector('i').textContent=t.info;
  close.title=t.close;close.setAttribute('aria-label',t.close);
  refresh();
 });
 const heading=q('h2');
 heading.tabIndex=-1;
 function hide(){
  host.actionVersion=(host.actionVersion||0)+1;
  cancelAnimationFrame(frame);
  Jade.notice(root);
  host.hidden=tag.hidden=true;
  delete plate.dataset.jade;
  active=null;
 }
 function show({city,id,label,node,status,description,buttons,level,exit,summary,restored,entryNote,busy=false,depositAllAtMax=false,centralStyle=false}){
  const title=name(city,id,label);
  // Ordinary structures have a single restoration. Plants use the economy register.
  const luceBuilding=(centralStyle||city==="luce")&&id==="production";
  const cap=level==null?1:CampagnaEconomia.maxLevel;
  const current=level==null?Number(restored):level;
  const atMax=luceBuilding?depositAllAtMax:current>=cap;
  const next=JSON.stringify([lang,id,current,depositAllAtMax,buttons.map(({kind,cost,disabled,caption})=>[kind,cost,!!disabled,caption])]);
  if(signature!==next){
   host.actionVersion=(host.actionVersion||0)+1;
   Jade.notice(root);
  }
  signature=next;
  const same=active===id;
  active=id;
  host.hidden=tag.hidden=false;
  if(!same)plate.dataset.jade='summary';
  info.setAttribute('aria-expanded',String(plate.dataset.jade==='detail'));
  heading.textContent=luceBuilding?(busy?title+' · Ricostruzione in corso':title):title+' · '+t.level+' '+current+'/'+cap;
  tag.textContent=title;
  const lines=[status];
  for(const b of buttons)if(b.cost!=null)lines.push(t[b.kind]+' · '+b.cost+' '+t.credits);
  q('.note').textContent=lines.filter(Boolean).join(' · ');
  {
   plate.lang=lang;
   const [caption,titleNode,desc]=['#categoria-azioni,#categoria','#titolo-azioni,#titolo','#descrizione-azioni,#descrizione'].map(s=>plate.querySelector(s));
   if(lang!=='it'){
    caption.textContent=summary;
    titleNode.textContent=heading.textContent;
    desc.textContent=description||lines.filter(Boolean).join(' · ')||summary;
   }
   for(const list of plate.querySelectorAll('.livelli-centrale,#livelli-centrale')){
    list.setAttribute('aria-label',t.levels);
    [...list.children].forEach((li,i)=>{
     li.firstElementChild.textContent=t.level+' '+(i+1);
     const sub=li.querySelector('span');if(sub)sub.textContent=t.reconstruction;
    });
   }
   for(const box of plate.querySelectorAll('.risorse-centrale,#risorse-centrale')){
    box.setAttribute('aria-label',t.resources);
    box.querySelectorAll('dt,.risorse-centrale strong').forEach((item,i)=>item.textContent=i?t.energy:t.credits);
    const note=box.querySelector('small,p');if(note)note.textContent=t.provisional;
   }
  }
  const words=Jade.words(lang);
  const entry=buttons.find(b=>b.kind==='enter'||b.kind==='inspect');
  const upgrade=atMax?null:buttons.find(b=>['restore','rebuild','upgrade'].includes(b.kind));
  controls={entry,upgrade,entryNote:entryNote||status||words.noInterior,
   upgradeNote:atMax?words.reached:upgrade?.disabled?t.low:t.boss};
  close.onclick=exit;
  enter.hidden=!entry;up.hidden=(luceBuilding&&!upgrade&&!depositAllAtMax)||(entry?.caption==='Sfida il boss'&&!upgrade);up.disabled=luceBuilding&&depositAllAtMax;
  for(const control of [enter,up])control.style.setProperty('display',control.hidden?'none':'',control.hidden?'important':'');
  if(busy)bar.setAttribute('aria-busy','true');else bar.removeAttribute('aria-busy');
  const right=atMax?words.max:(upgrade?.caption||t.upgrade);
  enter.querySelector('b').textContent=entry?.caption||t.enter;
  enter.setAttribute('aria-label',entry?.caption||t.enter);
  up.querySelector('i').textContent=right;
  up.setAttribute('aria-label',right+(upgrade?.cost==null?'':' · '+upgrade.cost+' '+t.credits));
  cancelAnimationFrame(frame);
  function position(){
   if(plate.hidden||!node.isConnected){hide();return;}
   const r=node.getBoundingClientRect(),w=tag.offsetWidth,h=tag.offsetHeight;
   const left=Math.max(4,Math.min(innerWidth-w-4,r.left+(r.width-w)/2));
   let top=Math.max(3,r.top-h-3);
   const hud=app.querySelector('#apri-sfidanti,#apri-registro');
   if(hud){
    const box=hud.getBoundingClientRect();
    if(left<box.right&&left+w>box.left&&top<box.bottom&&top+h>box.top)top=box.bottom+2;
   }
   // Actual player HUD is rendered by the parent app, not this city.
   // Translate only the intersecting tooltip; building and bottom dock stay.
   try{
    if(parent!==window&&window.frameElement){
     const f=window.frameElement,fr=f.getBoundingClientRect(),sx=fr.width/f.offsetWidth||1,sy=fr.height/f.offsetHeight||1;
     const dx=fr.left+f.clientLeft*sx,dy=fr.top+f.clientTop*sy;
     const obstacles=[...parent.document.querySelectorAll('.pull-home-hud .helios-thread,.pull-grip[aria-expanded]')].filter(n=>{
      const b=n.getBoundingClientRect(),cs=parent.getComputedStyle(n);
      return b.width>0&&b.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&!n.closest('[hidden],[inert],[aria-hidden=true]');
     }).map(n=>{const b=n.getBoundingClientRect();return{left:(b.left-dx)/sx,right:(b.right-dx)/sx,top:(b.top-dy)/sy,bottom:(b.bottom-dy)/sy};}).sort((a,b)=>a.top-b.top);
     for(const box of obstacles)if(left<box.right+3&&left+w>box.left-3&&top<box.bottom+3&&top+h>box.top-3)top=Math.max(top,box.bottom+6);
    }
   }catch{}
   const pos='translate('+Math.round(left)+'px,'+Math.round(top)+'px)';
   if(tag.style.transform!==pos)tag.style.transform=pos;
   frame=requestAnimationFrame(position);
  }
  tag.style.left=tag.style.top='0';
  position();
 }
 return {show,hide,focus:()=>heading.focus({preventScroll:true}),notice:msg=>{const note=q('.note');note.textContent=msg+' · '+note.textContent;}};
}
window.CityJade={panel,name,t,get lang(){return lang;}};
})();
