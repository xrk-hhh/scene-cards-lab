import './style.css';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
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
import { CardWorld, loadAssets, addLighting } from './world.js';
import { PoseGuard } from './tracking.js';
import { readScene, writeScene } from './storage.js';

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
const viewport = $('viewport');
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
  world.rebuild(scene, assets);
  physics.reset(scene);
  world.updateBall(physics.position);
  poseDirty = false;
  $('save-status').textContent = '有未保存修改';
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
  syncObject();
  $('source-mode').textContent =
    scene.provenance.mode === 'combined'
      ? '总卡 C · 切回 A + B'
      : '来源卡 A + B';
  updateStatus();
}
function syncObject() {
  const item = scene.instances.find((item) => item.id === selected);
  for (const id of [
    'object-parent',
    'object-color',
    'object-x',
    'object-z',
    'object-yaw',
    'object-scale',
    'duplicate',
    'remove',
  ])
    $(id).disabled = !item;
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
}
async function adopt(candidate) {
  const checked = validateScene(candidate);
  const loaded = await loadAssets(checked); // Parse all assets before replacing the current draft.
  editable();
  scene = checked;
  assets = loaded;
  selected = scene.instances[0]?.id;
  rebuild();
  sync();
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
    position: [0, 0.03, -0.025],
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
  renderer.toneMappingExposure = 1.25;
  viewport.prepend(renderer.domElement);
  const desktopScene = new T.Scene();
  desktopScene.add(world.root);
  addLighting(desktopScene);
  const ground = new T.Mesh(
    new T.PlaneGeometry(3, 3),
    new T.ShadowMaterial({ opacity: 0.12 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.009;
  ground.receiveShadow = true;
  desktopScene.add(ground);
  const grid = new T.GridHelper(2, 50, '#c1cbb5', '#d9dfd0');
  grid.position.y = -0.0088;
  grid.material.transparent = true;
  grid.material.opacity = 0.32;
  desktopScene.add(grid);
  const camera = new T.PerspectiveCamera(37, 1, 0.001, 10);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 0.25;
  controls.maxDistance = 1.4;
  controls.maxPolarAngle = Math.PI * 0.47;
  const resetView = () => {
    camera.position.set(0.48, 0.43, 0.62);
    controls.target.set(0.12, 0.012, 0);
    controls.update();
  };
  resetView();
  $('reset-view').onclick = resetView;
  new ResizeObserver(() => {
    renderer.setSize(viewport.clientWidth, viewport.clientHeight);
    camera.aspect = viewport.clientWidth / viewport.clientHeight;
    camera.updateProjectionMatrix();
  }).observe(viewport);
  physics = new CardPhysics(scene);
  rebuild();
  sync();
  try {
    const draft = await readScene('draft');
    if (draft) {
      await adopt(draft);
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
    $('save-status').textContent = '有未保存修改';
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
      item.yaw = (Number($('object-yaw').value) * Math.PI) / 180;
      item.scale = Number($('object-scale').value);
      rebuild();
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
    editable();
    scene.instances = scene.instances.filter((item) => item.id !== selected);
    rebuild();
    sync();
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
      $('save-status').textContent = '草稿已保存';
      toast('已保存到此浏览器');
    } catch (error) {
      toast(error.message);
    }
  };
  $('publish').onclick = async () => {
    try {
      const snapshot = packScene(scene, true);
      const text = JSON.stringify(snapshot, null, 2);
      if (new TextEncoder().encode(text).length > MAX_PACKAGE_BYTES)
        throw new Error('内容包超过 24 MiB，请减少导入模型');
      await writeScene('published', snapshot);
      await adopt(snapshot);
      download(text, `scene-card-C-v${snapshot.revision}.json`);
      toast('总卡 C 快照已导出。把内容包和打印卡一起送给对方。');
    } catch (error) {
      toast(error.message);
    }
  };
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
    });
  $('import-glb').onclick = () => $('glb-file').click();
  $('glb-file').onchange = () =>
    onFile($('glb-file'), async (file) => {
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
        position: [0, 0.03, -0.025],
        yaw: 0,
        scale: 1,
        color: '#a7b58b',
      });
      await adopt(candidate);
      selected = scene.instances.at(-1).id;
      sync();
      toast('模型已导入，最高尺寸归一化为 6 cm；碰撞使用简化代理');
    });
  $('ar').onclick = async () => {
    if (ar || arBusy) return;
    arBusy = true;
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
            world.rebuild(scene, assets);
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
    if (ar) ar.render();
    else {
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
    }),
  };
}
boot().catch((error) => {
  console.error(error);
  $('performance').textContent = '初始化失败';
  toast('初始化失败：' + error.message);
});
