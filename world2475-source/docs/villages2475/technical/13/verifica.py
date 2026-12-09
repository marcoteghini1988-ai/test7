import json,math,pathlib
d=json.loads(pathlib.Path(__file__).with_name('territorio13.json').read_text())
r=d['percorsi']
order=['riva','argine','contrafforte','archivio','spalla','ponte','casa']
for x,y in zip(order,order[1:]):
    assert r[x]['p'][-1]==r[y]['p'][0],(x,y)
for x in r.values():
    assert x['larghezza']>=1.8
    assert round(sum(math.dist(a,b) for a,b in zip(x['p'],x['p'][1:])),2)==x['lunghezza']
assert r['tacca']['p'][::len(r['tacca']['p'])-1]==[r['contrafforte']['p'][0],r['contrafforte']['p'][-1]]
assert r['ponte']['p']==[[77,39,2],[77,46,2]]
assert r['riserva']['p'][0] in r['casa']['p'] and r['riserva']['p'][-1]==d['arena']['soglia']
for k,e in d['edifici'].items():
    assert e['soglia']==r[('soglia_'+k) if k!='casa' else 'casa']['p'][-1]
for npc in d['abitanti']:
    assert set(npc['dialogo'])=={'it','en'} and not npc['evoluzione'] and not npc['abilita_conferite']
print('OK: continuita, lunghezze 3D, larghezze, anello indipendente, ponte, riserva, soglie, dialoghi e macchine.')
print('Principale',round(sum(r[k]['lunghezza'] for k in order),2),'m; deviazione',r['tacca']['lunghezza'],'m')
