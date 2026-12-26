import test from 'node:test';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
import {
  checkPhotoFile,
  captureManifest,
  CAPTURE_LIMITS,
} from '../apps/studio/src/capture-model.js';
import { createCaptureArchive } from '../apps/studio/src/capture-archive.js';

const entry = (name, content, group = 'level') => ({
  file: new File([content], name, { type: 'image/jpeg' }),
  group,
  width: 2048,
  height: 1536,
  sha256: 'a'.repeat(64),
});
test('capture export preserves same-name original bytes and their manual group mapping', async () => {
  const entries = [
    entry('../../同名.jpg', 'first-original'),
    entry('../../同名.jpg', 'second-original', 'upper'),
  ];
  const blob = await createCaptureArchive(entries, {
    name: '小陶屋',
    notes: '自然光',
  });
  const files = unzipSync(new Uint8Array(await blob.arrayBuffer()));
  assert.deepEqual(Object.keys(files), [
    'images/0001.jpg',
    'images/0002.jpg',
    'capture.json',
    'README.txt',
  ]);
  assert.equal(strFromU8(files['images/0001.jpg']), 'first-original');
  assert.equal(strFromU8(files['images/0002.jpg']), 'second-original');
  const manifest = JSON.parse(strFromU8(files['capture.json']));
  assert.equal(manifest.kind, 'scene-cards-capture');
  assert.equal(manifest.object.name, '小陶屋');
  assert.equal(manifest.photos[1].group, 'upper');
  assert.equal(manifest.photos[0].originalName, '../../同名.jpg');
  assert.equal(manifest.summary.groups.detail, 0);
  assert.ok(manifest.summary.reminders.length > 0);
  assert.equal(entries[0].file.name, '../../同名.jpg');
});
test('capture boundaries and cancellation reject invalid work without changing originals', async () => {
  assert.match(checkPhotoFile({ name: 'phone.heic', size: 100 }, []), /HEIC/);
  assert.match(checkPhotoFile({ name: 'empty.jpg', size: 0 }, []), /为空/);
  assert.match(
    checkPhotoFile(
      { name: 'large.jpg', size: CAPTURE_LIMITS.fileBytes + 1 },
      [],
    ),
    /16 MiB/,
  );
  assert.match(
    checkPhotoFile({ name: 'photo.jpg', size: 1 }, Array.from({ length: 120 })),
    /120/,
  );
  assert.match(
    checkPhotoFile({ name: 'photo.jpg', size: 1 }, [
      { file: { size: CAPTURE_LIMITS.totalBytes } },
    ]),
    /160 MiB/,
  );
  assert.throws(() => captureManifest([], {}), /添加照片/);
  assert.throws(() => captureManifest([entry('x.jpg', 'x', 'bad')]), /分组/);
  const entries = [entry('x.jpg', 'keep-original')];
  const control = new AbortController();
  control.abort();
  await assert.rejects(
    createCaptureArchive(entries, {}, () => {}, control.signal),
    { name: 'AbortError' },
  );
  assert.equal(await entries[0].file.text(), 'keep-original');
  const midway = new AbortController();
  await assert.rejects(
    createCaptureArchive(
      [...entries, entry('y.jpg', 'second-original')],
      {},
      () => midway.abort(),
      midway.signal,
    ),
    { name: 'AbortError' },
  );
  assert.equal(await entries[0].file.text(), 'keep-original');
});
