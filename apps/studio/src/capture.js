import './capture.css';
import {
  CAPTURE_GROUPS,
  captureSummary,
  checkPhotoFile,
} from './capture-model.js';
import { createCaptureArchive } from './capture-archive.js';

const $ = (id) => document.getElementById(id);
const entries = [];
const compact = matchMedia('(max-width: 760px)');
$('capture-route').open = !compact.matches;
compact.addEventListener('change', (event) => {
  $('capture-route').open = !event.matches;
});
let busy = false,
  dirty = false,
  controller,
  previewURL,
  archiveURL;
const issues = [];
const formatBytes = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KiB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MiB`;
function markChanged() {
  dirty = true;
  $('download-capture').hidden = true;
  $('download-capture').removeAttribute('href');
  if (archiveURL) URL.revokeObjectURL(archiveURL);
  archiveURL = null;
}

function setBusy(value) {
  busy = value;
  $('add-photos').disabled = value;
  $('export-capture').disabled = value || !entries.length;
  $('cancel-capture').hidden = !value;
  $('capture-progress').hidden = !value;
  $('capture-workbench')?.setAttribute('aria-busy', String(value));
  for (const element of document.querySelectorAll(
    '#photo-grid button,#photo-grid select,#capture-name,#capture-notes,#capture-group',
  ))
    element.disabled = value;
}
function announce(message) {
  $('capture-status').textContent = message;
}
function updateSummary() {
  const summary = captureSummary(entries);
  $('capture-count').textContent = entries.length
    ? `${summary.count} 张照片 / ${formatBytes(summary.bytes)}`
    : '还没有照片';
  $('capture-empty').hidden = !!entries.length;
  $('export-capture').disabled = busy || !entries.length;
  $('capture-review').hidden = !entries.length;
  const reminders = [...summary.reminders];
  if (!reminders.length)
    reminders.push('已包含三组照片，请逐张确认视角与清晰度。');
  $('capture-reminders').replaceChildren(
    ...reminders.map((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }),
  );
}
function renderIssues() {
  $('capture-issues').hidden = !issues.length;
  $('issues-summary').textContent = `${issues.length} 个文件未加入，查看原因`;
  $('issue-list').replaceChildren(
    ...issues.map((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }),
  );
}
function addPhotoCard(entry) {
  const li = document.createElement('li');
  li.className = 'photo-card';
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'photo-open';
  open.setAttribute('aria-label', `放大查看 ${entry.file.name}`);
  const image = document.createElement('img');
  image.src = entry.thumbnailURL;
  image.alt = '';
  image.width = 400;
  image.height = 300;
  open.append(image);
  const name = document.createElement('strong');
  name.textContent = entry.file.name;
  const size = document.createElement('p');
  size.textContent = `${entry.width} × ${entry.height} / ${formatBytes(entry.file.size)}`;
  const label = document.createElement('label');
  label.textContent = '照片分组';
  const select = document.createElement('select');
  select.setAttribute('aria-label', `${entry.file.name} 的分组`);
  for (const [value, text] of Object.entries(CAPTURE_GROUPS)) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    select.append(option);
  }
  select.value = entry.group;
  select.onchange = () => {
    entry.group = select.value;
    markChanged();
    updateSummary();
  };
  label.append(select);
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'photo-remove';
  remove.textContent = '移除';
  remove.setAttribute('aria-label', `移除 ${entry.file.name}`);
  remove.onclick = () => {
    const index = entries.indexOf(entry);
    entries.splice(index, 1);
    URL.revokeObjectURL(entry.thumbnailURL);
    li.remove();
    markChanged();
    updateSummary();
    const next = $('photo-grid').children[Math.min(index, entries.length - 1)];
    (next?.querySelector('button') || $('add-photos')).focus();
    announce(`已移除 ${entry.file.name}，保留 ${entries.length} 张。`);
  };
  const info = document.createElement('div');
  info.className = 'photo-info';
  info.append(name, size, label, remove);
  li.append(open, info);
  $('photo-grid').append(li);
  open.onclick = () => {
    previewURL = URL.createObjectURL(entry.file);
    $('photo-dialog-title').textContent = entry.file.name;
    $('photo-dialog-info').textContent =
      `${CAPTURE_GROUPS[entry.group]} / ${entry.width} × ${entry.height}`;
    $('photo-preview').src = previewURL;
    $('photo-preview').alt = entry.file.name;
    $('photo-dialog').showModal();
  };
}
$('photo-dialog').addEventListener('close', () => {
  $('photo-preview').removeAttribute('src');
  if (previewURL) URL.revokeObjectURL(previewURL);
  previewURL = null;
});
async function inspectPhoto(file, signal) {
  if (!crypto.subtle)
    throw new Error(
      '本地文件检查需要 localhost 或可信 HTTPS，请从安全地址打开',
    );
  const bytes = await file.arrayBuffer();
  signal.throwIfAborted();
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const sha256 = [...new Uint8Array(digest)]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('');
  if (entries.some((entry) => entry.sha256 === sha256))
    throw new Error('与已添加照片的内容完全相同');
  let bitmap, thumbnailURL;
  try {
    bitmap = await createImageBitmap(file);
    signal.throwIfAborted();
    if (bitmap.width * bitmap.height > 48_000_000)
      throw new Error('照片超过 4800 万像素，请先缩小副本');
    const scale = Math.min(400 / bitmap.width, 300 / bitmap.height, 1);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas
      .getContext('2d')
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.8),
    );
    signal.throwIfAborted();
    if (!blob) throw new Error('不能生成缩略图，请转换为标准 JPG 后重试');
    thumbnailURL = URL.createObjectURL(blob);
    return {
      file,
      sha256,
      width: bitmap.width,
      height: bitmap.height,
      thumbnailURL,
      group: $('capture-group').value,
    };
  } finally {
    bitmap?.close();
  }
}
$('add-photos').onclick = () => $('photo-files').click();
$('photo-files').onchange = async () => {
  if (busy) return;
  const files = [...$('photo-files').files];
  $('photo-files').value = '';
  if (!files.length) return;
  markChanged();
  controller = new AbortController();
  setBusy(true);
  issues.length = 0;
  renderIssues();
  let added = 0;
  try {
    for (let i = 0; i < files.length; i++) {
      controller.signal.throwIfAborted();
      const file = files[i];
      announce(`正在检查 ${i + 1} / ${files.length}：${file.name}`);
      try {
        const problem = checkPhotoFile(file, entries);
        if (problem) throw new Error(problem);
        const entry = await inspectPhoto(file, controller.signal);
        entries.push(entry);
        addPhotoCard(entry);
        added++;
        dirty = true;
      } catch (error) {
        if (controller.signal.aborted) throw error;
        const reason =
          error.name === 'InvalidStateError'
            ? '照片无法解码，可能已损坏或格式不受支持'
            : error.message;
        issues.push(`${file.name}：${reason}`);
      }
      $('capture-progress').value = ((i + 1) / files.length) * 100;
      updateSummary();
    }
    announce(
      `新增 ${added} 张，保留 ${entries.length} 张照片。${issues.length ? `${issues.length} 个文件未加入，请查看原因。` : '可继续添加其他视角。'}`,
    );
  } catch (error) {
    announce(
      controller.signal.aborted
        ? `已停止，保留已添加的 ${entries.length} 张照片。`
        : `检查失败：${error.message}`,
    );
  } finally {
    renderIssues();
    setBusy(false);
    updateSummary();
  }
};
$('cancel-capture').onclick = () => controller?.abort();
for (const id of ['capture-name', 'capture-notes'])
  $(id).oninput = () => {
    markChanged();
  };
$('export-capture').onclick = async () => {
  if (busy || !entries.length) return;
  markChanged();
  controller = new AbortController();
  setBusy(true);
  announce('正在整理原图…');
  try {
    const blob = await createCaptureArchive(
      entries,
      { name: $('capture-name').value, notes: $('capture-notes').value },
      (done, total) => {
        $('capture-progress').value = (done / total) * 100;
        announce(`正在打包原图 ${done} / ${total}`);
      },
      controller.signal,
    );
    controller.signal.throwIfAborted();
    archiveURL = URL.createObjectURL(blob);
    $('download-capture').href = archiveURL;
    $('download-capture').hidden = false;
    announce(
      `已整理 ${entries.length} 张原图与分组清单。点击“下载已整理素材包”保存到本机。`,
    );
  } catch (error) {
    announce(
      controller.signal.aborted
        ? '已取消导出，照片仍在本页。'
        : `导出失败：${error.message}。照片仍在，可减少数量后重试。`,
    );
  } finally {
    setBusy(false);
    if (!$('download-capture').hidden) $('download-capture').focus();
    else $('export-capture').focus();
  }
};
$('download-capture').onclick = () => {
  dirty = false;
  announce(`已发起 ${entries.length} 张原图的素材包下载，请确认文件已保存。`);
};
addEventListener('beforeunload', (event) => {
  if (!dirty && !busy) return;
  event.preventDefault();
  event.returnValue = '';
});
addEventListener('pagehide', (event) => {
  if (event.persisted) return;
  controller?.abort();
  for (const entry of entries) URL.revokeObjectURL(entry.thumbnailURL);
  if (archiveURL) URL.revokeObjectURL(archiveURL);
});
updateSummary();
