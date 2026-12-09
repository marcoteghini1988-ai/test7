import json, math, pathlib
d=json.loads(pathlib.Path(__file__).with_name("territorio12.json").read_text())
def reach(start, flags):
    seen={start}
    while True:
        old=len(seen)
        for e in d["edges"]:
            if e["gate"] and e["gate"] not in flags: continue
            if e["u"] in seen or e["v"] in seen: seen.update([e["u"],e["v"]])
        if len(seen)==old: return seen
for e in d["edges"]:
    p=e["points"]
    assert p[0]==d["nodes"][e["u"]] and p[-1]==d["nodes"][e["v"]]
    assert abs(sum(math.dist(x,y) for x,y in zip(p,p[1:]))-e["metres"])<0.006
    assert e["width"]>=1.8
flags={"portaCasa","portaArchivio"}
assert reach("ingresso",flags)=={"ingresso"}
flags.add("stabile")
assert {"testimone","leggio","nicchia"} <= reach("ingresso",flags)
assert not {"officina","arena","nomi"} & reach("ingresso",flags)
flags.add("argano")
assert "officina" in reach("ingresso",flags) and "arena" not in reach("ingresso",flags)
flags.add("macchine")
assert "centro" in reach("ingresso",flags) and "nomi" not in reach("centro",flags)
flags.add("luce")
assert reach("nomi",flags)==set(d["nodes"])
assert next(e["metres"] for e in d["edges"] if e["u"]=="riva")==12
print("OK: geometria, progressione, ramo indipendente, ritorno e ponte.")
