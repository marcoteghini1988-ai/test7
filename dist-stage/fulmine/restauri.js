/* Copper terminals and electrical traces belong to the structures, not the HUD.
   Coordinates match each transparent building plate. */
(() => {
  const N='http://www.w3.org/2000/svg';
  const fittings={
    torre:[531,1231,'M266 16L262 82M251 66L273 67','M265 22L264 47M255 64L270 65'],
    hangar:[500,325,'M59 106V129M449 106V129','M53 109H67M51 118H69M52 127H68M442 109H456M441 118H457M442 127H456'],
    shop:[500,297,'M47 86V110M457 86V110','M45 70H53M44 76H54M44 82H54M450 70H458M449 76H459M449 82H459'],
    serrature:[500,370,'M222 224H227M277 224H283','M181 204Q197 195 213 204M238 204Q253 195 268 204M294 204Q309 195 324 204M181 246Q197 255 213 246M238 246Q253 255 268 246M294 246Q309 255 324 246'],
    arena:[500,250,'M23 110L35 110M66 126L79 126M421 126L434 126M464 110L476 110','M27 78H29M90 59L103 57M205 53L216 53M397 59L412 61M471 78H473M84 101L96 103M407 103L419 101M67 125L77 126M422 126L432 125M26 112H32M467 112H473'],
    recupero:[500,372,'M235 252H241M278 252H287','M267 235L253 255L262 254L253 270M60 135H68M59 144H68M59 152H68M444 152H452M444 160H452M444 167H452']
  };
  /* Finishes in the stone and copper language of Fulmine, not floating signs. */
  const finiture={
    torre:['M108 152L181 133M236 134L360 138M120 159L177 145M105 150L104 169M128 145L127 162M153 138L152 157M180 133L179 152M237 136L237 151M267 138L267 153M297 139L297 153M327 140L327 154M357 141L357 156','M237 280H349M237 285H349M130 218L120 239L131 241L119 256'],
    hangar:['M32 65L81 54M33 72L80 62M417 85L471 106M417 94L471 114M417 103L471 122M153 90L229 101L316 80M115 69L120 106M392 80L390 129','M144 140H160m12 0h16m117 0h16m12 0h15'],
    shop:['M90 62L371 60M101 90L365 87M18 127L56 132M18 136L56 140M16 146L55 148M420 145L473 136M121 98L354 97','M132 100h6m20 0h6m20 0h6m20 0h6m20 0h6m20 0h6m20 0h6m20 0h6m20 0h6'],
    serrature:['M167 121L202 88H296L334 119M164 131L193 105M337 130L311 104M180 145L206 129H291L320 145M210 155a8 8 0 1 1 16 0a8 8 0 1 1-16 0m18 0h13m0 0a8 8 0 1 1 16 0a8 8 0 1 1-16 0m18 0h14m0 0a8 8 0 1 1 16 0a8 8 0 1 1-16 0','M207 177H216m31 0h9m31 0h9'],
    arena:['M71 145L84 141M105 144L116 141M137 143L147 140M371 141L386 142M400 141L416 144M429 143L444 146M165 177H334M163 181H334M215 210L230 201H274L287 210','M165 176H186M316 176H335M210 199H218m14 0h8m14 0h8m14 0h8'],
    recupero:['M91 141L206 139M299 137L397 131M99 143L99 154M132 141L132 153M165 140L165 151M201 139L201 151M313 137L313 148M343 134L343 146M373 133L373 145M401 131L401 143M230 191L250 172L272 191L251 212Z','M252 182L244 191L253 194L246 203']
  };
  globalThis.FulmineRestauri={decora(id){
    const svg=document.createElementNS(N,'svg'),[w,h,rame,energia]=fittings[id];
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    svg.setAttribute('aria-hidden','true');
    const groups=[['isolante',rame],['terminale',rame],['bagliore-elettrico',energia],['impulso',energia]];
    for (const [kind,d] of groups) {
      const p=document.createElementNS(N,'path');p.setAttribute('class',kind);p.setAttribute('d',d);svg.append(p);
    }
    if(id==='serrature')for(const x of [197,253,309]){
      const foro=document.createElementNS(N,'path');foro.setAttribute('class','foro-serratura');
      foro.setAttribute('d',`M${x} 211 a8 8 0 0 1 4.7 14.5 l3.2 12.5 h-15.8 l3.2-12.5 A8 8 0 0 1 ${x} 211 Z`);svg.append(foro);
    }
    return svg;
  },dettaglia(id){
    const svg=document.createElementNS(N,'svg'),[w,h]=fittings[id];
    svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('aria-hidden','true');
    const [profilo,attivo]=finiture[id];
    for(const [kind,d] of [['incisione',profilo],['bordatura',profilo],['spie',attivo]]){
      const p=document.createElementNS(N,'path');p.setAttribute('class',kind);p.setAttribute('d',d);svg.append(p);
    }
    return svg;
  }};
})();
