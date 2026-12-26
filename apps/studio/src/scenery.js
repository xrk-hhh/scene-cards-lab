import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Original miniature artwork. Geometry editing and rendering are provided by Three.js.
export function paint(color, options = {}) {
  return new T.MeshStandardMaterial({
    color,
    roughness: 0.78,
    metalness: 0,
    envMapIntensity: 0.32,
    ...options,
  });
}
export function part(geometry, color, position = [0, 0, 0], options) {
  const object = new T.Mesh(geometry, paint(color, options));
  object.position.set(...position);
  object.castShadow = true;
  object.receiveShadow = true;
  return object;
}
export function rounded(size, color, position, radius = 0.002) {
  return part(new RoundedBoxGeometry(...size, 2, radius), color, position);
}

function windowPane(size, position) {
  const pane = rounded(size, '#f4c87b', position, 0.0005);
  pane.material.emissive.set('#efb65e');
  pane.material.emissiveIntensity = 0.12;
  pane.userData.lantern = true;
  return pane;
}
function foliage(color, position, size = 1) {
  const object = part(new T.IcosahedronGeometry(0.009, 1), color, position);
  object.scale.set(size, size * 0.8, size);
  return object;
}

export function makeBuiltin(item) {
  const group = new T.Group();
  if (item.assetId === 'house') {
    group.add(rounded([0.038, 0.032, 0.026], item.color, [0, 0.016, 0]));
    const roofShape = new T.Shape()
      .moveTo(-0.025, 0)
      .lineTo(0, 0.023)
      .lineTo(0.025, 0);
    roofShape.closePath();
    const roof = part(
      new T.ExtrudeGeometry(roofShape, {
        depth: 0.034,
        bevelEnabled: true,
        bevelSize: 0.0008,
        bevelThickness: 0.0008,
        bevelSegments: 1,
        steps: 1,
      }),
      '#b36e50',
      [0, 0.03, -0.017],
    );
    group.add(roof);
    for (let i = 0; i < 5; i++) {
      const tile = rounded([0.0008, 0.001, 0.035], '#9f5a43', [
        -0.019 + i * 0.0095,
        0.036 + (2 - Math.abs(i - 2)) * 0.0085,
        0,
      ]);
      group.add(tile);
    }
    group.add(
      rounded(
        [0.009, 0.019, 0.001],
        '#31584b',
        [0.007, 0.0095, 0.0135],
        0.0005,
      ),
    );
    group.add(windowPane([0.009, 0.009, 0.001], [-0.01, 0.019, 0.0138]));
    group.add(
      rounded([0.001, 0.01, 0.0012], '#f4e7cb', [-0.01, 0.019, 0.0145], 0.0002),
    );
    group.add(
      rounded([0.01, 0.001, 0.0012], '#f4e7cb', [-0.01, 0.019, 0.0145], 0.0002),
    );
    group.add(rounded([0.007, 0.02, 0.008], '#e2c79d', [0.013, 0.043, -0.005]));
    group.add(rounded([0.009, 0.003, 0.01], '#997a61', [0.013, 0.054, -0.005]));
    group.add(rounded([0.016, 0.003, 0.009], '#d7c7a9', [0.007, 0.001, 0.019]));
    group.add(
      rounded([0.021, 0.002, 0.008], '#c5b18e', [0.007, -0.001, 0.024]),
    );
    for (const x of [-0.019, 0.019])
      group.add(foliage('#849b62', [x, 0.003, 0.015], 0.45));
    const handle = part(
      new T.SphereGeometry(0.0008, 7, 5),
      '#dab66a',
      [0.01, 0.01, 0.0145],
      { metalness: 0.6, roughness: 0.3 },
    );
    group.add(handle);
  } else if (item.assetId === 'tree') {
    group.add(
      part(
        new T.CylinderGeometry(0.002, 0.003, 0.025, 7),
        '#8e6951',
        [0, 0.01, 0],
      ),
    );
    for (let i = 0; i < 4; i++) {
      const cone = part(
        new T.ConeGeometry(0.0185 - 0.0036 * i, 0.025, 7),
        new T.Color(item.color).multiplyScalar(0.85 + i * 0.11),
        [0, 0.025 + i * 0.009, 0],
      );
      cone.rotation.y = i * 0.45;
      group.add(cone);
    }
    group.add(foliage('#9daa76', [0.011, 0.001, 0.002], 0.42));
  } else {
    const hull = rounded(
      [0.056, 0.012, 0.021],
      item.color,
      [0, 0.006, 0],
      0.005,
    );
    group.add(hull);
    group.add(rounded([0.044, 0.003, 0.015], '#e5c8a0', [0, 0.013, 0], 0.003));
    for (const x of [-0.012, 0.012])
      group.add(rounded([0.004, 0.003, 0.017], '#a1704f', [x, 0.015, 0]));
    group.add(
      part(
        new T.CylinderGeometry(0.0011, 0.0014, 0.069, 8),
        '#92744b',
        [0, 0.045, 0],
      ),
    );
    const sailShape = new T.Shape()
      .moveTo(0.002, 0.075)
      .quadraticCurveTo(0.016, 0.05, 0.032, 0.023)
      .lineTo(0.002, 0.023);
    sailShape.closePath();
    const sail = part(new T.ShapeGeometry(sailShape, 8), '#fff1d2', [0, 0, 0], {
      side: T.DoubleSide,
      roughness: 0.95,
    });
    group.add(sail);
    const rope = new T.BufferGeometry().setFromPoints([
      new T.Vector3(0, 0.075, 0),
      new T.Vector3(-0.026, 0.017, 0),
    ]);
    group.add(new T.Line(rope, new T.LineBasicMaterial({ color: '#ad9673' })));
    const flag = new T.Shape()
      .moveTo(0, 0)
      .lineTo(0.012, -0.003)
      .lineTo(0, -0.007);
    flag.closePath();
    group.add(
      part(new T.ShapeGeometry(flag), '#b36e50', [0, 0.078, 0], {
        side: T.DoubleSide,
      }),
    );
  }
  return group;
}

function cardCaption(card) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  context.fillStyle = '#f5f0e3';
  context.fillRect(0, 0, 1024, 256);
  context.strokeStyle = '#d8c9aa';
  context.lineWidth = 2;
  context.strokeRect(16, 16, 992, 224);
  context.fillStyle = '#294f43';
  context.font = 'bold 85px Georgia';
  context.fillText(card, 42, 135);
  context.fillStyle = card === 'A' ? '#8b7045' : '#4d7972';
  context.fillRect(146, 60, 3, 126);
  context.fillStyle = '#365448';
  context.font = '36px Georgia';
  context.fillText(
    card === 'A' ? 'THE LITTLE OBSERVATORY' : 'AN ISLAND TO MEET',
    184,
    108,
  );
  context.fillStyle = '#6b775f';
  context.font = '20px sans-serif';
  context.fillText('A SMALL WORLD, A LITTLE CLOSER.', 184, 161);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  const object = new T.Mesh(
    new T.PlaneGeometry(0.18, 0.045),
    new T.MeshStandardMaterial({
      map: texture,
      roughness: 1,
      envMapIntensity: 0.1,
    }),
  );
  object.rotation.x = -Math.PI / 2;
  object.position.set(0, -0.0027, 0.078);
  object.receiveShadow = true;
  return object;
}

function meadow(group, card) {
  const stems = new T.InstancedMesh(
    new T.CylinderGeometry(0.0003, 0.0004, 0.003, 4),
    paint('#63834f'),
    18,
  );
  const petals = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.0014, 0),
    paint('#f2cc76'),
    18,
  );
  const matrix = new T.Matrix4();
  for (let i = 0; i < 18; i++) {
    const x = -0.073 + ((i * 37) % 151) / 1000;
    const z = -0.043 + ((i * 13) % 7) / 1000;
    const y = card === 'A' ? 0.035 - x * 0.12 : 0.023;
    matrix.makeTranslation(x, y, z);
    stems.setMatrixAt(i, matrix);
    matrix.makeTranslation(x, y + 0.002, z);
    petals.setMatrixAt(i, matrix);
    petals.setColorAt(
      i,
      new T.Color(
        i % 4 === 0 ? '#c88a77' : i % 3 === 0 ? '#fff0c5' : '#e9c06b',
      ),
    );
  }
  stems.castShadow = true;
  petals.castShadow = true;
  group.add(stems, petals);
}

export function makeCard(card) {
  const group = new T.Group();
  group.add(
    rounded([0.201, 0.003, 0.211], '#e7ddc5', [0.001, -0.007, 0.001], 0.0014),
  );
  group.add(rounded([0.2, 0.003, 0.21], '#fbf5e7', [0, -0.0045, 0], 0.0014));
  group.add(cardCaption(card));
  group.add(
    rounded(
      [0.184, 0.009, 0.127],
      card === 'A' ? '#a28e6e' : '#7e9e91',
      [0, 0.002, 0],
    ),
  );
  const platform = rounded(
    [0.18, 0.014, 0.11],
    card === 'A' ? '#b6be82' : '#95b2a0',
    [0, card === 'A' ? 0.025 : 0.014, 0],
    0.0025,
  );
  if (card === 'A') platform.rotation.z = -0.12;
  group.add(platform);
  // Decorative rocks and vegetation stay outside the physical ball corridor.
  for (let i = 0; i < 7; i++) {
    const rock = part(
      new T.DodecahedronGeometry(0.0055, 0),
      ['#b6a68b', '#cab99c', '#b1b398'][i % 3],
      [-0.072 + i * 0.024, 0.011, -0.06],
    );
    rock.scale.set(1.8, 0.8, 1.2);
    rock.rotation.z = i * 0.17;
    group.add(rock);
  }
  for (const z of [-0.058, 0.058]) {
    const rail = rounded(
      [0.184, 0.004, 0.004],
      '#d0b788',
      [0, 0.041, z],
      0.001,
    );
    group.add(rail);
    group.add(rounded([0.184, 0.003, 0.003], '#c1a576', [0, 0.03, z], 0.0007));
    for (const x of [-0.088, -0.044, 0, 0.044, 0.088])
      group.add(
        rounded([0.004, 0.027, 0.005], '#bca073', [x, 0.03, z], 0.0008),
      );
  }
  meadow(group, card);
  const marker = part(
    new T.TorusGeometry(0.006, 0.0012, 6, 20),
    '#cfaa65',
    [card === 'A' ? 0.09 : -0.09, 0.016, 0],
    { metalness: 0.35, roughness: 0.4 },
  );
  marker.rotation.x = Math.PI / 2;
  group.add(marker);
  // Subtle water channels make the boat card visually distinct without inventing extra colliders.
  if (card === 'B') {
    for (let i = 0; i < 4; i++) {
      const ripple = part(
        new T.TorusGeometry(0.017 + i * 0.008, 0.0005, 3, 36, Math.PI * 1.1),
        '#d0e1cd',
        [0.02, 0.0214, -0.025],
        { transparent: true, opacity: 0.65 },
      );
      ripple.rotation.x = -Math.PI / 2;
      ripple.rotation.z = i * 0.9;
      ripple.scale.set(1.2, 0.45, 1);
      group.add(ripple);
    }
  }
  return group;
}

export function makeBridge() {
  const group = new T.Group();
  group.add(rounded([1, 0.008, 0.056], '#d7b885', [0, 0, 0], 0.001));
  // X coordinates are scaled with bridge span in updatePoses.
  for (let i = 0; i < 7; i++)
    group.add(
      rounded(
        [0.007, 0.0007, 0.054],
        '#b39063',
        [(i - 3) / 7, 0.0045, 0],
        0.0003,
      ),
    );
  return group;
}

export function disposeBranch(root) {
  const geometries = new Set(),
    materials = new Set(),
    textures = new Set();
  root.traverse((object) => {
    if (object.userData.shared) return;
    if (object.geometry) geometries.add(object.geometry);
    for (const material of [].concat(object.material || [])) {
      materials.add(material);
      if (material.map) textures.add(material.map);
    }
  });
  geometries.forEach((item) => item.dispose());
  materials.forEach((item) => item.dispose());
  textures.forEach((item) => item.dispose());
}
