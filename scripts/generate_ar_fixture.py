"""Generate explicitly synthetic Chromium camera input from our own card PNG renders.

Render card-a/b/c.svg at 720x900 to ar-target-a/b/c.png in --images first.
No phone measurements or reconstruction results are produced.
"""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageDraw

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--images', type=Path, default=Path('artifacts/browser'))
parser.add_argument('--output', type=Path, default=Path('artifacts/browser/ar-sequence.y4m'))
args = parser.parse_args()
args.output.parent.mkdir(parents=True, exist_ok=True)
cards = {}
for letter in 'abc':
    with Image.open(args.images / f'ar-target-{letter}.png') as source:
        if source.size != (720, 900):
            raise ValueError('Render the complete 720x900 original card without cropping')
        cards[letter] = source.convert('RGB').resize((300, 375), Image.Resampling.LANCZOS)

phases = [('AB', 10), ('A-only', 6), ('none', 6), ('AB', 10), ('C-only', 10)]
timeline = []
elapsed = 0
with args.output.open('wb') as stream:
    stream.write(b'YUV4MPEG2 W1280 H720 F5:1 Ip A1:1 C420jpeg\n')
    for phase, seconds in phases:
        frame = Image.new('RGB', (1280, 720), (212, 214, 206))
        if phase in ('AB', 'A-only'):
            frame.paste(cards['a'], (180, 172))
        if phase == 'AB':
            frame.paste(cards['b'], (717, 172))
        if phase == 'C-only':
            frame.paste(cards['c'], (490, 172))
        ImageDraw.Draw(frame).text((20, 20), f'SYNTHETIC TEST / {phase} / NOT PHONE EVIDENCE', fill=(10, 40, 20))
        y, u, v = frame.convert('YCbCr').split()
        data = y.tobytes() + u.resize((640, 360), Image.Resampling.BOX).tobytes() + v.resize((640, 360), Image.Resampling.BOX).tobytes()
        for _ in range(seconds * 5):
            stream.write(b'FRAME\n' + data)
        timeline.append({'phase': phase, 'startSeconds': elapsed, 'endSeconds': elapsed + seconds})
        elapsed += seconds
args.output.with_suffix('.json').write_text(json.dumps({'synthetic': True, 'width': 1280, 'height': 720, 'fps': 5, 'phases': timeline}, indent=2) + '\n', encoding='utf-8')
print(f'Generated synthetic fixture: {args.output} ({args.output.stat().st_size} bytes)')
