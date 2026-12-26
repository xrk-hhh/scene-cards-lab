let database;
async function open() {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('scene-cards', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('scenes');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(new Error('无法打开本地存储，请允许网站保存数据'));
  });
  return database;
}
export async function writeScene(key, value) {
  const db = await open();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction('scenes', 'readwrite');
    transaction.objectStore('scenes').put(value, key);
    transaction.oncomplete = resolve;
    transaction.onerror = () =>
      reject(new Error('本地保存失败，可能存储空间不足；请导出内容包'));
    transaction.onabort = transaction.onerror;
  });
}
export async function readScene(key) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const request = db.transaction('scenes').objectStore('scenes').get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('读取本地场景失败'));
  });
}
