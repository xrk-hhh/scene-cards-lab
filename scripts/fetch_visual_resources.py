"""Fetch selected public design resources with pinned versions and retain provenance.

No credentials, remote scripts, package hooks or whole asset catalogues are used.
"""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import time
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'apps/studio/public'
LIMIT = 8 * 1024 * 1024
ICONS = ['move-3d', 'rotate-3d', 'scaling', 'scan-line', 'box', 'leaf', 'sailboat',
         'upload', 'download', 'save', 'gift', 'check', 'chevron-down', 'arrow-up-right',
         'sun', 'moon', 'mouse-pointer-2', 'undo-2', 'link-2', 'unlink', 'play', 'pause',
         'rotate-ccw', 'sliders-horizontal', 'layers', 'plus', 'trash-2', 'copy', 'eye', 'focus']
TASKS = [
    (f'https://cdn.jsdelivr.net/npm/lucide-static@1.96.0/icons/{name}.svg', PUBLIC / f'icons/{name}.svg', 'Lucide 1.96.0; ISC and retained Feather MIT notices')
    for name in ICONS
] + [
    ('https://cdn.jsdelivr.net/npm/lucide-static@1.96.0/LICENSE', PUBLIC / 'licenses/Lucide.txt', 'ISC and Feather MIT notices'),
    ('https://cdn.jsdelivr.net/npm/@fontsource/cormorant-garamond@6.0.0/files/cormorant-garamond-latin-600-normal.woff2', PUBLIC / 'fonts/cormorant-garamond-latin-600-normal.woff2', 'SIL OFL-1.1'),
    ('https://cdn.jsdelivr.net/npm/@fontsource/cormorant-garamond@6.0.0/files/cormorant-garamond-latin-400-italic.woff2', PUBLIC / 'fonts/cormorant-garamond-latin-400-italic.woff2', 'SIL OFL-1.1'),
    ('https://cdn.jsdelivr.net/npm/@fontsource/cormorant-garamond@6.0.0/LICENSE', PUBLIC / 'licenses/Cormorant-Garamond-OFL.txt', 'SIL OFL-1.1'),
    ('https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Avocado/glTF-Binary/Avocado.glb', PUBLIC / 'samples/avocado/Avocado.glb', 'CC0-1.0; Microsoft 2017; hand-painted sample, not a scan'),
    ('https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Avocado/metadata.json', ROOT / 'resources/samples/avocado/metadata.json', 'CC0-1.0 provenance'),
    ('https://raw.githubusercontent.com/spdx/license-list-data/main/text/CC0-1.0.txt', ROOT / 'resources/licenses/CC0-1.0.txt', 'CC0-1.0 text'),
]


def download(item):
    url, path, license_name = item
    for attempt in range(3):
        try:
            request = Request(url, headers={'User-Agent': 'SceneCards-resource-fetch/0.1'})
            with urlopen(request, timeout=45) as response:
                content = response.read(LIMIT + 1)
            if len(content) > LIMIT:
                raise ValueError('Resource exceeds 8 MiB input budget')
            if path.suffix == '.woff2' and content[:4] != b'wOF2':
                raise ValueError('Not a WOFF2 file')
            if path.suffix == '.glb' and content[:4] != b'glTF':
                raise ValueError('Not a GLB file')
            if path.suffix == '.svg' and b'<svg' not in content[:2000]:
                raise ValueError('Not an SVG file')
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content)
            return {'path': path.relative_to(ROOT).as_posix(), 'source': url,
                    'license': license_name, 'bytes': len(content),
                    'sha256': hashlib.sha256(content).hexdigest()}
        except Exception as error:
            if attempt == 2:
                return {'path': path.relative_to(ROOT).as_posix(), 'source': url, 'error': str(error)}
            time.sleep(.5)


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=4) as pool:
        records = list(pool.map(download, TASKS))
    dest = ROOT / 'resources/visual-manifest.json'
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps({'resources': records}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    failures = [item for item in records if 'error' in item]
    print(json.dumps({'downloaded': len(records) - len(failures), 'total_bytes': sum(item.get('bytes', 0) for item in records), 'failures': failures}, ensure_ascii=True, indent=2))
    raise SystemExit(bool(failures))
