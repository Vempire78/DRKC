const crypto = require('crypto');
const { JsonStore } = require('../../storage/jsonStore');
const path = require('path');
const { validatePreset } = require('../creator/validator');

let _store = null;
function store() {
  if (!_store) _store = new JsonStore(path.join(__dirname, '..', '..', '..', 'data'));
  return _store;
}

async function readAll() {
  return store().read('community_presets.json', () => ({ submissions: [] }),
    (d) => d && Array.isArray(d.submissions) ? { ok: true } : { ok: false, error: 'submissions must be array' });
}
async function writeAll(data) {
  await store().write('community_presets.json', data,
    (d) => d && Array.isArray(d.submissions) ? { ok: true } : { ok: false, error: 'submissions must be array' });
}

async function submit(userId, presetId) {
  const personal = store().read('personal_presets.json', () => ({ presets: [] }));
  const preset = personal.presets.find(p => p.id === presetId);
  if (!preset) return { error: 'Preset not found' };
  if (preset.ownerId !== userId) return { error: 'You can only submit your own presets' };

  const v = validatePreset(preset.activity);
  if (!v.ok) return { error: `Preset failed validation: ${v.errors.join(', ')}` };

  const data = await readAll();
  const submission = {
    id: crypto.randomUUID(),
    presetSnapshot: { name: preset.name, activity: preset.activity },
    submittedBy: userId,
    status: 'pending',
    reviewedBy: null,
    reviewedAt: null,
    createdAt: new Date().toISOString(),
  };
  data.submissions.push(submission);
  await writeAll(data);
  return { submission };
}

async function listApproved() {
  const data = await readAll();
  return data.submissions.filter(s => s.status === 'approved');
}
async function listPending() {
  const data = await readAll();
  return data.submissions.filter(s => s.status === 'pending');
}

async function approve(ownerId, submissionId) {
  const data = await readAll();
  const s = data.submissions.find(x => x.id === submissionId);
  if (!s) return { error: 'Submission not found' };
  s.status = 'approved';
  s.reviewedBy = ownerId;
  s.reviewedAt = new Date().toISOString();
  await writeAll(data);
  return { ok: true };
}
async function reject(ownerId, submissionId) {
  const data = await readAll();
  const s = data.submissions.find(x => x.id === submissionId);
  if (!s) return { error: 'Submission not found' };
  s.status = 'rejected';
  s.reviewedBy = ownerId;
  s.reviewedAt = new Date().toISOString();
  await writeAll(data);
  return { ok: true };
}

async function importCopy(userId, submissionId) {
  const data = await readAll();
  const s = data.submissions.find(x => x.id === submissionId && x.status === 'approved');
  if (!s) return { error: 'Approved submission not found' };
  const personal = store().read('personal_presets.json', () => ({ presets: [] }));
  const copy = {
    id: crypto.randomUUID(),
    ownerId: userId,
    name: s.presetSnapshot?.name || 'Imported preset',
    activity: JSON.parse(JSON.stringify(s.presetSnapshot?.activity || {})),
    collection: null,
    favourite: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  personal.presets.push(copy);
  await store().write('personal_presets.json', personal,
    (d) => d && Array.isArray(d.presets) ? { ok: true } : { ok: false, error: 'presets must be array' });
  return { preset: copy };
}

async function isOwnerCheck(userId) {
  return userId === (process.env.OWNER_ID || null);
}

module.exports = { submit, listApproved, listPending, approve, reject, importCopy, isOwnerCheck };