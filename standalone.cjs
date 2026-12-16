/* Build a self-contained offline copy from exactly the same assets and scripts as the GitHub demo. */
const fs=require('node:fs');
const {join}=require('node:path');
const src=__dirname, out=process.argv[2]||join(src,'Citta-Fulmine-parte-alta.html');
const read=f=>fs.readFileSync(join(src,f),'utf8');
const art={};for(const name of fs.readdirSync(join(src,'art'))){
 if(['base.webp','panorama.webp','panorama-restauri.webp','biblioteca-helios.webp','base-tempesta.webp','veduta-tempesta.webp'].includes(name))continue;
 art[name]='data:image/webp;base64,'+fs.readFileSync(join(src,'art',name)).toString('base64');
}
const css=read('stile.css').replace("url('./art/base-terrazza.webp')",'none').replace("url('./art/sala-serrature.webp')",'none');
const appStyle='<style>'+css+'</style><style id="offline-assets"></style>';
const js='<script>globalThis.__SIX_ART__='+JSON.stringify(art)+';for(const img of document.querySelectorAll("img[data-local]")) img.src=globalThis.__SIX_ART__[img.dataset.local];const assets=__SIX_ART__;document.getElementById("offline-assets").textContent=\u0060:root{--base-url:url(${assets["base-terrazza.webp"]});--camera-url:url(${assets["sala-serrature.webp"]})}\u0060;</script>'+['regole.js','restauri.js','prova.js'].map(n=>'<script>'+read(n)+'</script>').join('');
const html=read('index.html').replace('<link rel="stylesheet" href="./stile.css">',appStyle).replace(/src="\.\/art\/([a-z0-9-]+\.webp)"/g,'data-local="$1"').replace(/<script src="\.\/regole\.js".*<\/body>/,js+'</body>');
if(/<script src=/.test(html))throw Error('script non incorporato');
fs.writeFileSync(out,html);
