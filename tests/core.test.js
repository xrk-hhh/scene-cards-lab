import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4 } from 'three';
import {
  createScene,
  validateScene,
  packScene,
  parsePackage,
  relativePose,
  connectionInfo,
  validateGLB,
  clone,
} from '../apps/studio/src/model.js';
import { PoseGuard } from '../apps/studio/src/tracking.js';
import { initializePhysics, CardPhysics } from '../apps/studio/src/physics.js';

test('legacy v1 packages receive compatible presentation defaults without mutating input', () => {
  const scene = createScene();
  delete scene.presentation;
  const restored = parsePackage(JSON.stringify(scene));
  assert.equal(restored.presentation.mood, 'day');
  assert.deepEqual(restored.presentation.gift, {
    to: '',
    from: '',
    message: '',
  });
  assert.equal(scene.presentation, undefined);
});

test('gift message and visual mood survive a total-card package independently of its draft', () => {
  const scene = createScene();
  scene.presentation = {
    mood: 'dusk',
    gift: { to: '小林', from: '阿青', message: '把这阵晚风送给你。' },
  };
  const snapshot = packScene(scene, true);
  const restored = parsePackage(JSON.stringify(snapshot));
  scene.presentation.gift.message = '修改后的草稿';
  assert.equal(restored.presentation.mood, 'dusk');
  assert.equal(restored.presentation.gift.message, '把这阵晚风送给你。');
  assert.equal(restored.provenance.mode, 'combined');
});

test('presentation rejects unsupported moods and oversized or non-text greetings', () => {
  for (const change of [
    (s) => (s.presentation.mood = 'unknown'),
    (s) => (s.presentation.gift.to = 'a'.repeat(41)),
    (s) => (s.presentation.gift.message = 'a'.repeat(241)),
    (s) => (s.presentation.gift.from = {}),
  ]) {
    const scene = createScene();
    change(scene);
    assert.throws(() => validateScene(scene));
  }
});

test('relative pose cancels common camera transform and converts marker Y to world Z', () => {
  const camera = new Matrix4().makeRotationY(0.6).setPosition(2, 3, 4);
  const marker = new Matrix4().makeTranslation(2, 0.5, 0.1);
  const result = relativePose(camera, camera.clone().multiply(marker), 0.12);
  assert.ok(Math.abs(result.position[0] - 0.24) < 1e-8);
  assert.ok(Math.abs(result.position[1] - 0.012) < 1e-8);
  assert.ok(Math.abs(result.position[2] + 0.06) < 1e-8);
});

test('marker normal rotation becomes application yaw', () => {
  const result = relativePose(new Matrix4(), new Matrix4().makeRotationZ(0.3));
  assert.ok(Math.abs(result.yaw - 0.3) < 1e-8);
});

test('connection uses world endpoints, orientation, height and overlap constraints', () => {
  const scene = createScene();
  assert.equal(connectionInfo(scene).eligible, false);
  scene.cards.B.position = [0.215, 0, 0];
  assert.equal(connectionInfo(scene).eligible, true);
  scene.cards.B.yaw = Math.PI / 3;
  assert.equal(connectionInfo(scene).eligible, false);
  scene.cards.B.yaw = 0;
  scene.cards.B.position[1] = 0.02;
  assert.equal(connectionInfo(scene).eligible, false);
  scene.cards.B.position = [0.17, 0, 0];
  assert.equal(connectionInfo(scene).eligible, false);
});

test('published total card preserves identities, transforms, rules and immutable draft separation', () => {
  const scene = createScene();
  scene.cards.B.position = [0.215, 0, 0];
  scene.interaction.bridge = true;
  const snapshot = packScene(scene, true),
    roundtrip = parsePackage(JSON.stringify(snapshot));
  assert.deepEqual(roundtrip, snapshot);
  assert.equal(roundtrip.provenance.mode, 'combined');
  assert.equal(scene.provenance.mode, 'sources');
  assert.equal(snapshot.revision, scene.revision + 1);
  scene.instances[0].position[0] = 0.08;
  assert.notEqual(
    snapshot.instances[0].position[0],
    scene.instances[0].position[0],
  );
});

test('reject unsupported versions, duplicate instances, missing assets, invalid transforms and inconsistent bridge', () => {
  for (const mutate of [
    (s) => (s.schemaVersion = 999),
    (s) => s.instances.push(clone(s.instances[0])),
    (s) => (s.instances[0].assetId = 'missing'),
    (s) => (s.instances[0].position[0] = NaN),
    (s) => (s.cards.A.position[0] = 0.1),
    (s) => (s.interaction.bridge = true),
  ]) {
    const scene = createScene();
    mutate(scene);
    assert.throws(() => validateScene(scene));
  }
});

function glb(manifest) {
  let json = JSON.stringify(manifest);
  while (json.length % 4) json += ' ';
  const bytes = new Uint8Array(20 + json.length),
    view = new DataView(bytes.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, bytes.length, true);
  view.setUint32(12, json.length, true);
  view.setUint32(16, 0x4e4f534a, true);
  bytes.set(new TextEncoder().encode(json), 20);
  return bytes;
}
test('self-contained GLB roundtrip rejects external images and required decoders', () => {
  const bytes = glb({ asset: { version: '2.0' } });
  validateGLB(bytes);
  const scene = createScene();
  scene.assets.push({
    id: 'scan',
    name: 'test',
    dataUrl:
      'data:model/gltf-binary;base64,' + Buffer.from(bytes).toString('base64'),
  });
  scene.instances[0].assetId = 'scan';
  assert.deepEqual(parsePackage(JSON.stringify(scene)), scene);
  assert.throws(() =>
    validateGLB(glb({ images: [{ uri: 'https://example.invalid/a.png' }] })),
  );
  assert.throws(() =>
    validateGLB(glb({ extensionsRequired: ['KHR_draco_mesh_compression'] })),
  );
  const bad = bytes.slice();
  bad[8] = 0;
  assert.throws(() => validateGLB(bad));
});

test('lost tracking freezes pose and reacquisition remains speed limited until stable', () => {
  const guard = new PoseGuard(),
    origin = { position: [0, 0, 0], yaw: 0 };
  for (let i = 0; i < 60; i++) guard.update(origin, 1 / 60);
  assert.equal(guard.ready, true);
  const frozen = clone(guard.pose);
  guard.update(null, 0.5);
  assert.equal(guard.ready, false);
  assert.deepEqual(guard.pose, frozen);
  guard.update({ position: [0.3, 0, 0], yaw: 1 }, 1 / 60);
  assert.equal(guard.ready, false);
  assert.ok(guard.pose.position[0] <= 0.12 / 60 + 1e-10);
  for (let i = 0; i < 300; i++)
    guard.update({ position: [0.3, 0, 0], yaw: 1 }, 1 / 60);
  assert.equal(guard.ready, true);
});

test('shared physics: bridge changes cross-card outcome under same initial conditions', async () => {
  await initializePhysics();
  const outcomes = [];
  for (const bridge of [false, true]) {
    const scene = createScene();
    scene.cards.B.position = [0.215, 0, 0];
    scene.interaction.bridge = bridge;
    const physics = new CardPhysics(scene);
    let landed = false;
    for (let i = 0; i < 720; i++) {
      physics.step(1 / 120);
      const p = physics.position;
      if (p.x > 0.13 && p.x < 0.29 && p.y > 0.022 && p.y < 0.045) landed = true;
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
    }
    outcomes.push(landed);
    physics.dispose();
  }
  assert.deepEqual(outcomes, [false, true]);
});
