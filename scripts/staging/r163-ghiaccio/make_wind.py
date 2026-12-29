#!/usr/bin/env python3
"""Original non-musical glacier wind SFX. Seamless periodic noise sculpted
by broadband air turbulence and independently modulated gust envelopes.
No external recording, melody, rhythm, or protected music used."""
import numpy as np
import wave, subprocess
from pathlib import Path
D=Path(__file__).parent
SR=24000;N=SR*16;t=np.arange(N)/SR;f=np.fft.rfftfreq(N,1/SR)

def band(rng,lo,hi):
 a=rng.normal(size=N);z=np.fft.rfft(a);flt=(1-np.exp(-(f/max(1,lo))**3))*np.exp(-(f/hi)**2);z*=flt/np.sqrt(1+f/max(1,lo));x=np.fft.irfft(z,n=N);return x/(np.std(x)+1e-8)

def build(storm):
 rng=np.random.default_rng(1634 if storm else 1635);w=2*np.pi*t/16
 broad=band(rng,45,590);air=band(rng,280,2300);low=band(rng,27,180);turb=band(rng,110,1050)
 # Periodic irregular gusts, not an audible electronic whistle or pulse.
 gust=(.75+.19*np.sin(w*2+.4)+.09*np.sin(w*3+1.3)+.052*np.sin(w*5+2.3)) if storm else (.67+.17*np.sin(w+.8)+.06*np.sin(w*3+2.1))
 airgust=np.maximum(0,(gust-.65))*2+.28
 mono=(.62*broad+.24*low+.14*turb)*gust+.18*air*airgust
 out=[]
 for n in range(2):
  side=band(rng,57,1200);ch=mono*.91+side*(.10 if storm else .065)*gust
  ch=np.tanh(ch*.46);ch*=((.24 if storm else .052)/(np.sqrt(np.mean(ch**2))+1e-9));out.append(ch)
 mix=np.stack(out,axis=-1);mix=np.clip(mix,-.89,.89);pcm=(mix*32767).astype('<i2')
 name='r163-ghiaccio-bufera' if storm else 'r163-ghiaccio-quiete';tmp=D/(name+'.wav');dest=D/(name+'.ogg');
 with wave.open(str(tmp),'wb') as wv:wv.setnchannels(2);wv.setsampwidth(2);wv.setframerate(SR);wv.writeframes(pcm.tobytes())
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(tmp),'-c:a','libvorbis','-q:a','4',str(dest)],check=True);tmp.unlink();print(name, 'rms',np.sqrt(np.mean(mix**2)),'peak',np.max(np.abs(mix)),'size',dest.stat().st_size)
for storm in (True,False):build(storm)
