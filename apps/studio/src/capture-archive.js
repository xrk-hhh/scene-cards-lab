import { captureManifest } from './capture-model.js';

export async function createCaptureArchive(
  entries,
  metadata,
  onProgress = () => {},
  signal,
) {
  const manifest = captureManifest(entries, metadata);
  const { Zip, ZipPassThrough, strToU8 } = await import('fflate');
  signal?.throwIfAborted();
  const chunks = [];
  let finish, fail;
  const complete = new Promise((resolve, reject) => {
    finish = resolve;
    fail = reject;
  });
  const zip = new Zip((error, bytes, final) => {
    if (error) return fail(error);
    chunks.push(bytes);
    if (final) finish(new Blob(chunks, { type: 'application/zip' }));
  });
  const textFile = (path, text) => {
    const stream = new ZipPassThrough(path);
    zip.add(stream);
    stream.push(strToU8(text), true);
  };
  try {
    for (let index = 0; index < entries.length; index++) {
      const stream = new ZipPassThrough(manifest.photos[index].path);
      zip.add(stream);
      const file = entries[index].file;
      for (let offset = 0; offset < file.size; offset += 256 * 1024) {
        signal?.throwIfAborted();
        const chunk = new Uint8Array(
          await file.slice(offset, offset + 256 * 1024).arrayBuffer(),
        );
        signal?.throwIfAborted();
        stream.push(chunk, offset + chunk.length === file.size);
      }
      onProgress(index + 1, entries.length);
    }
    textFile('capture.json', JSON.stringify(manifest, null, 2) + '\n');
    textFile(
      'README.txt',
      `拾景 · 拍摄素材包\n\n物件：${manifest.object.name}\n\nimages/：按序编号的原始照片，字节与EXIF保持原样。\ncapture.json：原名、人工分组、尺寸和SHA-256对照。\n\n下一步：解压后将 images 文件夹交给 COLMAP / Meshroom。先查看全部照片，排除模糊、反光和缺少重叠的视角；本页面没有验证视角覆盖或完成模型重建。\nCOLMAP：https://colmap.github.io/tutorial.html\nMeshroom：https://alicevision.org/#meshroom\n\n重建后在建模工具裁剪、减面、设置轴心并导出纹理内嵌的GLB。返回拾景工作室导入，单GLB不超过8MiB与15万三角形。\n\n照片原图可能含EXIF位置等信息；请在自行分享前检查。此包仅从本机下载，不自动上传。\n`,
    );
    zip.end();
    return await complete;
  } catch (error) {
    zip.terminate();
    chunks.length = 0;
    // All work above is local; a canceled export leaves the selected originals intact.
    throw error;
  }
}
