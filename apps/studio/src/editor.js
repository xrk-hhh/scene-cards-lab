import * as T from 'three';
import { TransformControls } from 'three/addons/controls/TransformControls.js';

export function createEditor({
  camera,
  renderer,
  scene,
  world,
  orbit,
  getScene,
  onSelect,
  onTransform,
  isLocked,
}) {
  const control = new TransformControls(camera, renderer.domElement);
  control.setSize(0.62);
  control.setSpace('local');
  control.setTranslationSnap(0.001);
  control.setRotationSnap(Math.PI / 180);
  scene.add(control);
  let selected,
    mode = 'select',
    pointer = null,
    releasedDrag = false;
  const raycaster = new T.Raycaster(),
    point = new T.Vector2();

  function attach() {
    const object = world.instances.get(selected);
    const locked = isLocked();
    control.enabled = !locked;
    if (!object || mode === 'select' || locked) control.detach();
    else {
      control.setMode(mode);
      control.showX = mode !== 'rotate';
      control.showY = true;
      control.showZ = mode !== 'rotate';
      if (control.object !== object) control.attach(object);
    }
    world.setSelection(selected, !locked);
  }
  control.addEventListener('dragging-changed', (event) => {
    orbit.enabled = !event.value;
    if (!event.value) releasedDrag = true;
  });
  control.addEventListener('objectChange', () => {
    if (!control.object || isLocked()) return;
    const object = control.object;
    object.position.x = T.MathUtils.clamp(object.position.x, -0.08, 0.08);
    object.position.z = T.MathUtils.clamp(object.position.z, -0.04, 0.04);
    object.position.y = T.MathUtils.clamp(object.position.y, 0, 0.15);
    const yaw = object.rotation.y;
    object.rotation.set(0, yaw, 0);
    const axis = control.axis?.match(/^[XYZ]$/)?.[0]?.toLowerCase() || 'x';
    const scale = T.MathUtils.clamp(object.scale[axis], 0.3, 2);
    object.scale.setScalar(scale);
    onTransform(selected, { position: object.position.toArray(), yaw, scale });
  });
  renderer.domElement.addEventListener('pointerdown', (event) => {
    pointer = [event.clientX, event.clientY];
    releasedDrag = false;
  });
  renderer.domElement.addEventListener('pointerup', (event) => {
    if (
      !pointer ||
      releasedDrag ||
      control.dragging ||
      isLocked() ||
      Math.hypot(event.clientX - pointer[0], event.clientY - pointer[1]) > 5
    )
      return;
    const rect = renderer.domElement.getBoundingClientRect();
    point.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      (-(event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(point, camera);
    const hits = raycaster.intersectObjects(
      [...world.instances.values()],
      true,
    );
    for (const hit of hits) {
      let object = hit.object;
      while (object && !object.userData.instanceId) object = object.parent;
      if (object) {
        selected = object.userData.instanceId;
        onSelect(selected);
        attach();
        break;
      }
    }
  });
  function setMode(next) {
    if (isLocked()) return;
    mode = next;
    document.querySelectorAll('[data-tool]').forEach((button) => {
      button.classList.toggle('selected', button.dataset.tool === mode);
      button.setAttribute('aria-pressed', String(button.dataset.tool === mode));
    });
    attach();
  }
  document
    .querySelectorAll('[data-tool]')
    .forEach((button) => (button.onclick = () => setMode(button.dataset.tool)));
  addEventListener('keydown', (event) => {
    if (
      event.target.closest('input,textarea,select,dialog') ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    const modeForKey = {
      w: 'translate',
      e: 'rotate',
      r: 'scale',
      Escape: 'select',
    }[event.key];
    if (modeForKey) {
      event.preventDefault();
      setMode(modeForKey);
    }
  });
  return {
    refresh(id) {
      selected = id;
      attach();
    },
    updateLock() {
      const locked = isLocked();
      if (control.enabled === locked) attach();
      document.querySelectorAll('[data-tool]').forEach((button) => {
        button.disabled = locked;
      });
    },
    detach() {
      control.detach();
    },
    get mode() {
      return mode;
    },
  };
}
