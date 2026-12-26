"""Check local Markdown/MDX file links and anchors, including Docs7 page routes."""
from pathlib import Path
import re
from urllib.parse import unquote

root = Path(__file__).resolve().parents[1]
files = list(root.glob('*.md')) + list((root / 'docs').rglob('*.md')) + list((root / 'docs').rglob('*.mdx'))
failures = []
checked = 0
anchor_cache = {}

def anchors(path):
    if path not in anchor_cache:
        text = path.read_text(encoding='utf-8')
        result = set(re.findall(r'<a\s+(?:name|id)=["\']([^"\']+)["\']', text))
        seen = {}
        for title in re.findall(r'^#{1,6}\s+(.+?)\s*#*$', text, re.MULTILINE):
            slug = re.sub(r'[^\w\- ]', '', title.lower()).replace(' ', '-')
            count = seen.get(slug, 0)
            result.add(slug + (f'-{count}' if count else ''))
            seen[slug] = count + 1
        anchor_cache[path] = result
    return anchor_cache[path]

for path in files:
    for target in re.findall(r'\[[^\]]*\]\(([^)]+)\)', path.read_text(encoding='utf-8')):
        target = target.strip().split(' "')[0].strip('<>')
        if re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:', target):
            continue
        filepart, _, fragment = target.partition('#')
        filepart, fragment = unquote(filepart), unquote(fragment)
        if filepart.startswith('/'):
            if path.suffix != '.mdx':
                continue
            destination = root / 'docs' / (filepart.lstrip('/') + '.mdx')
        else:
            destination = (path.parent / filepart).resolve() if filepart else path
        checked += 1
        if not destination.exists():
            failures.append((str(path.relative_to(root)), target))
        elif fragment and destination.is_file() and destination.suffix in ('.md', '.mdx') and fragment not in anchors(destination):
            failures.append((str(path.relative_to(root)), target + ' (missing anchor)'))
if failures:
    for path, target in failures:
        print(f'{path}: missing {target}')
    raise SystemExit(1)
print(f'Passed: {checked} local Markdown/MDX links and anchors across {len(files)} files.')
