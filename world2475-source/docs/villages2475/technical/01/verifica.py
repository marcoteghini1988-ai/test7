"""Eseguire con python3 verifica.py nella cartella estratta."""
import json
import math
from pathlib import Path

p = json.loads(Path(__file__).with_name("territorio01.json").read_text())
nodes, roads = p["nodes"], p["routes"]
for road in roads:
    points = road["axis"]
    assert points[0] == nodes[road["from"]] and points[-1] == nodes[road["to"]]
    segments = list(zip(points, points[1:]))
    length = sum(math.dist(x, y) for x, y in segments)
    assert abs(length - road["length_m"]) < 0.006
    assert road["width"] >= 1.8
    for x, y in segments:
        assert abs(x[2] - y[2]) <= 0.2 * math.dist(x[:2], y[:2])

def reached(start, gates):
    seen, pending = {start}, [start]
    while pending:
        current = pending.pop()
        for r in roads:
            if r["gate"] and r["gate"] not in gates:
                continue
            ends = {r["from"], r["to"]}
            if current in ends:
                pending.extend(ends - seen)
                seen.update(ends)
    return seen

for forge in (False, True):
    for stair in (False, True):
        gates = {k for k, on in (("saracinesca_bloccata_aperta", forge),
                                 ("scala_bloccata_aperta", stair)) if on}
        seen = reached("ingresso", gates)
        assert {"portaO","portaR","radura","ricevitore","piede","indizio"} <= seen
        assert ("forgia" in seen) == forge and ("approdo" in seen) == stair
        assert all("ingresso" in reached(n, gates) for n in seen)

for building in p["buildings"]:
    loop = building["walk_loop"]
    assert loop[0] == loop[-1] == nodes[building["threshold"]]
assert all(set(n["dialogue"]["before"]) == {"it", "en"} for n in p["npcs"])
print("OK: assi, misure, pendenze, soglie, quattro combinazioni di accesso e ritorno.")
