"""Download pinned MindAR browser files; no credentials or heavyweight ML toolchains."""
import hashlib
import json
import re
import time
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'apps/studio/vendor/mindar'
DEST.mkdir(parents=True, exist_ok=True)
BASE = 'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/'
def fetch(url):
    for attempt in range(3):
        try:
            with urlopen(url, timeout=90) as response:
                return response.read()
        except Exception:
            if attempt == 2:
                raise
            time.sleep(1)

pending = ['mindar-image-three.prod.js', 'mindar-image.prod.js']
seen = set()
while pending:
    name = pending.pop()
    if name in seen:
        continue
    seen.add(name)
    path = DEST / name
    data = path.read_bytes() if path.exists() else fetch(BASE + 'dist/' + name)
    path.write_bytes(data)
    pending.extend(re.findall(r'''from\s*["']\./([^"']+\.js)["']''', data.decode('utf-8')))
(DEST / 'LICENSE').write_bytes(fetch(BASE + 'LICENSE'))
records = []
for name in sorted([*seen, 'LICENSE']):
    content = (DEST / name).read_bytes()
    records.append({'file': name, 'bytes': len(content), 'sha256': hashlib.sha256(content).hexdigest()})
(DEST / 'manifest.json').write_text(json.dumps({'package': 'mind-ar', 'version': '1.2.5', 'source': BASE, 'files': records}, indent=2), encoding='utf-8')
print(json.dumps(records, indent=2))
