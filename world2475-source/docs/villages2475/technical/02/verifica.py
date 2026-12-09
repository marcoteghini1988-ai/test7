import json, math, sys
from pathlib import Path
d=json.loads(Path(sys.argv[1]).read_text())
n=d['nodes']
edges=d['bidirectional_paths']
for e in edges:
    p=e['points']
    assert p[0]==n[e['start']] and p[-1]==n[e['end']]
    assert abs(sum(math.dist(a,b) for a,b in zip(p,p[1:]))-e['length_m'])<0.001
    assert e['width_m']>=1.6
for r in d['buildings']:
    assert r['threshold']==n['soglia_'+r['id']]
for bridge in (False,True):
    for leaf in (False,True):
        opened={None}|({'N00'} if bridge else set())|({'L04'} if leaf else set())
        def reach(start):
            seen={start}
            for _ in n:
                for e in edges:
                    ends={e['start'],e['end']}
                    if e['gate'] in opened and seen & ends: seen.update(ends)
            return seen
        seen=reach('ingresso')
        assert ('arena' in seen)==bridge and ('osservatorio' in seen)==leaf
        assert {'argano','foglie','porta','soglia_officina','soglia_bottega','soglia_argano'}<=seen
        assert all('ingresso' in reach(x) for x in seen)
        print('N00',bridge,'L04',leaf,'OK')
