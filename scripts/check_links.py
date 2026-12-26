"""Check repository Markdown file links without following web links or cache directories."""
from pathlib import Path
import re
from urllib.parse import unquote

root = Path(__file__).resolve().parents[1]
files = list(root.glob('*.md')) + list((root / 'docs').rglob('*.md'))
failures = []
checked = 0
for path in files:
    for target in re.findall(r'\[[^\]]*\]\(([^)]+)\)', path.read_text(encoding='utf-8')):
        target = target.strip().split(' "')[0].strip('<>')
        if re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:', target) or target.startswith(('#', '/')):
            continue
        target = unquote(target.split('#', 1)[0])
        if not target:
            continue
        checked += 1
        if not (path.parent / target).exists():
            failures.append((str(path.relative_to(root)), target))
if failures:
    for path, target in failures:
        print(f'{path}: missing {target}')
    raise SystemExit(1)
print(f'Passed: {checked} local Markdown links across {len(files)} files.')
