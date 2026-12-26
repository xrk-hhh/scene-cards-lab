export const CAPTURE_LIMITS = {
  files: 120,
  fileBytes: 16 * 1024 * 1024,
  totalBytes: 160 * 1024 * 1024,
};
export const CAPTURE_GROUPS = {
  level: '平视环绕',
  upper: '俯视环绕',
  detail: '顶部与补拍',
};
export function photoExtension(name) {
  const extension = name.split('.').at(-1).toLowerCase();
  return ['jpg', 'jpeg', 'png', 'webp'].includes(extension) ? extension : null;
}
export function checkPhotoFile(file, entries) {
  if (!photoExtension(file.name))
    return '请选择 JPG、PNG 或 WebP；HEIC 请先转换';
  if (!file.size) return '文件为空';
  if (file.size > CAPTURE_LIMITS.fileBytes) return '单张照片不能超过 16 MiB';
  if (entries.length >= CAPTURE_LIMITS.files) return '本次最多整理 120 张照片';
  if (
    entries.reduce((sum, item) => sum + item.file.size, 0) + file.size >
    CAPTURE_LIMITS.totalBytes
  )
    return '本次照片总量不能超过 160 MiB，请分批整理';
  return null;
}
export function captureSummary(entries) {
  const groups = Object.fromEntries(
    Object.keys(CAPTURE_GROUPS).map((key) => [key, 0]),
  );
  for (const item of entries) groups[item.group]++;
  const reminders = [];
  if (entries.length < 40)
    reminders.push('目前不足 40 张，可继续补拍环绕视角。');
  for (const [key, label] of Object.entries(CAPTURE_GROUPS))
    if (!groups[key]) reminders.push(`尚未整理${label}照片。`);
  if (entries.some((item) => item.width * item.height < 2_000_000))
    reminders.push('有照片低于 200 万像素，请放大检查细节。');
  return {
    count: entries.length,
    bytes: entries.reduce((sum, item) => sum + item.file.size, 0),
    groups,
    reminders,
  };
}
export function captureManifest(entries, { name = '', notes = '' } = {}) {
  if (!entries.length) throw new Error('请先添加照片');
  if (name.length > 60 || notes.length > 600)
    throw new Error('物件名或备注超过长度限制');
  const checked = [];
  const photos = entries.map((entry, index) => {
    const error = checkPhotoFile(entry.file, checked);
    if (error) throw new Error(error);
    if (!CAPTURE_GROUPS[entry.group]) throw new Error('照片分组无效');
    if (
      !Number.isInteger(entry.width) ||
      !Number.isInteger(entry.height) ||
      entry.width < 1 ||
      entry.height < 1
    )
      throw new Error('照片尺寸无效');
    if (!/^[a-f0-9]{64}$/.test(entry.sha256)) throw new Error('照片校验值无效');
    checked.push(entry);
    return {
      path: `images/${String(index + 1).padStart(4, '0')}.${photoExtension(entry.file.name)}`,
      originalName: entry.file.name,
      group: entry.group,
      bytes: entry.file.size,
      width: entry.width,
      height: entry.height,
      sha256: entry.sha256,
    };
  });
  return {
    schemaVersion: 1,
    kind: 'scene-cards-capture',
    object: { name: name.trim() || '未命名实物', notes: notes.trim() },
    summary: captureSummary(entries),
    photos,
  };
}
