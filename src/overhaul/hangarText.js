const copy={
 it:['Zaino','Assetto','Risorse','Madre attiva','Riserva','Supporto','Postazione vuota','Sostituisci','Ripara','Distrutta','In riparazione','Riparazioni','Costo da definire','Gratis','Aggiungi riserva','Rimuovi','Attiva','Nessuna alternativa disponibile','Slot Madri','Slot mazzi','Prossima unità','Comune','Rara','Epica','Leggendaria'],
 en:['Backpack','Loadout','Resources','Active Mother','Reserve','Support','Empty bay','Replace','Repair','Destroyed','Repairing','Repairs','Price pending','Free','Add reserve','Remove','Activate','No replacements available','Mother slots','Deck slots','Next unit','Common','Rare','Epic','Legendary'],
 de:['Rucksack','Ausrüstung','Ressourcen','Aktive Mutter','Reserve','Unterstützung','Leerer Platz','Ersetzen','Reparieren','Zerstört','In Reparatur','Reparaturen','Preis noch offen','Kostenlos','Reserve hinzufügen','Entfernen','Aktivieren','Kein Ersatz verfügbar','Mutterplätze','Deckplätze','Nächste Einheit','Gewöhnlich','Selten','Episch','Legendär'],
 es:['Mochila','Equipamiento','Recursos','Madre activa','Reserva','Apoyo','Puesto vacío','Sustituir','Reparar','Destruida','En reparación','Reparaciones','Precio por definir','Gratis','Añadir reserva','Quitar','Activar','Sin reemplazos disponibles','Espacios de Madres','Espacios de mazos','Siguiente unidad','Común','Rara','Épica','Legendaria'],
 fr:['Sac','Équipement','Ressources','Mère active','Réserve','Soutien','Emplacement vide','Remplacer','Réparer','Détruite','En réparation','Réparations','Tarif à définir','Gratuit','Ajouter en réserve','Retirer','Activer','Aucun remplacement disponible','Places de Mères','Places de decks','Prochaine unité','Commune','Rare','Épique','Légendaire'],
 zh:['背包','配置','资源','出战母机','备用','支援','空位','替换','修理','已损毁','修理中','修理次数','价格待定','免费','添加备用母机','移除','启用','没有可用替代机','母机栏位','牌组栏位','下次恢复','普通','稀有','史诗','传说']
};
export function hangarText(locale){
 const [bag,loadout,resources,active,reserve,support,empty,replace,repair,destroyed,working,units,pending,free,add,remove,activate,none,motherSlots,deckSlots,next,Comune,Rara,Epica,Leggendaria]=copy[locale]||copy.it;
 const currency=({it:'Valuta speciale',en:'Special currency',de:'Sonderwährung',es:'Moneda especial',fr:'Monnaie spéciale',zh:'特殊货币'})[locale]||'Valuta speciale';
 return {currency,bag,loadout,resources,active,reserve,support,empty,replace,repair,destroyed,working,units,pending,free,add,remove,activate,none,motherSlots,deckSlots,next,Comune,Rara,Epica,Leggendaria};
}
