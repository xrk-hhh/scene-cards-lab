import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { connectionInfo, decodeGLB } from './model.js';
import {
  makeBuiltin,
  makeCard,
  makeBridge,
  part,
  disposeBranch,
} from './scenery.js';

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

export function disposeAssets(assets) {
  const images = new Set();
  for (const root of assets.values()) {
    root.traverse((object) => {
      for (const material of [].concat(object.material || []))
        if (material.map?.image?.close) images.add(material.map.image);
    });
    disposeBranch(root);
  }
  images.forEach((image) => image.close());
  assets.clear();
}

export class CardWorld {
  constructor() {
    this.root = new T.Group();
    this.static = new T.Group();
    this.root.add(this.static);
    this.ball = part(
      new T.SphereGeometry(0.009, 24, 18),
      '#c98545',
      [0, 0, 0],
      { roughness: 0.32, metalness: 0.2 },
    );
    this.root.add(this.ball);
    this.cards = {};
    this.instances = new Map();
    this.assetMap = new Map();
    this.mood = 'day';
  }
  rebuild(scene, assetMap = this.assetMap) {
    this.assetMap = assetMap;
    this.selection = null;
    disposeBranch(this.static);
    this.static.clear();
    this.instances.clear();
    for (const card of ['A', 'B']) {
      const group = makeCard(card);
      this.cards[card] = group;
      this.static.add(group);
    }
    for (const item of scene.instances) {
      let object;
      if (assetMap.has(item.assetId)) {
        object = assetMap.get(item.assetId).clone(true);
        object.traverse((child) => {
          child.userData.shared = true;
        });
      } else object = makeBuiltin(item);
      const wrapper = new T.Group();
      wrapper.add(object);
      wrapper.position.set(...item.position);
      wrapper.rotation.y = item.yaw;
      wrapper.scale.setScalar(item.scale);
      wrapper.userData.instanceId = item.id;
      wrapper.name = item.name;
      this.cards[item.parent].add(wrapper);
      this.instances.set(item.id, wrapper);
    }
    this.bridge = makeBridge();
    this.static.add(this.bridge);
    this.cloud = new T.Group();
    for (const [x, y, z, s] of [
      [-0.012, 0, 0, 1],
      [0, 0.004, 0, 1.3],
      [0.014, 0, 0, 0.8],
    ]) {
      const puff = part(
        new T.IcosahedronGeometry(0.012, 1),
        '#fcf5dc',
        [x, y, z],
        { roughness: 1 },
      );
      puff.scale.set(s, s * 0.63, s * 0.65);
      puff.castShadow = false;
      this.cloud.add(puff);
    }
    this.cloud.position.set(-0.044, 0.124, -0.065);
    this.cards.A.add(this.cloud);
    this.updatePoses(scene);
    this.setMood(scene.presentation?.mood || this.mood);
  }
  updatePoses(scene) {
    for (const card of ['A', 'B']) {
      this.cards[card].position.set(...scene.cards[card].position);
      this.cards[card].rotation.y = scene.cards[card].yaw;
    }
    const info = connectionInfo(scene);
    this.bridge.visible = scene.interaction.bridge && info.eligible;
    const center = info.left.clone().add(info.right).multiplyScalar(0.5),
      delta = info.right.clone().sub(info.left);
    this.bridge.position.copy(center);
    this.bridge.rotation.y = -Math.atan2(delta.z, delta.x);
    this.bridge.scale.x = info.gap + 0.018;
  }
  setSelection(id, enabled = true) {
    if (this.selection) {
      this.selection.removeFromParent();
      this.selection.geometry.dispose();
      this.selection.material.dispose();
      this.selection = null;
    }
    const object = this.instances.get(id);
    if (!object || !enabled) return;
    const ring = new T.Mesh(
      new T.RingGeometry(0.027, 0.0282, 56),
      new T.MeshBasicMaterial({
        color: '#d9a952',
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.0005;
    ring.userData.ignorePick = true;
    object.add(ring);
    this.selection = ring;
  }
  updateInstance(item) {
    const object = this.instances.get(item.id);
    if (!object) return;
    object.position.set(...item.position);
    object.rotation.set(0, item.yaw, 0);
    object.scale.setScalar(item.scale);
  }
  setMood(mood) {
    this.mood = mood;
    this.root.traverse((object) => {
      if (object.userData.lantern)
        object.material.emissiveIntensity = mood === 'dusk' ? 1.8 : 0.12;
    });
  }
  animate(time, reducedMotion) {
    if (this.cloud)
      this.cloud.position.x =
        -0.044 + (reducedMotion ? 0 : Math.sin(time * 0.22) * 0.003);
  }
  updateBall(position) {
    this.ball.position.set(position.x, position.y, position.z);
    this.ball.visible = position.y > -0.2;
  }
}

export function setLightingMood(light, mood) {
  const dusk = mood === 'dusk';
  light.color.set(dusk ? '#f2bb80' : '#fff2d9');
  light.intensity = dusk ? 0.8 : 2.5;
  light.userData.hemi.color.set(dusk ? '#a9bce2' : '#fff5df');
  light.userData.hemi.groundColor.set(dusk ? '#596576' : '#91a07a');
  light.userData.hemi.intensity = dusk ? 0.45 : 1.6;
  light.userData.fill.color.set(dusk ? '#9ca9ed' : '#d6e3cd');
  light.userData.fill.intensity = dusk ? 0.65 : 0.7;
}
export function addLighting(scene, mood = 'day') {
  const hemi = new T.HemisphereLight();
  scene.add(hemi);
  const light = new T.DirectionalLight();
  light.position.set(-0.35, 0.7, 0.35);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.left = -0.6;
  light.shadow.camera.right = 0.6;
  light.shadow.camera.top = 0.5;
  light.shadow.camera.bottom = -0.5;
  light.shadow.camera.near = 0.01;
  light.shadow.camera.far = 3;
  light.shadow.normalBias = 0.0007;
  light.shadow.radius = 3;
  const fill = new T.DirectionalLight();
  fill.position.set(0.5, 0.25, -0.4);
  scene.add(fill);
  light.userData.hemi = hemi;
  light.userData.fill = fill;
  scene.add(light);
  setLightingMood(light, mood);
  return light;
}
