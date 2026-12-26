import { Matrix4, Vector3, Quaternion, Euler } from 'three';

export const SCHEMA_VERSION = 1;
export const MAX_PACKAGE_BYTES = 24 * 1024 * 1024;
export const MAX_GLB_BYTES = 8 * 1024 * 1024;
export const clone = (value) => structuredClone(value);
export const uid = () => crypto.randomUUID();
export const defaultPresentation = () => ({
  mood: 'day',
  gift: { to: '', from: '', message: '' },
});

export function createScene() {
  return {
    schemaVersion: SCHEMA_VERSION,
    id: uid(),
    title: '把一座小岛送给你',
    revision: 1,
    presentation: defaultPresentation(),
    cards: {
      A: { position: [0, 0, 0], yaw: 0 },
      B: { position: [0.29, 0, 0.025], yaw: 0 },
    },
    assets: [],
    instances: [
      {
        id: uid(),
        assetId: 'house',
        name: '山间小屋',
        parent: 'A',
        position: [-0.025, 0.031, -0.024],
        yaw: 0,
        scale: 1,
        color: '#d6aa77',
      },
      {
        id: uid(),
        assetId: 'tree',
        name: '一棵松树',
        parent: 'A',
        position: [-0.068, 0.032, 0.028],
        yaw: 0,
        scale: 1,
        color: '#528675',
      },
      {
        id: uid(),
        assetId: 'boat',
        name: '等风的小船',
        parent: 'B',
        position: [0.02, 0.024, -0.025],
        yaw: 0,
        scale: 1,
        color: '#d39170',
      },
      {
        id: uid(),
        assetId: 'tree',
        name: '岛上的树',
        parent: 'B',
        position: [0.066, 0.024, 0.032],
        yaw: 0,
        scale: 0.8,
        color: '#7ca17a',
      },
    ],
    interaction: { bridge: false, gravity: 9.81 },
    provenance: { mode: 'sources', sourceCards: ['A', 'B'], totalCard: 'C' },
  };
}

function ensure(condition, message) {
  if (!condition) throw new Error(message);
}
function vector(value, bound = 5) {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every((n) => Number.isFinite(n) && Math.abs(n) <= bound)
  );
}

export function validateScene(input) {
  ensure(input && typeof input === 'object', '内容包不是场景对象');
  ensure(input.schemaVersion === SCHEMA_VERSION, '不支持的内容包版本');
  ensure(
    typeof input.id === 'string' && input.id.length <= 100,
    '场景 ID 无效',
  );
  ensure(
    typeof input.title === 'string' &&
      input.title.trim().length > 0 &&
      input.title.length <= 80,
    '标题应为 1–80 字',
  );
  ensure(Number.isInteger(input.revision) && input.revision > 0, '修订号无效');
  for (const card of ['A', 'B']) {
    ensure(
      vector(input.cards?.[card]?.position, 2) &&
        Number.isFinite(input.cards[card].yaw),
      `卡 ${card} 位姿无效`,
    );
  }
  // A defines the common coordinate frame; allowing it to move would double-transform exports.
  ensure(
    input.cards.A.position.every((n) => n === 0) && input.cards.A.yaw === 0,
    '参考卡 A 必须是场景原点',
  );
  ensure(
    Array.isArray(input.assets) && input.assets.length <= 8,
    '最多导入 8 个资产',
  );
  const assetIds = new Set(['house', 'boat', 'tree']);
  for (const asset of input.assets) {
    ensure(
      typeof asset.id === 'string' && !assetIds.has(asset.id),
      '资产 ID 重复或无效',
    );
    assetIds.add(asset.id);
    ensure(
      typeof asset.name === 'string' && asset.name.length <= 120,
      '资产名称无效',
    );
    ensure(
      typeof asset.dataUrl === 'string' &&
        /^data:model\/gltf-binary;base64,[A-Za-z0-9+/]*={0,2}$/.test(
          asset.dataUrl,
        ),
      '模型必须为内嵌 GLB',
    );
    const bytes = decodeGLB(asset.dataUrl);
    validateGLB(bytes);
  }
  ensure(
    Array.isArray(input.instances) && input.instances.length <= 32,
    '最多放置 32 个物件',
  );
  const ids = new Set();
  for (const item of input.instances) {
    ensure(
      typeof item.id === 'string' && !ids.has(item.id),
      '实例 ID 重复或无效',
    );
    ids.add(item.id);
    ensure(
      typeof item.name === 'string' && item.name.length <= 80,
      '物件名称无效',
    );
    ensure(
      assetIds.has(item.assetId) && ['A', 'B'].includes(item.parent),
      '资产或父卡不存在',
    );
    ensure(
      vector(item.position, 0.5) && Number.isFinite(item.yaw),
      '物件位置无效',
    );
    ensure(
      Number.isFinite(item.scale) && item.scale >= 0.1 && item.scale <= 3,
      '尺寸超出范围',
    );
    ensure(/^#[0-9a-fA-F]{6}$/.test(item.color), '颜色无效');
  }
  ensure(
    typeof input.interaction?.bridge === 'boolean' &&
      input.interaction.gravity === 9.81,
    '交互配置无效',
  );
  ensure(
    ['sources', 'combined'].includes(input.provenance?.mode),
    '卡片模式无效',
  );
  ensure(
    input.provenance.totalCard === 'C' &&
      JSON.stringify(input.provenance.sourceCards) === '["A","B"]',
    '卡片绑定无效',
  );
  if (input.interaction.bridge)
    ensure(connectionInfo(input).eligible, '保存的连接不满足距离与朝向约束');
  if (input.presentation !== undefined) {
    ensure(['day', 'dusk'].includes(input.presentation?.mood), '场景氛围无效');
    const gift = input.presentation.gift;
    for (const [key, limit] of [
      ['to', 40],
      ['from', 40],
      ['message', 240],
    ]) {
      ensure(
        typeof gift?.[key] === 'string' && gift[key].length <= limit,
        '寄语内容或长度无效',
      );
    }
  }
  const result = clone(input);
  result.presentation ??= defaultPresentation();
  return result;
}

export function decodeGLB(dataUrl) {
  const encoded = dataUrl.split(',')[1];
  ensure(
    encoded.length <= Math.ceil(MAX_GLB_BYTES / 3) * 4,
    'GLB 超过 8 MiB 限制',
  );
  const binary = atob(encoded);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

export function validateGLB(bytes) {
  ensure(
    bytes.byteLength >= 20 && bytes.byteLength <= MAX_GLB_BYTES,
    'GLB 大小无效（上限 8 MiB）',
  );
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  ensure(
    data.getUint32(0, true) === 0x46546c67 && data.getUint32(4, true) === 2,
    '只支持 glTF 2.0 的 GLB 文件',
  );
  ensure(data.getUint32(8, true) === bytes.byteLength, 'GLB 长度不匹配');
  const length = data.getUint32(12, true);
  ensure(
    data.getUint32(16, true) === 0x4e4f534a && length <= bytes.byteLength - 20,
    'GLB JSON 块无效',
  );
  const manifest = JSON.parse(
    new TextDecoder().decode(bytes.subarray(20, 20 + length)),
  );
  ensure(
    !manifest.extensionsRequired?.length,
    '首版不支持需额外解码器的 GLB 扩展，请导出未压缩 GLB',
  );
  ensure(
    !(manifest.buffers || []).some((b) => b.uri) &&
      !(manifest.images || []).some((i) => i.uri),
    '请将纹理与缓冲区全部嵌入 GLB',
  );
  return manifest;
}

export function matrixOf(pose) {
  return new Matrix4().compose(
    new Vector3(...pose.position),
    new Quaternion().setFromEuler(new Euler(0, pose.yaw, 0)),
    new Vector3(1, 1, 1),
  );
}

export function relativePose(
  referenceMatrix,
  targetMatrix,
  widthMeters = 0.12,
) {
  const relative = referenceMatrix.clone().invert().multiply(targetMatrix);
  const translation = new Vector3(),
    rotation = new Quaternion(),
    scale = new Vector3();
  relative.decompose(translation, rotation, scale);
  translation
    .multiplyScalar(widthMeters)
    .applyMatrix4(new Matrix4().makeRotationX(-Math.PI / 2));
  // MindAR image XY plane -> application XZ ground plane: (x,y,z) -> (x,z,-y).
  const basis = new Matrix4().makeRotationX(-Math.PI / 2);
  const orientation = basis
    .clone()
    .multiply(new Matrix4().makeRotationFromQuaternion(rotation))
    .multiply(basis.clone().invert());
  const euler = new Euler().setFromRotationMatrix(orientation, 'YXZ');
  return {
    position: translation.toArray().map((n) => (Math.abs(n) < 1e-10 ? 0 : n)),
    yaw: euler.y,
    tilt: Math.max(Math.abs(euler.x), Math.abs(euler.z)),
  };
}

export function connectionInfo(scene) {
  const left = new Vector3(0.09, 0.014, 0).applyMatrix4(
    matrixOf(scene.cards.A),
  );
  const right = new Vector3(-0.09, 0.014, 0).applyMatrix4(
    matrixOf(scene.cards.B),
  );
  const gap = left.distanceTo(right);
  const yawError = Math.abs(
    Math.atan2(Math.sin(scene.cards.B.yaw), Math.cos(scene.cards.B.yaw)),
  );
  const overlap = scene.cards.B.position[0] < 0.185;
  return {
    left,
    right,
    gap,
    eligible:
      !overlap &&
      gap <= 0.055 &&
      yawError <= Math.PI / 12 &&
      Math.abs(left.y - right.y) < 0.008,
  };
}

export function packScene(scene, combined = false) {
  const snapshot = validateScene(scene);
  snapshot.provenance.mode = combined ? 'combined' : snapshot.provenance.mode;
  snapshot.revision += 1;
  return snapshot;
}

export function parsePackage(text) {
  ensure(
    new TextEncoder().encode(text).length <= MAX_PACKAGE_BYTES,
    '内容包超过 24 MiB',
  );
  return validateScene(JSON.parse(text));
}
