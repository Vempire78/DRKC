const crypto = require('crypto');
const { JsonStore } = require('../../storage/jsonStore');
const path = require('path');

let _store = null;
function store() {
  if (!_store) {
    _store = new JsonStore(path.join(__dirname, '..', '..', '..', 'data'));
  }
  return _store;
}

function emptyPreset() {
  return {
    name: '',
    type: 0,
    details: null,
    state: null,
    assets: { largeImage: null, largeText: null, smallImage: null, smallText: null },
    timestamps: { mode: 'none', start: null, end: null },
    party: { id: null, current: null, max: null },
    buttons: [],
  };
}

async function readAllPersonal() {
  return store().read('personal_presets.json', () => ({ presets: [] }),
    (d) => d && Array.isArray(d.presets) ? { ok: true } : { ok: false, error: 'presets must be array' });
}

async function writeAllPersonal(data) {
  await store().write('personal_presets.json', data,
    (d) => d && Array.isArray(d.presets) ? { ok: true } : { ok: false, error: 'presets must be array' });
}

async function createPreset(ownerId, presetName, activity) {
  const data = await readAllPersonal();
  const preset = {
    id: crypto.randomUUID(),
    ownerId,
    name: presetName,
    activity,
    collection: null,
    favourite: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  data.presets.push(preset);
  await writeAllPersonal(data);
  await logEvent('created', preset.id, ownerId);
  return preset;
}

async function getPreset(presetId, userId) {
  const data = await readAllPersonal();
  const p = data.presets.find(x => x.id === presetId);
  if (!p) return { error: 'not_found' };
  if (p.ownerId !== userId) return { error: 'forbidden' };
  return { preset: p };
}

async function updatePreset(presetId, userId, patch) {
  const data = await readAllPersonal();
  const idx = data.presets.findIndex(x => x.id === presetId);
  if (idx === -1) return { error: 'not_found' };
  if (data.presets[idx].ownerId !== userId) return { error: 'forbidden' };
  data.presets[idx] = { ...data.presets[idx], ...patch, updatedAt: new Date().toISOString() };
  await writeAllPersonal(data);
  await logEvent('edited', presetId, userId);
  return { preset: data.presets[idx] };
}

async function deletePreset(presetId, userId) {
  const data = await readAllPersonal();
  const p = data.presets.find(x => x.id === presetId);
  if (!p) return { error: 'not_found' };
  if (p.ownerId !== userId) return { error: 'forbidden' };
  data.presets = data.presets.filter(x => x.id !== presetId);
  await writeAllPersonal(data);
  await logEvent('deleted', presetId, userId);
  return { ok: true };
}

async function duplicatePreset(presetId, userId) {
  const { preset, error } = await getPreset(presetId, userId);
  if (error) return { error };
  const copy = {
    ...preset,
    id: crypto.randomUUID(),
    name: `${preset.name} (copy)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const data = await readAllPersonal();
  data.presets.push(copy);
  await writeAllPersonal(data);
  return { preset: copy };
}

async function listPresets(userId) {
  const data = await readAllPersonal();
  return data.presets.filter(p => p.ownerId === userId);
}

async function logEvent(type, presetId, actorId) {
  try {
    const data = store().read('activity_history.json', () => ({ events: [] }),
      (d) => d && Array.isArray(d.events) ? { ok: true } : { ok: false, error: 'events must be array' });
    data.events.push({ type, presetId, actorId, timestamp: new Date().toISOString() });
    await store().write('activity_history.json', data,
      (d) => d && Array.isArray(d.events) ? { ok: true } : { ok: false, error: 'events must be array' });
  } catch (e) { /* logging is best-effort */ }
}

module.exports = {
  store, emptyPreset,
  readAllPersonal, writeAllPersonal,
  createPreset, getPreset, updatePreset, deletePreset, duplicatePreset, listPresets, logEvent,
};