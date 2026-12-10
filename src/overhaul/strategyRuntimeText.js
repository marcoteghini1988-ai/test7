// Preserve the approved art/frame; only replace the four printed text regions.
export const RUNTIME_STRATEGIES=Object.freeze({'strategy-11':'Rara','strategy-12':'Leggendaria','strategy-14':'Comune','strategy-23':'Rara','strategy-24':'Epica','strategy-26':'Epica','strategy-27':'Rara','strategy-28':'Rara','strategy-29':'Rara','strategy-30':'Comune','strategy-33':'Epica'});
export const isRuntimeStrategy=id=>Object.hasOwn(RUNTIME_STRATEGIES,id);
const templates={Comune:'01',Rara:'02',Epica:'07',Leggendaria:'06'};
const escape=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const wrap=(s,n)=>{const rows=[];let line='';for(const word of String(s||'').split(/\s+/)){if(line&&line.length+word.length+1>n){rows.push(line);line=''}line+=(line?' ':'')+word;}if(line)rows.push(line);return rows;};
export function runtimeStrategySvg(id,words,unique,regions){
 const rarity=RUNTIME_STRATEGIES[id],prefix='runtime-strategy-'+String(unique).replace(/[^a-z0-9_-]/gi,''),clip=prefix+'-text',base='/assets/strategy-cards/strategy-'+templates[rarity]+'-text-base.jpg';
 const title=wrap(words?.name,25),body=wrap(words?.description,44),font=Math.min(105,Math.max(43,Math.floor(780/Math.max(body.length,1)))),titleFont=title.length>1?87:Math.min(108,Math.floor(2100/Math.max(10,words?.name?.length||10)*1.65));
 const lines=(rows,y,step,size)=>rows.map((s,i)=>'<text x="1536" y="'+(y+i*step)+'" font-size="'+size+'">'+escape(s)+'</text>').join('');
 return '<defs><clipPath id="'+clip+'">'+regions.map(r=>'<rect x="'+r.left+'" y="'+r.top+'" width="'+r.width+'" height="'+r.height+'"/>').join('')+'</clipPath></defs><g clip-path="url(#'+clip+')"><image href="'+base+'" x="0" y="0" width="3072" height="4608" preserveAspectRatio="none"/><g fill="#fff5dd" stroke="#110d09" stroke-width="4" paint-order="stroke fill" font-family="Eclissi Vettore, sans-serif" text-anchor="middle" dominant-baseline="middle">'+lines(title,450-(title.length-1)*44,88,titleFont)+lines([words?.category],2925,0,88)+lines(body,3600-(body.length-1)*font*.56,font*1.12,font)+lines([words?.rarity],4250,0,88)+'</g></g>';
}
