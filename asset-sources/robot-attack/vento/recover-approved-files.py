#!/usr/bin/env python3
"""Materialize the verified Wind integration from the author's approved ZIP in a separate output directory."""
import argparse
import hashlib
import json
import subprocess
from pathlib import Path
from zipfile import ZipFile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("archive", type=Path)
parser.add_argument("output", type=Path)
args = parser.parse_args()
out = args.output.resolve()
out.mkdir(parents=True, exist_ok=True)
here = Path(__file__).resolve().parent
plan = json.loads((here / "approved-integration-checkpoint.json").read_text())
root = Path(subprocess.check_output(["git", "rev-parse", "--show-toplevel"], cwd=here, text=True).strip())
records = {entry["path"]: entry for entry in plan["verifiedChanges"]}

def old_json(path):
    data = subprocess.check_output(["git", "show", plan["baseCommit"] + ":" + path], cwd=root)
    return json.loads(data)

def write_verified(path, content):
    digest = hashlib.sha1(b"blob " + str(len(content)).encode() + b"\0" + content).hexdigest()
    if digest != records[path]["sha"]:
        raise ValueError("File differs from the tested integration: " + path)
    dest = out / path
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(content)

def json_bytes(obj):
    return (json.dumps(obj, ensure_ascii=False, indent=2) + "\n").encode()

global_path = "src/fleetNext/approvedWeaponIntegration.json"
wind_path = "src/fleetNext/windFrontIntegration.json"
integration = old_json(global_path)
wind = old_json(wind_path)
active = {r["id"]: r for r in integration["cards"] if r["elementId"] == "aerial"}
provenance = {r["id"]: r for r in wind["cards"]}
public = "public/assets/fleet-weapon-fronts/robot-attack/"
source = "asset-sources/robot-attack/vento/"

with ZipFile(args.archive) as archive:
    manifest = json.loads(archive.read("catalogo.json"))
    cards = manifest["cards"]
    if len(cards) != 30 or set(active) != {c["id"] for c in cards}:
        raise ValueError("Wind package card IDs differ from the approved batch")
    for c in cards:
        cid = c["id"]
        front = public + cid + ".webp"
        base = public + cid + "-text-base.webp"
        art = source + cid + ".webp"
        preview = public + "preview/" + cid + ".webp"
        front_data = archive.read(c["frontEN"])
        write_verified(front, front_data)
        write_verified(base, archive.read(c["textBase"]))
        write_verified(art, archive.read(c["sourceArt"]))
        preview_data = (root / preview).read_bytes()
        write_verified(preview, preview_data)
        layers = {}
        for lang in ("en", "it"):
            layer = c["textLayers"][lang]
            path = public + "text/" + lang + "/" + cid + ".svg"
            write_verified(path, archive.read(layer["file"]))
            layers[lang] = {"path": path, "sha256": layer["sha256"]}
        for row in (active[cid], provenance[cid]):
            row.update(path=front, sha256=c["frontSha256"], bytes=len(front_data),
                       textBase=base, textBaseSha256=c["textBaseSha256"], visualApprovalQuote="approvate")
            row.pop("integrationRequested", None)
        active[cid]["robotAttack"] = {"frontSha256": c["frontSha256"], "baseSha256": c["textBaseSha256"],
                                      "previewSha256": hashlib.sha256(preview_data).hexdigest()}
        provenance[cid].update(sourceArt=art, sourceArtSha256=c["sourceArtSha256"],
                               frameSha256=c["frameSha256"], textLayers=layers)

wind.update(integrationDate="2026-12-02", scope="Ten approved Wind Robot Attack families with all thirty rarity variants")
integration["lastIntegrationDate"] = "2026-12-02"
write_verified(global_path, json_bytes(integration))
write_verified(wind_path, json_bytes(wind))
for entry in records.values():
    path = entry["path"]
    if entry["sha"] is not None and not (out / path).exists():
        write_verified(path, (here / "_verified_edits" / path).read_bytes())
print("All approved additions and edits match their tested Git object IDs.")
