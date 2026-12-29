"""Generate a production loader only for exact final city pairs with native QA GO.
Base is R176/Fuoco official stage27; pre-existing Vento mother allowance preserved.
"""
from pathlib import Path
import sys
D=Path(__file__).parent
go=set(sys.argv[1:])
assert go<=set('fuoco vento gravita ombra ghiaccio metallo terra fulmine acqua luce'.split())
go|={'fuoco','vento'}
s=(D/'crew-fuoco-only.mjs').read_text()
f=(D.parent/'r178-workshop-tech-jackets/crew.final-candidate.mjs').read_text()
old="const refinedHD=city==='fuoco'||(city==='vento'&&side==='mother');"
assert old in s
both=sorted(go & {'fuoco','gravita','ombra','ghiaccio'})
mother=sorted(go & {'vento','metallo','terra'})
support=sorted(go & {'fulmine'})
arr=lambda vals:'['+','.join("'"+v+"'" for v in vals)+']'
expr=f"{arr(both)}.includes(city)||({arr(mother)}.includes(city)&&side==='mother')"+(f"||({arr(support)}.includes(city)&&side==='support')" if support else '')
s=s.replace(old,"const refinedHD="+expr+";")
# copy only special city's matching entire loader if GO; fallback remains byte-exact otherwise
for city in ['luce','acqua']:
 if city not in go:continue
 a=s.index(f'async function {city}');a1=s.index('\n}',a)+2
 b=f.index(f'async function {city}');b1=f.index('\n}',b)+2
 s=s[:a]+f[b:b1]+s[a1:]
p=D/('crew-guarded-'+ '-'.join(sorted(go))+'.mjs');p.write_text(s)
print(p)
