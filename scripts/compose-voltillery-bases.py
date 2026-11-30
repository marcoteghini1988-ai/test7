"""Compose the approved Voltillery art on the official rarity frames.

Run from the repository root with Pillow and NumPy installed. The exported
PNGs intentionally have no words: the game renders localized text separately.
"""

from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'asset-sources/mother-machines/voltillery'
FRAMES = ROOT / 'docs/riferimenti-carte/basi-rarita-ufficiali-2026-11-24'
LIGHTNING = ROOT / 'docs/riferimenti-carte/adesivi-slot-2026-11-24/elementi/fulmine.png'
OUTPUT = ROOT / 'public/assets/mother-cards/voltillery'
RARITIES = {
    'common': ('comune', (384, 519), (2688, 516)),
    'rare': ('rara', (383, 517), (2689, 517)),
    'epic': ('epica', (383, 514), (2692, 514)),
    'legendary': ('leggendaria', (379, 519), (2694, 519)),
}


def machine_panel(frame):
    # Orange was the sample Strategy color. Only the inner panel becomes blue;
    # the outer graphite/bronze/silver/prismatic rarity finishes stay intact.
    arr = np.array(frame)
    area = arr[2960:4115, 145:2927]
    rgb = area[:, :, :3]
    r, g, b = (rgb[:, :, index].astype(np.float32) for index in range(3))
    warm = (r > g + 3) & (r > b + 4) & (g >= b - 3) & (r > 15) & (area[:, :, 3] > 0)
    cyan = np.stack((r * .13 + g * .05, r * .40 + g * .41, r * .56 + g * .54), axis=-1)
    rgb[warm] = np.clip(cyan[warm], 0, 255).astype('uint8')
    return Image.fromarray(arr, 'RGBA')


def compose(rarity, frame_name, left, right):
    canvas = Image.new('RGBA', (3072, 4608), (13, 23, 43, 255))
    rings = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(rings)
    for index in range(5):
        draw.ellipse((420 + index * 195, 730 + index * 130,
                      2650 - index * 195, 2680 - index * 130),
                     outline=(54, 154, 210, 46), width=6)
    canvas.alpha_composite(rings)

    turnaround = Image.open(SOURCE / f'{rarity}-turnaround.png').convert('RGBA')
    front = turnaround.crop((turnaround.width // 2, 0, turnaround.width, turnaround.height))
    front = front.resize((2350, 1955), Image.Resampling.LANCZOS)
    canvas.alpha_composite(front, ((3072 - front.width) // 2, 821))

    frame = Image.open(FRAMES / f'{frame_name}.png').convert('RGBA')
    canvas.alpha_composite(machine_panel(frame))
    icon = Image.open(SOURCE / 'mother-machine-icon.png').convert('RGBA')
    canvas.alpha_composite(icon, (left[0] - 150, left[1] - 150))
    element = Image.open(LIGHTNING).convert('RGBA').resize((300, 300), Image.Resampling.LANCZOS)
    canvas.alpha_composite(element, (right[0] - 150, right[1] - 150))

    OUTPUT.mkdir(parents=True, exist_ok=True)
    destination = OUTPUT / f'{rarity}-text-base.png'
    canvas.save(destination, optimize=True)
    print(destination.relative_to(ROOT))


if __name__ == '__main__':
    for name, (frame, left, right) in RARITIES.items():
        compose(name, frame, left, right)
