import test from 'node:test';
import assert from 'node:assert/strict';
import { planarTrackingPose, PoseGuard } from '../apps/studio/src/tracking.js';

test('coplanar AR accepts bounded depth noise without turning it into card height', () => {
  const guard = new PoseGuard();
  for (let i = 0; i < 120; i++) {
    const raw = {
      position: [0.215, i % 2 ? 0.011 : -0.01, 0.001],
      yaw: 0.02,
      tilt: 0.16,
    };
    const pose = planarTrackingPose(raw);
    assert.equal(raw.position[1], i % 2 ? 0.011 : -0.01);
    guard.update(pose, 1 / 60);
  }
  assert.equal(guard.ready, true);
  assert.equal(guard.pose.position[1], 0);
  for (const invalid of [
    { position: [0.215, 0.016, 0], yaw: 0, tilt: 0 },
    { position: [0.215, 0, 0], yaw: 0, tilt: 0.21 },
    { position: [NaN, 0, 0], yaw: 0, tilt: 0 },
    { position: [0.215, 0, 0], yaw: Infinity, tilt: 0 },
  ])
    assert.equal(planarTrackingPose(invalid), null);
  guard.update(null, 1 / 60);
  assert.equal(guard.ready, false);
});
