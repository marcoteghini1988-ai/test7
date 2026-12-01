"""Rebuild C01 mother card bases and front/rear battle views.

Run from the repository root with Pillow and NumPy installed. Card PNGs contain
no words: MotherMachineCardFront renders the localized text at runtime.
"""

from argparse import ArgumentParser
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'asset-sources/mother-machines/lince-solare'
FRAMES = ROOT / 'docs/riferimenti-carte/basi-rarita-ufficiali-2026-11-24'
FIRE = ROOT / 'docs/riferimenti-carte/adesivi-slot-2026-11-24/elementi/fuoco.png'
MOTHER_ICON = ROOT / 'asset-sources/mother-machines/voltillery/mother-machine-icon.png'
CARDS = ROOT / 'public/assets/mother-cards/lince-solare'
VIEWS = ROOT / 'public/assets/mother-machines/lince-solare'
RARITIES = {
    'common': ('comune', (384, 519), (2688, 516)),
    'rare': ('rara', (383, 517), (2689, 517)),
    'epic': ('epica', (383, 514), (2692, 514)),
    'legendary': ('leggendaria', (379, 519), (2694, 519)),
}


def mother_panel(frame):
    # Exactly the approved Voltillery mother-category treatment. The outer
    # graphite/bronze/silver/prismatic rarity finish is never recolored.
    arr = np.array(frame)
    area = arr[2960:4115, 145:2927]
    rgb = area[:, :, :3]
    r, g, b = (rgb[:, :, i].astype(np.float32) for i in range(3))
    warm = (r > g + 3) & (r > b + 4) & (g >= b - 3) & (r > 15) & (area[:, :, 3] > 0)
    cyan = np.stack((r * .13 + g * .05, r * .40 + g * .41, r * .56 + g * .54), axis=-1)
    rgb[warm] = np.clip(cyan[warm], 0, 255).astype('uint8')
    return Image.fromarray(arr, 'RGBA')


def quadrant(sheet, index):
    w, h = sheet.size
    x, y = (index % 2) * w // 2, (index // 2) * h // 2
    return sheet.crop((x, y, x + w // 2, y + h // 2))


def compose_card(name, index, frame_name, left, right, sheet, icon, fire):
    card = Image.new('RGBA', (3072, 4608), (13, 23, 43, 255))
    rings = Image.new('RGBA', card.size)
    draw = ImageDraw.Draw(rings)
    for i in range(5):
        draw.ellipse((420 + i * 195, 730 + i * 130,
                      2650 - i * 195, 2680 - i * 130),
                     outline=(54, 154, 210, 46), width=6)
    card.alpha_composite(rings)
    art = quadrant(sheet, index).resize((2350, 1955), Image.Resampling.LANCZOS)
    card.alpha_composite(art.convert('RGBA'), (361, 821))
    card.alpha_composite(mother_panel(Image.open(FRAMES / f'{frame_name}.png').convert('RGBA')))
    card.alpha_composite(icon, (left[0] - 150, left[1] - 150))
    card.alpha_composite(fire, (right[0] - 150, right[1] - 150))
    CARDS.mkdir(parents=True, exist_ok=True)
    card.save(CARDS / f'{name}-text-base.png', optimize=True)


def compose_battle_view(name, side, art):
    # The official battle uses a 1000x1000 logical SVG viewport, displayed
    # inside its existing 316x206 berth. No camera flip: player sees the real
    # rear, the opponent sees the real front. Hardware stays at its DOM mount.
    machine = art.resize((950, 900), Image.Resampling.LANCZOS)
    sprite = Image.new('RGBA', (1000, 1000))
    sprite.alpha_composite(machine, (25, 50))
    VIEWS.mkdir(parents=True, exist_ok=True)
    sprite.save(VIEWS / f'{name}-{side}.png', optimize=True)


def main():
    parser = ArgumentParser()
    parser.add_argument('--cards-only', action='store_true')
    parser.add_argument('--battle-only', action='store_true')
    args = parser.parse_args()
    if not args.battle_only:
        sheet = Image.open(SOURCE / 'card-art-four-rarities.png').convert('RGB')
        icon = Image.open(MOTHER_ICON).convert('RGBA')
        fire = Image.open(FIRE).convert('RGBA').resize((300, 300), Image.Resampling.LANCZOS)
        for i, (name, (frame, left, right)) in enumerate(RARITIES.items()):
            compose_card(name, i, frame, left, right, sheet, icon, fire)
    if not args.cards_only:
        for name in RARITIES:
            for side in ('front', 'rear'):
                art = Image.open(SOURCE / f'{name}-{side}.png').convert('RGBA')
                compose_battle_view(name, side, art)


if __name__ == '__main__':
    main()
