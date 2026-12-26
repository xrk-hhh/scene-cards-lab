import './style.css';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createScene,
  clone,
  uid,
  validateScene,
  validateGLB,
  packScene,
  parsePackage,
  connectionInfo,
  MAX_GLB_BYTES,
  MAX_PACKAGE_BYTES,
} from './model.js';
import { initializePhysics, CardPhysics } from './physics.js';
import {
  CardWorld,
  loadAssets,
  addLighting,
  setLightingMood,
  disposeAssets,
} from './world.js';
import { PoseGuard } from './tracking.js';
import { readScene, writeScene } from './storage.js';
import { createEditor } from './editor.js';
import { createPresentation } from './presentation.js';

const $ = (id) => document.getElementById(id);
let scene = createScene(),
  selected = scene.instances[0].id,
  activeCard = 'A';
let physics,
  world,
  running = false,
  ready = true,
  ar = null,
  arBusy = false,
  poseDirty = false;
let elapsedFrames = [],
  toastTimer,
  latestTracking = '模拟',
  assets = new Map();
let editor,
  presentation,
  removedItem,
  dirty = false;
const viewport = $('viewport');
function markDirty() {
  dirty = true;
  $('save-status').textContent = '有未保存修改';
}
function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 4200);
}
function download(text, name) {
  const link = document.createElement('a'),
    url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function editable() {
  running = false;
  $('play').textContent = '释放小球';
}
function rebuild() {
  editor?.detach();
  world.rebuild(scene, assets);
  physics.reset(scene);
  world.updateBall(physics.position);
  poseDirty = false;
  markDirty();
  editor?.refresh(selected);
}
function sync() {
  $('scene-title').value = scene.title;
  $('title-label').textContent = scene.title;
  $('card-x').value = scene.cards.B.position[0] * 100;
  $('card-z').value = scene.cards.B.position[2] * 100;
  $('card-yaw').value = (scene.cards.B.yaw * 180) / Math.PI;
  $('card-x-value').textContent =
    `${(scene.cards.B.position[0] * 100).toFixed(1)} cm`;
  $('card-z-value').textContent =
    `${(scene.cards.B.position[2] * 100).toFixed(1)} cm`;
  $('card-yaw-value').textContent =
    `${Math.round((scene.cards.B.yaw * 180) / Math.PI)}°`;
  $('item-count').textContent = String(scene.instances.length).padStart(2, '0');
  const options = scene.instances.map((item) => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = `${item.parent} · ${item.name}`;
    return option;
  });
  $('object-select').replaceChildren(...options);
  if (!scene.instances.some((item) => item.id === selected))
    selected = scene.instances[0]?.id;
  $('object-select').value = selected || '';
  renderLayers();
  syncObject();
  $('source-mode').textContent =
    scene.provenance.mode === 'combined'
      ? '总卡 C · 切回 A + B'
      : '来源卡 A + B';
  updateStatus();
  presentation?.refresh();
}
function renderLayers() {
  const buttons = scene.instances.map((item) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'layer-button';
    button.dataset.instanceId = item.id;
    button.setAttribute('aria-pressed', String(item.id === selected));
    const card = document.createElement('span');
    card.className = 'layer-card';
    card.textContent = item.parent;
    const name = document.createElement('span');
    name.textContent = item.name;
    button.append(card, name);
    button.onclick = () => {
      selected = item.id;
      syncObject();
      presentation?.setPanel('inspector');
    };
    return button;
  });
  $('layers-list').replaceChildren(...buttons);
  $('layer-count').textContent = String(buttons.length);
}
function syncObject() {
  const item = scene.instances.find((item) => item.id === selected);
  for (const id of [
    'object-parent',
    'object-color',
    'object-x',
    'object-z',
    'object-y',
    'object-yaw',
    'object-scale',
    'duplicate',
    'remove',
  ])
    $(id).disabled = !item;
  $('selected-name').textContent = item?.name || '还没有物件';
  $('selection-instruction').textContent = item
    ? '已选中，可直接操作或调整参数'
    : '从物件库添加，或导入自己的模型';
  document.querySelectorAll('.layer-button').forEach((button) => {
    const active = button.dataset.instanceId === selected;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  editor?.refresh(selected);
  if (!item) return;
  $('object-parent').value = item.parent;
  $('object-color').value = item.color;
  $('object-color').disabled = scene.assets.some(
    (asset) => asset.id === item.assetId,
  );
  $('object-color').title = $('object-color').disabled
    ? '导入模型保留原材质'
    : '修改物件颜色';
  $('object-x').value = item.position[0] * 100;
  $('object-z').value = item.position[2] * 100;
  $('object-y').value = item.position[1] * 100;
  $('object-y-value').textContent = `${(item.position[1] * 100).toFixed(1)} cm`;
  $('object-yaw').value = (item.yaw * 180) / Math.PI;
  $('object-scale').value = item.scale;
  for (const axis of ['x', 'z'])
    $(`object-${axis}-value`).textContent =
      `${(item.position[axis === 'x' ? 0 : 2] * 100).toFixed(1)} cm`;
  $('object-yaw-value').textContent =
    `${Math.round((item.yaw * 180) / Math.PI)}°`;
  $('object-scale-value').textContent = `${item.scale.toFixed(2)} ×`;
}
function updateStatus() {
  const info = connectionInfo(scene);
  const canConnect = ready && info.eligible;
  $('gap-label').textContent =
    `${(info.gap * 100).toFixed(1)} cm · ${scene.interaction.bridge ? '连接已保存' : '阈值 ≤ 5.5 cm'}`;
  $('connection-status').textContent = !ready
    ? '跟踪暂停 · 等待重新定位'
    : scene.interaction.bridge
      ? '小岛已相连'
      : canConnect
        ? '已对齐，可以连接'
        : '等待两张卡靠近并对齐';
  $('connection-orb').classList.toggle(
    'ready',
    ready && (canConnect || scene.interaction.bridge),
  );
  $('connect').disabled =
    !ready || (!scene.interaction.bridge && !canConnect) || running;
  $('connect').textContent = scene.interaction.bridge
    ? '解除连接'
    : '连接两座小岛';
  $('play').disabled = !ready;
  $('tracking-state').textContent = latestTracking;
  const locked = !!ar || running || scene.provenance.mode === 'combined';
  for (const id of ['card-x', 'card-z', 'card-yaw', 'align'])
    $(id).disabled = locked;
  $('occlusion').disabled = !!ar || scene.provenance.mode === 'combined';
  editor?.updateLock();
}
async function adopt(candidate) {
  const checked = validateScene(candidate);
  const reusable =
    checked.assets.length === assets.size &&
    checked.assets.every((asset) =>
      scene.assets.some(
        (current) =>
          current.id === asset.id && current.dataUrl === asset.dataUrl,
      ),
    );
  const loaded = reusable ? assets : await loadAssets(checked); // Parse all assets before replacing the current draft.
  const previousAssets = assets;
  editable();
  removedItem = null;
  $('undo-remove').disabled = true;
  scene = checked;
  assets = loaded;
  selected = scene.instances[0]?.id;
  rebuild();
  sync();
  if (previousAssets !== assets) disposeAssets(previousAssets);
}
function initialPosition(card) {
  const neighbors = scene.instances.filter((item) => item.parent === card);
  const candidates = [
    [0.055, 0.028],
    [-0.055, 0.028],
    [0.055, -0.03],
    [-0.055, -0.03],
    [0, 0.028],
    [0, -0.03],
  ];
  // Spread new objects across the card. This is a starting position, not collision packing.
  const clearance = ([x, z]) =>
    Math.min(
      ...neighbors.map((item) =>
        Math.hypot(x - item.position[0], z - item.position[2]),
      ),
    );
  candidates.sort((a, b) => clearance(b) - clearance(a));
  const [x, z] = candidates[0];
  return [x, (card === 'A' ? 0.032 - x * Math.tan(0.12) : 0.022) + 0.001, z];
}
function addObject(assetId) {
  if (scene.instances.length >= 32) return toast('当前场景最多放置 32 个物件');
  editable();
  const item = {
    id: uid(),
    assetId,
    name:
      { house: '小屋', tree: '松树', boat: '小船' }[assetId] || '导入的实物',
    parent: activeCard,
    position: initialPosition(activeCard),
    yaw: 0,
    scale: 1,
    color: assetId === 'tree' ? '#638a69' : '#ceaa7f',
  };
  scene.instances.push(item);
  selected = item.id;
  rebuild();
  sync();
}
async function onFile(input, handler) {
  const file = input.files?.[0];
  if (!file) return;
  try {
    await handler(file);
  } catch (error) {
    toast(error.message || '无法读取文件');
  } finally {
    input.value = '';
  }
}

async function boot() {
  await initializePhysics();
  world = new CardWorld();
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  viewport.prepend(renderer.domElement);
  const desktopScene = new T.Scene();
  desktopScene.add(world.root);
  const lighting = addLighting(desktopScene);
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = new RoomEnvironment(renderer);
  desktopScene.environment = pmrem.fromScene(environment, 0.03).texture;
  environment.dispose();
  pmrem.dispose();
  const ground = new T.Mesh(
    new T.PlaneGeometry(3, 3),
    new T.ShadowMaterial({ opacity: 0.16 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.009;
  ground.receiveShadow = true;
  desktopScene.add(ground);
  const grid = new T.GridHelper(2, 50, '#bbcbb4', '#c6d5bd');
  grid.position.y = -0.0088;
  grid.material.transparent = true;
  grid.material.opacity = 0.14;
  desktopScene.add(grid);
  const camera = new T.PerspectiveCamera(37, 1, 0.001, 10);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 0.25;
  controls.maxDistance = 1.4;
  controls.maxPolarAngle = Math.PI * 0.47;
  const resetView = () => {
    const compact = viewport.clientWidth < 500;
    camera.position.set(
      compact ? 0.6 : 0.47,
      compact ? 0.6 : 0.43,
      compact ? 0.94 : 0.66,
    );
    controls.target.set(0.13, 0.018, 0);
    controls.update();
  };
  resetView();
  let compactView = viewport.clientWidth < 500;
  $('reset-view').onclick = resetView;
  new ResizeObserver(() => {
    const width = viewport.clientWidth,
      height = viewport.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (compactView !== width < 500) {
      compactView = width < 500;
      resetView();
    }
  }).observe(viewport);
  physics = new CardPhysics(scene);
  editor = createEditor({
    camera,
    renderer,
    scene: desktopScene,
    world,
    orbit: controls,
    getScene: () => scene,
    isLocked: () => !!ar || arBusy || running,
    onSelect: (id) => {
      selected = id;
      syncObject();
    },
    onTransform: (id, transform) => {
      const item = scene.instances.find((value) => value.id === id);
      if (!item) return;
      Object.assign(item, transform);
      poseDirty = true;
      markDirty();
      syncObject();
    },
  });
  presentation = createPresentation({
    getScene: () => scene,
    toast,
    onMood: (mood) => {
      world.setMood(mood);
      setLightingMood(lighting, mood);
      grid.material.opacity = mood === 'dusk' ? 0.03 : 0.1;
      ar?.setMood(mood);
    },
    onChange: markDirty,
    onExport: exportTotalCard,
  });
  rebuild();
  sync();
  try {
    const draft = await readScene('draft');
    if (draft) {
      await adopt(draft);
      dirty = false;
      $('save-status').textContent = '已恢复本地草稿';
    }
  } catch (error) {
    toast(error.message);
  }

  $('choose-a').onclick = () => choose('A');
  $('choose-b').onclick = () => choose('B');
  function choose(card) {
    activeCard = card;
    $('choose-a').classList.toggle('active', card === 'A');
    $('choose-b').classList.toggle('active', card === 'B');
  }
  document
    .querySelectorAll('[data-add]')
    .forEach(
      (button) => (button.onclick = () => addObject(button.dataset.add)),
    );
  $('scan-help').onclick = () => $('help-dialog').showModal();
  $('scene-title').onchange = () => {
    scene.title = $('scene-title').value.trim() || '我的小世界';
    $('title-label').textContent = scene.title;
    markDirty();
  };
  for (const id of ['card-x', 'card-z', 'card-yaw'])
    $(id).oninput = () => {
      editable();
      scene.cards.B.position = [
        Number($('card-x').value) / 100,
        0,
        Number($('card-z').value) / 100,
      ];
      scene.cards.B.yaw = (Number($('card-yaw').value) * Math.PI) / 180;
      if (!connectionInfo(scene).eligible) scene.interaction.bridge = false;
      rebuild();
      sync();
    };
  $('align').onclick = () => {
    editable();
    scene.cards.B = { position: [0.215, 0, 0], yaw: 0 };
    rebuild();
    sync();
  };
  $('connect').onclick = () => {
    scene.interaction.bridge = !scene.interaction.bridge;
    rebuild();
    sync();
  };
  $('object-select').onchange = () => {
    selected = $('object-select').value;
    syncObject();
  };
  for (const id of [
    'object-parent',
    'object-color',
    'object-x',
    'object-z',
    'object-y',
    'object-yaw',
    'object-scale',
  ])
    $(id).oninput = () => {
      const item = scene.instances.find((item) => item.id === selected);
      if (!item) return;
      editable();
      item.parent = $('object-parent').value;
      item.color = $('object-color').value;
      item.position[0] = Number($('object-x').value) / 100;
      item.position[2] = Number($('object-z').value) / 100;
      item.position[1] = Number($('object-y').value) / 100;
      item.yaw = (Number($('object-yaw').value) * Math.PI) / 180;
      item.scale = Number($('object-scale').value);
      if (id === 'object-parent' || id === 'object-color') rebuild();
      else {
        world.updateInstance(item);
        poseDirty = true;
        markDirty();
      }
      syncObject();
    };
  $('duplicate').onclick = () => {
    if (scene.instances.length >= 32) return toast('最多放置 32 个物件');
    const item = scene.instances.find((item) => item.id === selected);
    if (!item) return;
    editable();
    const copy = clone(item);
    copy.id = uid();
    copy.position[0] = Math.min(copy.position[0] + 0.012, 0.08);
    scene.instances.push(copy);
    selected = copy.id;
    rebuild();
    sync();
  };
  $('remove').onclick = () => {
    const item = scene.instances.find((value) => value.id === selected);
    if (!item) return;
    removedItem = clone(item);
    $('undo-remove').disabled = false;
    editable();
    scene.instances = scene.instances.filter((item) => item.id !== selected);
    rebuild();
    sync();
    toast('物件已移除，可用右上角按钮撤销');
  };
  $('undo-remove').onclick = () => {
    if (!removedItem) return;
    if (scene.instances.length >= 32)
      return toast('物件数量已达上限，请先腾出一个位置');
    editable();
    scene.instances.push(removedItem);
    selected = removedItem.id;
    removedItem = null;
    $('undo-remove').disabled = true;
    rebuild();
    sync();
    toast('已恢复移除的物件');
  };
  $('play').onclick = () => {
    if (running) editable();
    else {
      if (poseDirty) {
        physics.reset(scene);
        poseDirty = false;
      }
      running = true;
      $('play').textContent = '暂停互动';
    }
    updateStatus();
  };
  $('reset-ball').onclick = () => {
    editable();
    physics.reset(scene);
    world.updateBall(physics.position);
    updateStatus();
  };
  $('save').onclick = async () => {
    try {
      await writeScene('draft', validateScene(scene));
      dirty = false;
      $('save-status').textContent = '草稿已保存';
      toast('已保存到此浏览器');
    } catch (error) {
      toast(error.message);
    }
  };
  async function exportTotalCard() {
    const snapshot = packScene(scene, true);
    const text = JSON.stringify(snapshot, null, 2);
    if (new TextEncoder().encode(text).length > MAX_PACKAGE_BYTES)
      throw new Error('内容包超过 24 MiB，请减少导入模型');
    await writeScene('published', snapshot);
    await adopt(snapshot);
    download(text, `scene-card-C-v${snapshot.revision}.json`);
    dirty = false;
    $('save-status').textContent = '总卡快照已保存';
    toast('总卡 C 内容包已导出。将内容包和打印卡一起送给对方。');
  }
  $('restore').onclick = async () => {
    try {
      const snapshot = await readScene('published');
      if (!snapshot) return toast('还没有总卡快照，请先合成并导出');
      await adopt(snapshot);
      toast('已恢复总卡 C 快照');
    } catch (error) {
      toast(error.message);
    }
  };
  $('source-mode').onclick = () => {
    editable();
    scene.provenance.mode =
      scene.provenance.mode === 'combined' ? 'sources' : 'combined';
    $('occlusion').checked = false;
    ready = true;
    sync();
  };
  $('import-package').onclick = () => $('package-file').click();
  $('package-file').onchange = () =>
    onFile($('package-file'), async (file) => {
      if (file.size > MAX_PACKAGE_BYTES) throw new Error('内容包超过 24 MiB');
      await adopt(parsePackage(await file.text()));
      toast('内容包已打开；可另存为自己的草稿');
      if (Object.values(scene.presentation.gift).some(Boolean))
        presentation.openReceived();
    });
  $('import-glb').onclick = () => $('glb-file').click();
  async function importModel(file) {
    if (file.size > MAX_GLB_BYTES)
      throw new Error('GLB 上限 8 MiB，请先减面或压缩贴图');
    if (scene.assets.length >= 8 || scene.instances.length >= 32)
      throw new Error('已达资产或物件数量上限');
    validateGLB(new Uint8Array(await file.arrayBuffer()));
    const url = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const dataUrl = 'data:model/gltf-binary;base64,' + url.split(',')[1];
    const asset = { id: uid(), name: file.name.slice(0, 120), dataUrl };
    const candidate = clone(scene);
    candidate.assets.push(asset);
    candidate.instances.push({
      id: uid(),
      assetId: asset.id,
      name: file.name.slice(0, 80),
      parent: activeCard,
      position: initialPosition(activeCard),
      yaw: 0,
      scale: 1,
      color: '#a7b58b',
    });
    await adopt(candidate);
    selected = scene.instances.at(-1).id;
    sync();
    toast('模型已导入，最大边归一化为 6 cm；可编辑位置与尺寸');
  }
  $('glb-file').onchange = () => onFile($('glb-file'), importModel);
  $('sample-model').onclick = async () => {
    const button = $('sample-model');
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch('/samples/avocado/Avocado.glb');
      if (!response.ok) throw new Error('示例文件读取失败，请检查本地资源');
      await importModel(
        new File([await response.blob()], 'Avocado（公开样例）.glb', {
          type: 'model/gltf-binary',
        }),
      );
      toast('已载入 Microsoft CC0 手绘模型样例，不是本项目实拍扫描');
    } catch (error) {
      toast(error.message);
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  };
  $('ar').onclick = async () => {
    if (ar || arBusy) return;
    arBusy = true;
    editor.detach();
    $('ar').disabled = true;
    editable();
    try {
      const { startAR } = await import('./ar.js');
      ar = await startAR($('ar-container'), world, () => scene.provenance.mode);
      viewport.classList.add('ar-active');
      $('ar').classList.add('selected');
      $('desktop').classList.remove('selected');
      $('view-label').textContent = '摄像头 AR · 打印图案宽 12 cm';
      toast(
        scene.provenance.mode === 'combined'
          ? '请对准总卡 C，来源卡将被忽略'
          : '请同时对准 A 和 B，保持卡片平放',
      );
    } catch (error) {
      desktopScene.add(world.root);
      toast(error.message);
    } finally {
      arBusy = false;
      $('ar').disabled = false;
    }
  };
  $('desktop').onclick = () => {
    if (arBusy) return;
    ar?.stop();
    ar = null;
    desktopScene.add(world.root);
    ready = true;
    editable();
    viewport.classList.remove('ar-active');
    $('desktop').classList.add('selected');
    $('ar').classList.remove('selected');
    $('view-label').textContent = '桌面模拟 · 米制空间';
    latestTracking = '模拟';
    sync();
  };
  addEventListener('beforeunload', (event) => {
    if (dirty) {
      event.preventDefault();
      event.returnValue = '';
    }
  });
  const simulatedGuard = new PoseGuard();
  let previous = performance.now(),
    lastUI = 0;
  renderer.setAnimationLoop((now) => {
    const dt = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    elapsedFrames.push(dt * 1000);
    if (elapsedFrames.length > 240) elapsedFrames.shift();
    if (ar) {
      const state = ar.update(dt);
      ready = state.ready;
      latestTracking = state.state;
      if (state.pose) {
        const difference = Math.hypot(
          ...state.pose.position.map(
            (value, i) => value - scene.cards.B.position[i],
          ),
        );
        const angle = Math.abs(state.pose.yaw - scene.cards.B.yaw);
        if (running && (difference > 0.006 || angle > 0.07)) {
          editable();
          toast('卡片已移动，互动暂停。重新稳定后重置小球。');
        }
        if (!running) {
          scene.cards.B = {
            position: [...state.pose.position],
            yaw: state.pose.yaw,
          };
          if (!connectionInfo(scene).eligible) scene.interaction.bridge = false;
          if (now - lastUI > 90) {
            world.updatePoses(scene);
            poseDirty = true;
          }
        }
      }
    } else {
      simulatedGuard.update($('occlusion').checked ? null : scene.cards.B, dt);
      ready = simulatedGuard.ready;
      latestTracking = $('occlusion').checked
        ? '遮挡暂停'
        : ready
          ? '模拟 · 稳定'
          : '恢复中';
    }
    if (running && ready) {
      world.updateBall(physics.step(dt));
      if (physics.position.y < -0.2 || physics.elapsed > 12) {
        editable();
      }
    }
    world.animate(now / 1000, presentation.reducedMotion);
    if (ar) ar.render();
    else if (viewport.clientWidth && viewport.clientHeight) {
      controls.update();
      renderer.render(desktopScene, camera);
    }
    if (now - lastUI > 120) {
      updateStatus();
      $('physics-status').textContent = !ready
        ? '遮挡或重定位 · 物理时间暂停'
        : running
          ? `互动中 · ${physics.crossed ? '小球已到达另一侧' : '共享物理世界'} · ${physics.elapsed.toFixed(1)} s`
          : '摆放模式 · 调整布局后再释放小球';
      const sorted = [...elapsedFrames].sort((a, b) => a - b);
      const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
      $('performance').textContent =
        `帧间隔 p95 ${p95.toFixed(1)} ms · ${ar ? 'AR' : '桌面'} ${scene.provenance.mode === 'combined' ? '总卡 C' : '双卡'}`;
      lastUI = now;
    }
  });
  // Read-only diagnostics for reproducible browser verification.
  window.sceneCards = {
    inspect: () => ({
      scene: clone(scene),
      running,
      ready,
      tracking: latestTracking,
      ball: { ...physics.position },
      elapsed: physics.elapsed,
      crossed: physics.crossed,
      ar: !!ar,
      arTracking: ar?.inspect() || null,
      selectedId: selected,
      editorMode: editor.mode,
      reducedMotion: presentation.reducedMotion,
    }),
  };
}
boot().catch((error) => {
  console.error(error);
  $('performance').textContent = '初始化失败';
  toast('初始化失败：' + error.message);
});
