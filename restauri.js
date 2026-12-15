/* Copper terminals and electrical traces belong to the structures, not the HUD.
   Coordinates match each transparent building plate. */
(() => {
  const N='http://www.w3.org/2000/svg';
  const fittings={
    torre:[500,457,'M216 64L216 -52M197 -30L216 -49L233 -31M189 -16L243 -16M199 4L233 4M216 58L247 70L247 106','M216 -46L213 -24L224 -22L214 -11L217 7M215 -28L194 -22L183 -10M218 -18L237 -11L243 0M217 22V54'],
    hangar:[500,267,'M98 43L98 186M98 190L126 190M373 64L373 183M373 183L339 183M149 147H338M85 95H114M85 113H114M85 131H114M360 100H387M360 118H387M360 136H387','M99 62L99 181L117 182M374 72L374 173L351 173M170 148H322M89 95H109M89 113H109M89 131H109M363 100H384M363 118H384M363 136H384'],
    shop:[500,200,'M94 61L362 57L373 69L373 85L97 88Z','M102 68L363 65M233 66L226 74L236 75L229 85M107 82L217 80M244 79L360 77'],
    serrature:[500,333,'M222 108L279 108M210 108H223M244 108H256M278 108H291M163 120L146 140V211M338 121L353 138V212','M210 108H223M244 108H256M278 108H291M148 156V204M352 156V204'],
    arena:[500,250,'M30 98Q64 114 159 118T333 114Q433 108 467 92M311 18L311 97M279 52L279 99','M31 97Q61 113 155 116T331 113Q431 106 466 92M308 38L294 48L303 53L284 63L293 69L277 78'],
    recupero:[500,333,'M221 171H280V209H221ZM97 158L399 148L421 160V217','M261 177L246 189L256 191L244 203M126 156L215 154M284 152L380 149']
  };
  globalThis.FulmineRestauri={decora(id){
    const svg=document.createElementNS(N,'svg'),[w,h,rame,energia]=fittings[id];
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    svg.setAttribute('aria-hidden','true');
    const groups=[['isolante',rame],['terminale',rame],['bagliore-elettrico',energia],['impulso',energia]];
    for (const [kind,d] of groups) {
      const p=document.createElementNS(N,'path');p.setAttribute('class',kind);p.setAttribute('d',d);svg.append(p);
    }
    return svg;
  }};
})();
