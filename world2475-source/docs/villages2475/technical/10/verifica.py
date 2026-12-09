import json, math
from pathlib import Path
d=json.loads(Path(__file__).with_name("territorio10.json").read_text(encoding="utf-8"))
def raggiungi(start, flags, omit=()):
    seen={start}
    while True:
        old=len(seen)
        for e in d["tratti"]:
            x,y=e["da"],e["a"]
            if x in omit or y in omit or e["richiede"] and e["richiede"] not in flags: continue
            if x in seen or y in seen: seen.update((x,y))
        if old==len(seen): return seen
for e in d["tratti"]:
    p=e["asse"]
    assert p[0]==d["nodi"][e["da"]] and p[-1]==d["nodi"][e["a"]]
    assert abs(sum(math.dist(a,b) for a,b in zip(p,p[1:]))-e["lunghezza_m"])<0.006
    assert e["larghezza_m"]>0 and e["bidirezionale"]
base=raggiungi("ingresso",set())
assert {"ada","neri","ovest"}<=base and not {"est","arena","registro"}&base
assert "arena" not in raggiungi("ingresso",{"macchine_ferme"})
volo=raggiungi("ingresso",{"E02"})
assert "officina" in volo and "arena" not in volo
f={"E02","macchine_ferme"}
assert "arena" in raggiungi("ingresso",f,{"registro","schermo"})
assert "registro" not in raggiungi("arena",f)
assert {"registro","ingresso"}<=raggiungi("arena",f|{"L01"})
assert "est" not in raggiungi("ovest",{"L01","macchine_ferme"})
assert "ingresso" in raggiungi("registro",f|{"L01"})
print("OK: geometria, E02, macchine, arena, L01, ramo indipendente e ritorno")
