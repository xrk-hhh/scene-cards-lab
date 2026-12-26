import RAPIER from '@dimforge/rapier3d-compat';
import { connectionInfo, matrixOf } from './model.js';
import { Vector3 } from 'three';

let initialized;
export async function initializePhysics() {
  initialized ??= RAPIER.init();
  await initialized;
}

export class CardPhysics {
  constructor(scene) {
    this.reset(scene);
  }
  reset(scene) {
    this.world?.free();
    this.world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
    this.world.timestep = 1 / 120;
    this.accumulator = 0;
    this.elapsed = 0;
    this.crossed = false;
    const box = (position, half, yaw = 0, pitch = 0) => {
      // q = rotation around Y followed by slope around Z.
      const sy = Math.sin(yaw / 2),
        cy = Math.cos(yaw / 2),
        sz = Math.sin(pitch / 2),
        cz = Math.cos(pitch / 2);
      const desc = RAPIER.RigidBodyDesc.fixed()
        .setTranslation(...position)
        .setRotation({ x: sy * sz, y: sy * cz, z: cy * sz, w: cy * cz });
      const body = this.world.createRigidBody(desc);
      this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(...half).setFriction(0.45),
        body,
      );
    };
    for (const card of ['A', 'B']) {
      const pose = scene.cards[card],
        matrix = matrixOf(pose);
      const center = new Vector3(
        0,
        card === 'A' ? 0.025 : 0.014,
        0,
      ).applyMatrix4(matrix);
      box(
        center.toArray(),
        [0.09, 0.007, 0.055],
        pose.yaw,
        card === 'A' ? -0.12 : 0,
      );
      for (const z of [-0.058, 0.058]) {
        const rail = new Vector3(0, 0.038, z).applyMatrix4(matrix);
        box(rail.toArray(), [0.092, 0.01, 0.003], pose.yaw);
      }
    }
    // Visual models use deliberately simple, documented obstacle proxies.
    for (const item of scene.instances) {
      const p = new Vector3(...item.position).applyMatrix4(
        matrixOf(scene.cards[item.parent]),
      );
      p.y += 0.012 * item.scale;
      box(
        p.toArray(),
        [0.012 * item.scale, 0.012 * item.scale, 0.012 * item.scale],
        scene.cards[item.parent].yaw + item.yaw,
      );
    }
    const info = connectionInfo(scene);
    if (scene.interaction.bridge && info.eligible) {
      const center = info.left.clone().add(info.right).multiplyScalar(0.5);
      const vector = info.right.clone().sub(info.left);
      box(
        center.toArray(),
        [Math.max(info.gap / 2 + 0.009, 0.01), 0.004, 0.028],
        -Math.atan2(vector.z, vector.x),
      );
    }
    this.ball = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(-0.06, 0.066, 0)
        .setCcdEnabled(true)
        .setLinearDamping(0.04),
    );
    this.world.createCollider(
      RAPIER.ColliderDesc.ball(0.009)
        .setDensity(400)
        .setFriction(0.4)
        .setRestitution(0.12),
      this.ball,
    );
  }
  step(dt) {
    this.accumulator += Math.min(Math.max(dt, 0), 0.05);
    while (this.accumulator >= this.world.timestep) {
      this.world.step();
      this.accumulator -= this.world.timestep;
      this.elapsed += this.world.timestep;
    }
    const p = this.ball.translation();
    if (p.x > 0.1 && p.y > -0.02) this.crossed = true;
    return p;
  }
  get position() {
    return this.ball.translation();
  }
  dispose() {
    this.world.free();
  }
}
