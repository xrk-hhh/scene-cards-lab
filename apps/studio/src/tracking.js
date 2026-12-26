// A transparent reference baseline: exponential smoothing, speed limits and reacquisition dwell.
// This is not an implementation or experimental validation of the One Euro filter.
export function planarTrackingPose(measured) {
  if (
    !measured ||
    !Number.isFinite(measured.tilt) ||
    measured.tilt > 0.2 ||
    !Number.isFinite(measured.yaw) ||
    measured.position?.length !== 3 ||
    measured.position.some(
      (value) => !Number.isFinite(value) || Math.abs(value) > 2,
    ) ||
    Math.abs(measured.position[1]) > 0.015
  )
    return null;
  // The current experience requires both cards on the same table.
  // Validate measured height first, then keep accepted layouts on that plane.
  return {
    position: [measured.position[0], 0, measured.position[2]],
    yaw: measured.yaw,
  };
}
export class PoseGuard {
  constructor({ settleSeconds = 0.35, speed = 0.12, smoothing = 0.075 } = {}) {
    this.settleSeconds = settleSeconds;
    this.speed = speed;
    this.smoothing = smoothing;
    this.pose = null;
    this.visible = false;
    this.stableFor = 0;
    this.state = 'lost';
  }
  update(target, dt) {
    dt = Math.min(Math.max(dt, 0), 0.05);
    if (!target) {
      this.visible = false;
      this.stableFor = 0;
      this.state = 'lost';
      return this.pose;
    }
    if (!this.pose)
      this.pose = { position: [...target.position], yaw: target.yaw };
    const delta = target.position.map((v, i) => v - this.pose.position[i]);
    const distance = Math.hypot(...delta);
    const factor = Math.min(
      1 - Math.exp(-dt / this.smoothing),
      (this.speed * dt) / Math.max(distance, 1e-9),
    );
    this.pose.position = this.pose.position.map(
      (v, i) => v + delta[i] * factor,
    );
    const angle = Math.atan2(
      Math.sin(target.yaw - this.pose.yaw),
      Math.cos(target.yaw - this.pose.yaw),
    );
    this.pose.yaw +=
      Math.sign(angle) *
      Math.min(
        Math.abs(angle) * (1 - Math.exp(-dt / this.smoothing)),
        1.5 * dt,
      );
    this.visible = true;
    if (distance < 0.006 && Math.abs(angle) < 0.07) this.stableFor += dt;
    else this.stableFor = 0;
    this.state = this.stableFor >= this.settleSeconds ? 'stable' : 'recovering';
    return this.pose;
  }
  get ready() {
    return this.visible && this.state === 'stable';
  }
}
