import json, math, pathlib, sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
    d = json.loads(z.read("region04.json"))
def reachable(start, flags, omit=()):
    seen = {start}
    for _ in d["nodi"]:
        for e in d["tratti"]:
            x,y=e["da"],e["a"]
            if x in omit or y in omit or e["condizione"] and e["condizione"] not in flags: continue
            if x in seen or y in seen: seen.update((x,y))
    return seen
assert reachable("ingresso",set()) == {"ingresso"}
assert "arena" in reachable("ingresso",{"C02"},("lastra",))
assert "ingresso" in reachable("arena",{"C02"})
assert "ingresso" not in reachable("sbarco",set())
for e in d["tratti"]:
    p=e["linea"]
    assert p[0]==d["nodi"][e["da"]] and p[-1]==d["nodi"][e["a"]]
    assert abs(sum(math.dist(x,y) for x,y in zip(p,p[1:]))-e["lunghezza_m"])<0.006
assert [e["condizione"] for e in d["tratti"] if e["da"]=="arena" and e["a"]=="servizio"]==["C03_locale"]
assert not d["abilitaPermanenti"] and d["premi"] is None
print("OK: accesso, ritorno, ramo indipendente, estremi, lunghezze, persiana e premi")
