"""Generate original, reproducible, high-feature-density tracking artwork."""
import random
from pathlib import Path

dest = Path(__file__).resolve().parents[1] / 'apps/studio/public/targets'
dest.mkdir(parents=True, exist_ok=True)
for index, (letter, color, title) in enumerate([
    ('A', '#edb46e', 'THE LITTLE OBSERVATORY'),
    ('B', '#7dbbb0', 'AN ISLAND TO MEET'),
    ('C', '#afa1d2', 'A WORLD TO KEEP'),
]):
    rng = random.Random(824 + index)
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="720" height="900" viewBox="0 0 720 900">',
             '<rect width="720" height="900" fill="#f5f0e6"/>',
             f'<rect x="28" y="28" width="664" height="844" rx="12" fill="{color}"/>',
             '<rect x="52" y="52" width="616" height="796" rx="6" fill="#163c3b"/>']
    for _ in range(145):
        x, y, r = rng.randint(70, 650), rng.randint(85, 785), rng.randint(2, 7)
        ink = rng.choice(['#f5efd9', color, '#7a9e8b'])
        if rng.random() < .5:
            parts.append(f'<path d="M{x-r},{y}h{2*r}m{-r},{-r}v{2*r}" stroke="{ink}" stroke-width="2"/>')
        else:
            parts.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{ink}"/>')
    if letter == 'A':
        parts.extend(['<circle cx="358" cy="363" r="150" fill="#f1cc86"/>',
                      '<path d="M158 660L318 410 530 660Z" fill="#75988a" stroke="#f2ebd8" stroke-width="6"/>',
                      '<path d="M235 568L330 490 430 568V700H235Z" fill="#d8b17c" stroke="#173b39" stroke-width="6"/>',
                      '<path d="M215 570L330 460 454 570Z" fill="#a46c4f"/>',
                      '<path d="M285 700V608H355V700M371 596h36v40h-36Z" fill="#254e49"/>'])
    elif letter == 'B':
        parts.extend(['<path d="M110 610Q360 345 610 610L520 740H220Z" fill="#d9b77d"/>',
                      '<path d="M310 620V240L510 550H330Z" fill="#f2ead5" stroke="#7dbbb0" stroke-width="8"/>',
                      '<path d="M180 640H550L470 715H260Z" fill="#a9674e"/>',
                      '<path d="M95 755q65-40 130 0t130 0t130 0t130 0" fill="none" stroke="#8dc9bc" stroke-width="12"/>'])
    else:
        parts.extend(['<circle cx="350" cy="475" r="205" fill="#afa1d2"/>',
                      '<path d="M145 505Q350 180 560 505M185 595Q350 305 520 595" fill="none" stroke="#f5efdb" stroke-width="13"/>',
                      '<path d="M190 610L330 455 470 610V735H190Z" fill="#d1af7c"/>',
                      '<path d="M155 615L330 420 510 615Z" fill="#816a86"/>',
                      '<circle cx="332" cy="594" r="33" fill="#234e49"/>'])
    parts.extend([f'<text x="88" y="135" font-family="sans-serif" font-size="48" font-weight="bold" fill="#f5efdb">{letter} / SCENE CARD</text>',
                  f'<text x="88" y="814" font-family="sans-serif" font-size="22" letter-spacing="2" fill="#f5efdb">{title}</text>', '</svg>'])
    (dest / f'card-{letter.lower()}.svg').write_text('\n'.join(parts), encoding='utf-8')
print('Generated original A/B/C card artwork, 720 × 900.')
