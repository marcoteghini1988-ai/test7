import json, math, itertools
from pathlib import Path
p=json.loads(Path(__file__).with_name("territorio05.json").read_text())
edges=p["paths"]
def visit(start,flags):
    seen={start}
    while True:
        before=len(seen)
        for edge in edges:
            if edge["gate"] and edge["gate"] not in flags: continue
            pair={edge["from"],edge["to"]}
            if pair & seen: seen.update(pair)
        if len(seen)==before: return seen
for e in edges:
    pts=e["line"]
    assert pts[0]==p["nodes"][e["from"]] and pts[-1]==p["nodes"][e["to"]]
    assert abs(sum(math.dist(x,y) for x,y in zip(pts,pts[1:]))-e["length_m"])<0.006
    assert e["width"]>=1.8
for c,r,v,deck in itertools.product([0,1],[0,1],[0,1],[-1,0,1,2]):
    flags={f for f,on in zip(["C03_open","R01_seated","E02_down"],[c,r,v]) if on}
    flags.add("deck"+str(deck))
    seen=visit("ing",flags)
    assert ("banco" in seen)==bool(c)
    assert ("ter" in seen)==bool(c and v)
    if c:
        assert {"est","o3","fus","rett","sotto"}<=seen
        assert "ing" in visit("banco",flags)
    else: assert seen=={"ing","ante"}
assert next(e for e in edges if e["from"]=="rit" and e["to"]=="banco")["gate"]=="R01_seated"
print(f"{len(edges)} tratti verificati; 32 combinazioni di stato superate.")
