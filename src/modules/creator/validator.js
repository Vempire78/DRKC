const { LIMITS } = require('../../config/constants');

function validatePreset(p) {
  const errors = [];
  if (!p || typeof p !== 'object') return { ok: false, errors: ['preset must be an object'] };
  if (!p.name || typeof p.name !== 'string') errors.push('name is required');
  if (typeof p.name === 'string' && p.name.length > LIMITS.NAME_MAX) errors.push(`name exceeds ${LIMITS.NAME_MAX}`);
  if (p.details && p.details.length > LIMITS.DETAILS_MAX) errors.push(`details exceeds ${LIMITS.DETAILS_MAX}`);
  if (p.state && p.state.length > LIMITS.STATE_MAX) errors.push(`state exceeds ${LIMITS.STATE_MAX}`);
  if (p.assets) {
    for (const k of ['largeImage', 'smallImage']) {
      const v = p.assets[k];
      if (v && v.length > LIMITS.IMAGE_KEY_MAX) errors.push(`${k} exceeds ${LIMITS.IMAGE_KEY_MAX}`);
      if (v && /^https?:\/\//i.test(v)) errors.push(`${k} must be an application asset key, not a URL`);
    }
    for (const k of ['largeText', 'smallText']) {
      const v = p.assets[k];
      if (v && v.length > LIMITS.IMAGE_TEXT_MAX) errors.push(`${k} exceeds ${LIMITS.IMAGE_TEXT_MAX}`);
    }
  }
  if (p.timestamps) {
    const { mode, start, end } = p.timestamps;
    if (!['none', 'elapsed', 'countdown'].includes(mode)) errors.push('timestamps.mode invalid');
    if (mode === 'elapsed' && !Number.isFinite(start)) errors.push('elapsed requires numeric start');
    if (mode === 'countdown' && !Number.isFinite(end)) errors.push('countdown requires numeric end');
    if (mode === 'countdown' && Number.isFinite(start) && start >= end) errors.push('start must be before end');
  }
  if (p.party) {
    const { current, max } = p.party;
    if (current !== null && current !== undefined && (!Number.isInteger(current) || current < 0)) errors.push('party.current must be non-negative integer');
    if (max !== null && max !== undefined && (!Number.isInteger(max) || max < 1)) errors.push('party.max must be positive integer');
    if (Number.isFinite(current) && Number.isFinite(max) && current > max) errors.push('party.current cannot exceed party.max');
  }
  if (Array.isArray(p.buttons)) {
    if (p.buttons.length > 2) errors.push('at most 2 buttons');
    for (const b of p.buttons) {
      if (!b.label || b.label.length > LIMITS.BUTTON_LABEL_MAX) errors.push(`button label must be 1-${LIMITS.BUTTON_LABEL_MAX} chars`);
      if (!b.url || !/^https?:\/\//i.test(b.url)) errors.push('button url must start with http(s)://');
      if (b.url && b.url.length > LIMITS.BUTTON_URL_MAX) errors.push(`button url exceeds ${LIMITS.BUTTON_URL_MAX}`);
    }
  }
  return { ok: errors.length === 0, errors };
}

function validatePresetName(name) {
  if (!name || typeof name !== 'string') return { ok: false, error: 'Preset name is required' };
  if (name.length > LIMITS.PRESET_NAME_MAX) return { ok: false, error: `Preset name must be ${LIMITS.PRESET_NAME_MAX} chars or fewer` };
  return { ok: true };
}
module.exports = { validatePreset, validatePresetName };