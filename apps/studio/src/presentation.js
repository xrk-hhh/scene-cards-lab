import { defaultPresentation } from './model.js';

export function createPresentation({
  getScene,
  onMood,
  onChange,
  onExport,
  toast,
}) {
  const $ = (id) => document.getElementById(id);
  const dialog = $('gift-dialog');
  let received = false;
  let motion = false;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');

  function applyMood() {
    const value = getScene().presentation?.mood || 'day';
    document.body.dataset.mood = value;
    document.documentElement.style.colorScheme =
      value === 'dusk' ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content =
      value === 'dusk' ? '#203b38' : '#f5f8f4';
    for (const mood of ['day', 'dusk']) {
      $(`mood-${mood}`).classList.toggle('selected', value === mood);
      $(`mood-${mood}`).setAttribute('aria-pressed', String(value === mood));
    }
    $('mood-caption').textContent =
      value === 'day' ? '一份午后的小小风景' : '灯火亮起，等一个归来的人';
    onMood(value);
  }
  for (const mood of ['day', 'dusk'])
    $(`mood-${mood}`).onclick = () => {
      getScene().presentation ??= defaultPresentation();
      getScene().presentation.mood = mood;
      applyMood();
      onChange();
    };

  const storedPanel = new URL(location.href).searchParams.get('panel');
  function setPanel(value, updateURL = true) {
    if (!['library', 'scene', 'inspector'].includes(value)) value = 'scene';
    document.body.dataset.panel = value;
    document
      .querySelectorAll('[data-panel-target]')
      .forEach((button) =>
        button.setAttribute(
          'aria-pressed',
          String(button.dataset.panelTarget === value),
        ),
      );
    if (updateURL) {
      const url = new URL(location.href);
      if (value === 'scene') url.searchParams.delete('panel');
      else url.searchParams.set('panel', value);
      history.replaceState(null, '', url);
    }
  }
  setPanel(storedPanel, false);
  document
    .querySelectorAll('[data-panel-target]')
    .forEach(
      (button) => (button.onclick = () => setPanel(button.dataset.panelTarget)),
    );
  addEventListener('popstate', () =>
    setPanel(new URL(location.href).searchParams.get('panel'), false),
  );

  $('motion-toggle').onclick = () => {
    motion = !motion;
    if (preference.matches && motion) {
      motion = false;
      toast('系统已设置减少动效，保持静态展示');
    }
    $('motion-toggle').setAttribute('aria-pressed', String(motion));
    $('motion-toggle').classList.toggle('selected', motion);
    $('motion-toggle').title = motion ? '关闭装饰动效' : '开启装饰动效';
  };
  preference.addEventListener('change', () => {
    if (preference.matches) {
      motion = false;
      $('motion-toggle').setAttribute('aria-pressed', 'false');
      $('motion-toggle').classList.remove('selected');
    }
  });

  function open(isReceived = false) {
    received = isReceived;
    const gift = getScene().presentation?.gift || defaultPresentation().gift;
    $('gift-to').value = gift.to;
    $('gift-from').value = gift.from;
    $('gift-message').value = gift.message;
    for (const id of ['gift-to', 'gift-from', 'gift-message'])
      $(id).readOnly = received;
    $('gift-dialog-title').textContent = received
      ? '有人送来一座小小的世界'
      : '送你一座小小的世界';
    $('gift-save').textContent = received
      ? '进入这个小世界'
      : '仅保存寄语，继续编辑';
    $('gift-export').hidden = received;
    $('gift-error').textContent = '';
    dialog.showModal();
  }
  function saveMessage() {
    if (received) return;
    getScene().presentation ??= defaultPresentation();
    getScene().presentation.gift = {
      to: $('gift-to').value.trim(),
      from: $('gift-from').value.trim(),
      message: $('gift-message').value.trim(),
    };
    onChange();
  }
  $('publish').onclick = () => open();
  $('edit-message').onclick = () => open();
  $('gift-close').onclick = () => dialog.close();
  $('gift-save').onclick = () => {
    saveMessage();
    dialog.close();
    if (!received) toast('寄语已加入草稿，可继续布置或保存');
  };
  $('gift-form').onsubmit = async (event) => {
    event.preventDefault();
    if (received) return dialog.close();
    saveMessage();
    $('gift-export').disabled = true;
    $('gift-export').setAttribute('aria-busy', 'true');
    try {
      await onExport();
      dialog.close();
    } catch (error) {
      $('gift-error').textContent =
        error.message || '导出失败，请减少模型后重试';
    } finally {
      $('gift-export').disabled = false;
      $('gift-export').removeAttribute('aria-busy');
    }
  };
  return {
    refresh: applyMood,
    openReceived: () => open(true),
    setPanel,
    get reducedMotion() {
      return !motion || preference.matches;
    },
  };
}
