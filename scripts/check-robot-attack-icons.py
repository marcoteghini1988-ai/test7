"""Verify the medallions in the exported Robot Attack artwork with Pillow."""

import json
from pathlib import Path
from struct import iter_unpack

from PIL import Image, ImageChops, ImageDraw, ImageStat

ROOT = Path(__file__).resolve().parents[1]
REFERENCES = ROOT / "docs/riferimenti-carte/adesivi-slot-2026-11-24"
FRONTS = ROOT / "public/assets/fleet-weapon-fronts/robot-attack"


def has_one_central_lens(face, center):
    x, y = center
    # The visor is 145 × 73 pixels on the original 3072-pixel-wide frame.
    visor = face.crop((x - 72, y - 39, x + 73, y + 34)).convert("RGB")
    mask = Image.new("L", visor.size)
    mask.putdata([
        255 if green > 178 and blue > 182 and min(green, blue) - red > 25 else 0
        for red, green, blue in iter_unpack("BBB", visor.tobytes())
    ])
    middle = (72, 36)
    if mask.getpixel(middle) == 0:
        return False
    ImageDraw.floodfill(mask, middle, 128)
    histogram = mask.histogram()
    # Ignore scattered compression noise outside the single connected lens.
    return histogram[128] >= 1000 and histogram[255] <= 16


def main():
    cards = json.loads((ROOT / "src/fleetNext/approvedWeaponIntegration.json").read_text())["cards"]
    centers = json.loads((REFERENCES / "manifest.json").read_text())["rendering"]["centersPxAt3072Frame"]
    elements = {}
    for element_id, name in {"plasma": "fuoco", "mineral": "terra", "aerial": "vento", "ionic": "fulmine", "refrigerant": "acqua", "cryogenic": "ghiaccio", "void": "ombra", "radiant": "luce", "metallic": "metallo"}.items():
        with Image.open(REFERENCES / "elementi" / f"{name}.png") as original:
            icon = original.convert("RGBA").resize((300, 300), Image.Resampling.LANCZOS)
        opaque = icon.getchannel("A").point(lambda alpha: 255 if alpha >= 247 else 0)
        # WebP subsamples chroma. Test luminance and both chroma channels independently.
        elements[element_id] = (icon.convert("YCbCr"), opaque)
    checked = 0
    for card in cards:
        if not card.get("robotAttack"):
            continue
        slots = centers[card["rarity"].lower()]
        for suffix in (".webp", "-text-base.webp"):
            path = FRONTS / (card["id"] + suffix)
            with Image.open(path) as face:
                if not has_one_central_lens(face, slots["sinistra"]):
                    raise ValueError(f"{path.name}: the category medallion needs one central lens")
                if card["elementId"] in elements:
                    expected, opaque = elements[card["elementId"]]
                    x, y = slots["destra"]
                    actual = face.crop((x - 150, y - 150, x + 150, y + 150)).convert("YCbCr")
                    difference = ImageChops.difference(actual, expected)
                    if max(ImageStat.Stat(difference, opaque).mean) > 12:
                        raise ValueError(f"{path.name}: element medallion differs from the official symbol")
            checked += 1
    if not checked:
        raise ValueError("No Robot Attack faces found")
    print(f"Verified the medallions on {checked} exported Robot Attack faces.")


if __name__ == "__main__":
    main()
