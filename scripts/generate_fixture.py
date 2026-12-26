"""Create an original tiny GLB only for import/export pipeline verification, not a scan."""
import json
from pathlib import Path
import struct

root = Path(__file__).resolve().parents[1]
positions = [(-.5, 0, -.5), (.5, 0, -.5), (.5, 1, -.5), (-.5, 1, -.5), (-.5, 0, .5), (.5, 0, .5), (.5, 1, .5), (-.5, 1, .5)]
indices = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 3, 7, 6, 3, 6, 2, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5]
vertex_data = b''.join(struct.pack('<fff', *p) for p in positions)
index_data = struct.pack('<' + 'H' * len(indices), *indices)
binary = vertex_data + index_data
manifest = {
    'asset': {'version': '2.0', 'generator': 'Scene Cards original pipeline fixture; not a real scan'},
    'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0}],
    'meshes': [{'primitives': [{'attributes': {'POSITION': 0}, 'indices': 1, 'material': 0}]}],
    'materials': [{'pbrMetallicRoughness': {'baseColorFactor': [.55, .7, .45, 1], 'metallicFactor': 0, 'roughnessFactor': .9}}],
    'buffers': [{'byteLength': len(binary)}],
    'bufferViews': [{'buffer': 0, 'byteOffset': 0, 'byteLength': len(vertex_data), 'target': 34962}, {'buffer': 0, 'byteOffset': len(vertex_data), 'byteLength': len(index_data), 'target': 34963}],
    'accessors': [{'bufferView': 0, 'componentType': 5126, 'count': 8, 'type': 'VEC3', 'min': [-.5, 0, -.5], 'max': [.5, 1, .5]}, {'bufferView': 1, 'componentType': 5123, 'count': len(indices), 'type': 'SCALAR'}],
}
encoded = json.dumps(manifest, separators=(',', ':')).encode()
encoded += b' ' * (-len(encoded) % 4)
result = struct.pack('<III', 0x46546c67, 2, 12 + 8 + len(encoded) + 8 + len(binary))
result += struct.pack('<II', len(encoded), 0x4e4f534a) + encoded
result += struct.pack('<II', len(binary), 0x004e4942) + binary
dest = root / 'tests/fixtures/pipeline-cube.glb'
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_bytes(result)
print(f'Generated original pipeline fixture: {len(result)} bytes')
