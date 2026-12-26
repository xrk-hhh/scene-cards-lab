import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { connectionInfo, decodeGLB } from './model.js';

const material = (color) =>
  new T.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0 });
function mesh(geometry, color, position = [0, 0, 0]) {
  const object = new T.Mesh(geometry, material(color));
  object.position.set(...position);
  object.castShadow = true;
  object.receiveShadow = true;
  return object;
}
function box(size, color, position) {
  return mesh(new T.BoxGeometry(...size), color, position);
}
function builtin(item) {
  const group = new T.Group();
  if (item.assetId === 'house') {
    group.add(box([0.042, 0.037, 0.038], item.color, [0, 0.0185, 0]));
    const roof = mesh(
      new T.ConeGeometry(0.038, 0.026, 4),
      '#a2674a',
      [0, 0.048, 0],
    );
    roof.rotation.y = Math.PI / 4;
    roof.scale.z = 0.9;
    group.add(roof);
    group.add(box([0.01, 0.022, 0.001], '#3c574b', [0.008, 0.011, 0.0195]));
    group.add(box([0.009, 0.009, 0.001], '#f7d6a0', [-0.011, 0.024, 0.0195]));
    group.add(box([0.008, 0.018, 0.009], '#e6d2b1', [0.012, 0.048, -0.008]));
    group.add(box([0.015, 0.003, 0.011], '#c6ba94', [0.008, -0.001, 0.026]));
  } else if (item.assetId === 'tree') {
    group.add(
      mesh(
        new T.CylinderGeometry(0.002, 0.003, 0.023, 7),
        '#936c4d',
        [0, 0.009, 0],
      ),
    );
    for (let i = 0; i < 3; i++)
      group.add(
        mesh(new T.ConeGeometry(0.019 - 0.004 * i, 0.028, 7), item.color, [
          0,
          0.028 + i * 0.012,
          0,
        ]),
      );
  } else {
    const hull = box([0.055, 0.012, 0.022], item.color, [0, 0.006, 0]);
    hull.rotation.z = -0.05;
    group.add(hull);
    group.add(
      mesh(
        new T.CylinderGeometry(0.0012, 0.0012, 0.067, 6),
        '#826d48',
        [0, 0.04, 0],
      ),
    );
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [0.002, 0.071, 0, 0.002, 0.017, 0, 0.031, 0.019, 0],
        3,
      ),
    );
    geometry.computeVertexNormals();
    const sail = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ color: '#fff0cf', side: T.DoubleSide }),
    );
    group.add(sail);
  }
  return group;
}

export async function loadAssets(scene) {
  const map = new Map();
  const loader = new GLTFLoader();
  for (const asset of scene.assets) {
    const bytes = decodeGLB(asset.dataUrl);
    const gltf = await new Promise((resolve, reject) =>
      loader.parse(bytes.buffer, '', resolve, reject),
    );
    const bounds = new T.Box3().setFromObject(gltf.scene);
    const size = bounds.getSize(new T.Vector3());
    const length = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(length) || length < 1e-8)
      throw new Error('模型没有可显示的几何体');
    let triangles = 0;
    gltf.scene.traverse((object) => {
      if (object.isMesh) {
        triangles +=
          (object.geometry.index?.count ||
            object.geometry.attributes.position?.count ||
            0) / 3;
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    if (triangles > 150000) throw new Error('请先减面到 15 万三角形以内');
    const center = bounds.getCenter(new T.Vector3());
    gltf.scene.position.set(-center.x, -bounds.min.y, -center.z);
    const normalized = new T.Group();
    normalized.add(gltf.scene);
    normalized.scale.setScalar(0.06 / length);
    map.set(asset.id, normalized);
  }
  return map;
}

function label(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  context.font = '32px sans-serif';
  context.fillStyle = '#536b50';
  context.textAlign = 'center';
  context.fillText(text, 256, 78);
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(canvas),
      depthTest: false,
      transparent: true,
    }),
  );
  sprite.scale.set(0.13, 0.0325, 1);
  return sprite;
}

export class CardWorld {
  constructor() {
    this.root = new T.Group();
    this.static = new T.Group();
    this.root.add(this.static);
    this.ball = mesh(new T.SphereGeometry(0.009, 24, 18), '#ca8653');
    this.root.add(this.ball);
    this.cards = {};
    this.assetMap = new Map();
  }
  rebuild(scene, assetMap = this.assetMap) {
    this.assetMap = assetMap;
    // Free renderer-owned resources. Imported templates are retained for reuse.
    this.static.traverse((object) => {
      if (object.userData.imported) return;
      if (object.geometry && !object.userData.shared) object.geometry.dispose();
      if (object.material && !object.userData.shared) {
        for (const mat of [].concat(object.material)) {
          mat.map?.dispose();
          mat.dispose();
        }
      }
    });
    this.static.clear();
    for (const card of ['A', 'B']) {
      const group = new T.Group();
      this.cards[card] = group;
      this.static.add(group);
      group.position.set(...scene.cards[card].position);
      group.rotation.y = scene.cards[card].yaw;
      const paper = box([0.199, 0.003, 0.208], '#faf6e8', [0, -0.005, 0]);
      group.add(paper);
      const rim = box(
        [0.183, 0.008, 0.125],
        card === 'A' ? '#c5d0ab' : '#b6c9ad',
        [0, 0.003, 0],
      );
      group.add(rim);
      const platform = box(
        [0.18, 0.014, 0.11],
        card === 'A' ? '#bdc698' : '#9ab09a',
        [0, card === 'A' ? 0.025 : 0.014, 0],
      );
      if (card === 'A') platform.rotation.z = -0.12;
      group.add(platform);
      for (const z of [-0.058, 0.058])
        group.add(box([0.184, 0.02, 0.006], '#d4c8a5', [0, 0.038, z]));
      const title = label(
        card === 'A' ? 'A  /  THE OBSERVATORY' : 'B  /  AN ISLAND TO MEET',
      );
      title.position.set(0, 0.005, 0.087);
      group.add(title);
      const marker = mesh(
        new T.TorusGeometry(0.007, 0.0015, 8, 24),
        '#69885b',
        [card === 'A' ? 0.09 : -0.09, 0.016, 0],
      );
      marker.rotation.x = Math.PI / 2;
      group.add(marker);
      // Landscape detail stays outside the ball's corridor.
      for (let i = 0; i < 4; i++) {
        const rock = mesh(
          new T.DodecahedronGeometry(0.006 + i * 0.001, 0),
          '#b3ae8f',
          [-0.055 + 0.037 * i, 0.025, -0.044],
        );
        rock.scale.y = 0.6;
        group.add(rock);
      }
    }
    for (const item of scene.instances) {
      let object;
      if (assetMap.has(item.assetId)) {
        object = assetMap.get(item.assetId).clone(true);
        object.traverse((child) => {
          child.userData.shared = true;
        });
      } else object = builtin(item);
      const wrapper = new T.Group();
      wrapper.add(object);
      wrapper.position.set(...item.position);
      wrapper.rotation.y = item.yaw;
      wrapper.scale.setScalar(item.scale);
      this.cards[item.parent].add(wrapper);
    }
    const info = connectionInfo(scene);
    if (scene.interaction.bridge && info.eligible) {
      const center = info.left.clone().add(info.right).multiplyScalar(0.5),
        delta = info.right.clone().sub(info.left);
      const bridge = box(
        [info.gap + 0.018, 0.008, 0.056],
        '#cfb58b',
        center.toArray(),
      );
      bridge.rotation.y = -Math.atan2(delta.z, delta.x);
      this.static.add(bridge);
      for (let i = 0; i < 5; i++) {
        const line = box([0.001, 0.0005, 0.054], '#a89372', [0, 0.0045, 0]);
        line.position.x = ((i - 2) * (info.gap + 0.018)) / 5;
        bridge.add(line);
      }
    }
  }
  updateBall(position) {
    this.ball.position.set(position.x, position.y, position.z);
    this.ball.visible = position.y > -0.2;
  }
}

export function addLighting(scene) {
  scene.add(new T.HemisphereLight('#fff8df', '#9fa986', 2.5));
  const light = new T.DirectionalLight('#fff4d5', 3);
  light.position.set(-0.4, 0.8, 0.3);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.left = -0.6;
  light.shadow.camera.right = 0.6;
  light.shadow.camera.top = 0.5;
  light.shadow.camera.bottom = -0.5;
  light.shadow.camera.near = 0.01;
  light.shadow.camera.far = 3;
  light.shadow.normalBias = 0.001;
  scene.add(light);
  return light;
}
