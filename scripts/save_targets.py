"""Pipe agent-browser --json eval 'window.compiledTargets.base64()' here after compilation."""
import base64
import json
from pathlib import Path
import sys

def strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for item in value.values():
            yield from strings(item)
    elif isinstance(value, list):
        for item in value:
            yield from strings(item)

doc = json.load(sys.stdin)
encoded = max(strings(doc), key=len)
raw = base64.b64decode(encoded, validate=True)
if len(raw) < 100000:
    raise SystemExit('No compiled target data found; leave existing file untouched.')
dest = Path(__file__).resolve().parents[1] / 'apps/studio/public/targets/scene-cards.mind'
dest.write_bytes(raw)
print(f'Saved 3 browser-compiled targets: {len(raw)} bytes')
