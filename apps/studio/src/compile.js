import { Compiler } from '../vendor/mindar/mindar-image.prod.js';

const status = document.querySelector('#progress');
document.querySelector('#compile').onclick = async () => {
  const button = document.querySelector('#compile');
  button.disabled = true;
  try {
    const images = await Promise.all(
      ['a', 'b', 'c'].map(
        (letter) =>
          new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = reject;
            image.src = `/targets/card-${letter}.svg`;
          }),
      ),
    );
    status.textContent = '正在初始化 GPU 与编译线程…';
    const compiler = new Compiler();
    await compiler.compileImageTargets(images, (progress) => {
      status.textContent = `编译中 ${progress.toFixed(1)}%`;
    });
    const bytes = new Uint8Array(await compiler.exportData());
    window.compiledTargets = {
      bytes: bytes.length,
      base64: () => {
        let binary = '';
        for (const byte of bytes) binary += String.fromCharCode(byte);
        return btoa(binary);
      },
    };
    const url = URL.createObjectURL(
      new Blob([bytes], { type: 'application/octet-stream' }),
    );
    const download = document.querySelector('#download');
    download.disabled = false;
    download.onclick = () => {
      const link = document.createElement('a');
      link.href = url;
      link.download = 'scene-cards.mind';
      link.click();
    };
    status.textContent = `编译完成 · 3 张目标 · ${(bytes.length / 1024).toFixed(1)} KiB`;
  } catch (error) {
    status.textContent = `编译失败：${error.message || error}`;
    button.disabled = false;
    console.error(error);
  }
};
