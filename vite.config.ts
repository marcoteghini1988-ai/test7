import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';
const assetRoot='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/bf05f607ce33cf2d8d778790807151be0399a96e/public/assets';
export default defineConfig({
  plugins:[{name:'review-remote-art', enforce:'pre',transform(code,id){
    if(!id.includes('/src/')||!(/\.(?:css|jsx?|tsx?)$/.test(id)))return;
    return code.replace(/(["'\x60])\/assets(?=\/|["'\x60])/g,(_m,q)=>q+assetRoot).replace(/url\(\/assets\//g,'url('+assetRoot+'/');
  }}, react()],
  define:{'import.meta.env.VITE_ASSET_ROOT':JSON.stringify(assetRoot)},
  server:{host:'0.0.0.0',allowedHosts:true}
});
