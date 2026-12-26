const { JsonStore } = require('../../storage/jsonStore');
const path = require('path');

let _store = null;
function store() {
  if (!_store) _store = new JsonStore(path.join(__dirname, '..', '..', '..', 'data'));
  return _store;
}

async function readAll() {
  return store().read('rotation.json', () => ({
    rotation: { enabled: false, presetIds: [], intervalMs: 60000, currentIndex: 0, mode: 'automatic', updatedAt: null },
  }), (d) => d && d.rotation ? { ok: true } : { ok: false, error: 'rotation must exist' });
}
async function writeAll(data) {
  await store().write('rotation.json', data,
    (d) => d && d.rotation ? { ok: true } : { ok: false, error: 'rotation must exist' });
}

async function getConfig() {
  return (await readAll()).rotation;
}
async function toggle() {
  const data = await readAll();
  data.rotation.enabled = !data.rotation.enabled;
  data.rotation.updatedAt = new Date().toISOString();
  await writeAll(data);
  return { enabled: data.rotation.enabled };
}
async function next() {
  const data = await readAll();
  if (data.rotation.presetIds.length === 0) return { message: 'No presets in rotation.' };
  data.rotation.currentIndex = (data.rotation.currentIndex + 1) % data.rotation.presetIds.length;
  data.rotation.updatedAt = new Date().toISOString();
  await writeAll(data);
  return { message: `Advanced to index ${data.rotation.currentIndex}.` };
}
async function prev() {
  const data = await readAll();
  if (data.rotation.presetIds.length === 0) return { message: 'No presets in rotation.' };
  const len = data.rotation.presetIds.length;
  data.rotation.currentIndex = (data.rotation.currentIndex - 1 + len) % len;
  data.rotation.updatedAt = new Date().toISOString();
  await writeAll(data);
  return { message: `Moved to index ${data.rotation.currentIndex}.` };
}
async function stop() {
  const data = await readAll();
  data.rotation.enabled = false;
  data.rotation.updatedAt = new Date().toISOString();
  await writeAll(data);
  return { ok: true };
}

module.exports = { getConfig, toggle, next, prev, stop, readAll, writeAll };