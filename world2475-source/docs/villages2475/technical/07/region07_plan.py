import json
from math import dist

nodes = {}
routes = {}

def route(name, start, end, points, width, kind="walk", gate=None):
    for key, point in ((start, points[0]), (end, points[-1])):
        assert nodes.setdefault(key, point) == point, (name, key)
    routes[name] = dict(start=start, end=end, points=points, width_m=width,
                        length_m=round(sum(dist(a,b) for a,b in
                                           zip(points, points[1:])), 2),
                        kind=kind, gate=gate)

route("cenge","ingresso","molo_O",[(0,0,0),(18,-4,-1),(35,-16,-3),
      (45,-37,-5),(58,-52,-7),(73,-49,-8),(84,-31,-10),
      (99,-20,-11),(115,-25,-12),(127,-34,-12)],2.2)
route("traino_andata","molo_O","molo_E",[(127,-34,-12),(135,-31,-12),
      (140,-23,-12),(137,-12,-12),(130,0,-12),(128,10,-12),
      (133,17,-12)],3,"boat","R02")
route("traino_ritorno","molo_E","molo_O",[(133,17,-12),(145,12,-12),
      (149,4,-12),(144,-6,-12),(135,-16,-12),(127,-24,-12),
      (127,-34,-12)],3,"boat","R02")
route("riva","molo_E","spalla_S",[(133,17,-12),(141,26,-11),
      (151,40,-9),(165,43,-8),(178,34,-7)],2)
route("ponte","spalla_S","spalla_N",[(178,34,-7),(183,31,-6.8),
      (188,29,-7)],1.8)
route("quartiere","spalla_N","corte",[(188,29,-7),(198,18,-6),
      (212,15,-5),(225,21,-4),(231,30,-4)],2.3)
C = nodes["corte"]
route("archivio_est","corte","porta_A",[C,(237,24,-4),(241,17,-4)],2)
route("archivio_int","porta_A","nicchie",[(241,17,-4),(247,13,-4),
      (251,4,-3),(259,1,-2),(265,7,-1),(262,14,0),(254,17,0)],2.4,
      gate="porta_A")
route("officina_est","corte","porta_O",[C,(234,39,-4),(240,45,-4)],2)
route("officina_int","porta_O","banco",[(240,45,-4),(245,49,-4),
      (248,56,-4),(255,57,-4),(260,51,-4)],2.2,gate="porta_O")
route("nicchia","banco","calco",[(260,51,-4),(259,46,-4),(255,44,-4)],1.8)
route("sperone","corte","arena",[C,(248,31,-3),(267,24,-2),
      (282,9,0),(287,-11,1),(300,-26,2),(317,-29,2),(334,-20,1),
      (345,-4,0),(361,2,-1),(378,-3,-2),(392,-12,-3)],2.2)
A = nodes["arena"]
route("deposito","arena","lastre",[A,(402,-7,-3),(416,-5,-3),
      (424,-10,-3)],2.2,gate="R04")
route("portico","arena","registro",[A,(394,-22,-3),(400,-30,-3),
      (408,-32,-3)],2,gate="L03")
route("servizio","registro","arena",[(408,-32,-3),(402,-40,-3),
      (390,-39,-3),(385,-29,-3),(387,-18,-3),A],2,gate="L03")

def reachable(flags):
    seen = {"ingresso"}
    while True:
        previous = seen.copy()
        for r in routes.values():
            if r["gate"] and r["gate"] not in flags:
                continue
            if r["start"] in seen:
                seen.add(r["end"])
            if r["kind"] == "walk" and r["end"] in seen:
                seen.add(r["start"])
        if previous == seen:
            return seen

doors = {"porta_A","porta_O"}
assert "corte" not in reachable(doors)
first = reachable(doors | {"R02"})
assert {"arena","calco","nicchie"} <= first
assert not {"registro","lastre"} & first
assert "registro" not in reachable(doors | {"R02","R04"})
assert "registro" in reachable(doors | {"R02","L03"})
assert "lastre" in reachable(doors | {"R02","R04","L03"})
assert "nicchie" not in reachable({"R02"})
assert all(r["length_m"] > 0 and r["width_m"] >= 1.8 for r in routes.values())

plan = dict(region="07", year=2475, nodes=nodes, routes=routes,
    # Poligoni in pianta. Gli interni usano le quote del percorso associato.
    footprints={
        "archivio":[(240,17),(242,3),(250,-3),(264,-3),(271,5),
                    (269,18),(258,21),(246,21)],
        "officina":[(239,45),(245,40),(257,40),(264,46),(264,55),
                    (257,61),(246,60),(240,53)],
        "arena":[(392,-12),(396,-23),(406,-26),(419,-23),(429,-16),
                 (431,-8),(425,1),(412,5),(399,2),(394,-4)]},
    collisions={
        "archivio":"Scaffali pieni. Rampa con parapetto sul bordo interno.",
        "officina":"Pressa piena centrata a (252,50), raggio 2.5 m.",
        "arena":"Fondo continuo a quota -3. Parete piena salvo gli accessi.",
        "porte":"Valve laterali A e serranda verticale O. Soglia bloccata fino a fine apertura, richiusura solo a soglia libera.",
        "fiume":"Acqua non pedonale fra i moli. Avatar vincolato alla chiatta durante il traino.",
        "ponte":"Affluente sotto la campata a (183,31), alveo largo 6 m, pelo acqua a -10 m. Parapetti laterali."},
    inhabitants=[
        ["Neria","molo_O","Argano a sei ruote","La scia piega prima della bitta.",
         "The wake bends before it reaches the bollard."],
        ["Odo","nicchie","Leggio cingolato","Inclina la lastra. Vedi il segno sotto il nome?",
         "Tilt the tablet. See the mark beneath the name?"],
        ["Sima","banco","Pressa a zampe articolate","Accosta i bordi. Il solco continua.",
         "Put the edges together. The groove carries on."],
        ["Eren","arena","Carrello batticunei","Guarda il filo. Tocca ancora il pilastro.",
         "Watch the plumb line. It still touches the pillar."]],
    machine_rules="Macchine personali da lavoro, comuni, distinte dai Guardiani. Nessuna evoluzione, capacità esplorativa o ricompensa assegnata.")
print(json.dumps(plan, ensure_ascii=False, indent=2))
