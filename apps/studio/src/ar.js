import { Group, Matrix4 } from 'three';
import { relativePose } from './model.js';
import { PoseGuard, planarTrackingPose } from './tracking.js';
import { addLighting, setLightingMood } from './world.js';

export async function startAR(container, world, mode) {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia)
    throw new Error(
      '摄像头需要 localhost 或可信 HTTPS。请先在电脑 localhost 测试。',
    );
  const response = await fetch('/targets/scene-cards.mind', { method: 'HEAD' });
  if (
    !response.ok ||
    response.headers.get('content-type')?.includes('text/html')
  )
    throw new Error('目标文件未就绪，请先打开图案编译工具。');
  const { MindARThree } =
    await import('../vendor/mindar/mindar-image-three.prod.js');
  container.hidden = false;
  const engine = new MindARThree({
    container,
    imageTargetSrc: '/targets/scene-cards.mind',
    maxTrack: 2,
    uiLoading: 'no',
    uiScanning: 'no',
    uiError: 'no',
    missTolerance: 0,
    warmupTolerance: 3,
  });
  engine.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const anchors = [0, 1, 2].map((index) => engine.addAnchor(index));
  const holder = new Group();
  holder.visible = false;
  holder.matrixAutoUpdate = false;
  holder.add(world.root);
  engine.scene.add(holder);
  const lighting = addLighting(engine.scene, world.mood);
  const guard = new PoseGuard();
  let measured = null;
  let stopped = false;
  try {
    await engine.start();
  } catch (error) {
    engine.controller?.stopProcessVideo();
    engine.video?.srcObject?.getTracks().forEach((track) => track.stop());
    container.replaceChildren();
    engine.renderer.dispose();
    container.hidden = true;
    throw new Error(error?.message || '无法开启摄像头，请检查浏览器权限');
  }
  return {
    engine,
    inspect() {
      return {
        anchors: anchors.map((anchor) => anchor.visible),
        stableFor: guard.stableFor,
        state: guard.state,
        visible: holder.visible,
        measured,
      };
    },
    setMood(mood) {
      setLightingMood(lighting, mood);
    },
    update(dt) {
      measured = null;
      const combined = mode() === 'combined';
      const reference = anchors[combined ? 2 : 0];
      const visible = reference.visible;
      holder.visible = visible;
      if (visible) {
        holder.matrix
          .copy(reference.group.matrix)
          .multiply(new Matrix4().makeRotationX(Math.PI / 2))
          .multiply(new Matrix4().makeScale(1 / 0.12, 1 / 0.12, 1 / 0.12));
      }
      let target = null;
      if (visible && anchors[1].visible && !combined) {
        measured = relativePose(
          reference.group.matrix,
          anchors[1].group.matrix,
          0.12,
        );
        target = planarTrackingPose(measured);
      }
      if (combined)
        return {
          ready: visible,
          state: visible ? '总卡 C 已定位' : '请对准总卡 C',
          pose: null,
        };
      const pose = guard.update(target, dt);
      return {
        ready: visible && guard.ready,
        state: !visible
          ? '参考卡 A 丢失'
          : !target
            ? '等待卡 B / 保持同一平面'
            : guard.ready
              ? '双卡稳定'
              : '重新定位中',
        pose: target ? pose : null,
      };
    },
    render() {
      engine.renderer.render(engine.scene, engine.camera);
    },
    stop() {
      if (stopped) return;
      stopped = true;
      try {
        engine.stop();
      } finally {
        engine.video?.srcObject?.getTracks().forEach((track) => track.stop());
        engine.renderer.setAnimationLoop(null);
        engine.renderer.dispose();
        container.replaceChildren();
        container.hidden = true;
        holder.remove(world.root);
      }
    },
  };
}
