const voices={
  'flint-cluster':['grains',12,175,2360,.18], 'magnetite-pile':['ram',2,58,710,.52],
  'strata-shell':['plates',5,125,1050,.24], 'sirio-crystals':['crystals',8,480,2910,.35],
  'seismic-fault':['rumble',10,46,410,.68], 'silica-storm':['wind',3,146,2120,.41],
  'tectonic-boulder':['roll',6,65,600,.58], 'fragment-collector':['ratchet',11,202,1520,.25],
  'stratal-clamp':['press',4,99,870,.38], 'quartz-fault-loom':['chime',9,616,3170,.54]
};
export function synthesizeEarthSound(profile,stage=1,rate=22050){
  const voice=voices[profile.kind];if(!voice)return;
  const [mode,hits,low,high,tail]=voice,hit=profile.flightMs/1000,duration=hit+profile.impactMs/1000;
  const out=new Float32Array(Math.ceil(duration*rate)),heavy=['ram','rumble','roll','press'].includes(mode);
  const crystalline=['crystals','chime'].includes(mode),count=hits+profile.tier;
  let seed=18377+high,lowNoise=0,lastNoise=0;
  for(let i=0;i<out.length;i++){
    const t=i/rate,u=Math.min(1,t/hit),after=t-hit;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const random=seed/2147483648-1;lowNoise+=(heavy?.045:.19)*(random-lowNoise);
    const grain=mode==='wind'?random*.58+lowNoise*.42:heavy?lowNoise:random-lastNoise*.58;lastNoise=random;
    const pulse=((u*count+.17)%1),motion=mode==='wind'?.65+.24*Math.cos(t*11):mode==='roll'?.35+.60*(.5+.5*Math.cos(t*24))**2:Math.exp(-pulse*8);
    const rise=Math.sin(Math.PI*u);let sound=after<0?grain*rise*motion*(mode==='wind'?.32:.24):0;
    if(crystalline&&after<0)sound+=Math.sin(t*6.283*low*(1+.05*Math.floor(u*4)))*.085*motion*rise;
    if(heavy&&after<0)sound+=Math.sin(6.283*t*(low*.56+u*5))*.09*rise*motion;
    if(after>=0){
      const bed=(heavy?.45:.24)*Math.sin(6.283*(low*after+2.7*(1-Math.exp(-after*18))));
      sound+=(bed+grain*(heavy?1.1:.38))*Math.exp(-after/(tail*.58));
      if(crystalline)sound+=(Math.sin(6.283*high*after)+.56*Math.sin(6.283*high*1.53*after))*.13*Math.exp(-after/tail);
      if(['roll','grains','ratchet'].includes(mode))sound+=grain*.18*Math.exp(-((after*9.7)%1)*7)*Math.exp(-after/.43);
    }
    out[i]=Math.tanh(sound*Math.min(1,t/.045)*(mode==='rumble'&&stage>1?.76:1)*(1+.05*profile.tier))*Math.min(1,(duration-t)/.03);
  }
  return out;
}
