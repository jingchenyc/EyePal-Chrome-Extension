"""Render the approved lazy-capsule mark at extension icon sizes (Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw
root = Path(__file__).resolve().parents[1]
scale = 16
size = 64 * scale
green = '#315b47'
cream = '#fffdf5'
image = Image.new('RGBA', (size, size))
draw = ImageDraw.Draw(image)
def box(values):
    return tuple(round(v * scale) for v in values)
draw.rounded_rectangle(box((0, 0, 64, 64)), radius=round(64 * .27 * scale), fill=green)
mask = Image.new('L', image.size)
md = ImageDraw.Draw(mask)
for x in (4, 35):
    md.rounded_rectangle(box((x, 23, x+25, 42)), radius=round(9.5*scale), fill=255)
image.paste(cream, (0, 0, size, size), mask)
pupils = Image.new('RGBA', image.size, cream)
pd = ImageDraw.Draw(pupils)
for x in (18, 49):
    pd.ellipse(box((x-8.5, 14, x+8.5, 50)), fill=green)
image.paste(pupils, (0, 0), mask)
# SVG-style centered 1.5px outline, matching the approved preview.
draw = ImageDraw.Draw(image)
for x in (4, 35):
    draw.rounded_rectangle(box((x-.75, 22.25, x+25.75, 42.75)), radius=round(10.25*scale), outline=cream, width=round(1.5*scale))
for n in (16, 32, 48, 128):
    image.resize((n,n), Image.Resampling.LANCZOS).save(root / 'icons' / f'icon{n}.png')
