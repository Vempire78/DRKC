function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

const DEFAULT_SETTINGS = { version: 1, prefix: '+', ownerId: null, communityReviewChannelId: null, updatedAt: null };
const DEFAULT_AUTHORIZED_USERS = { users: [] };
const DEFAULT_AUTHORIZED_ROLES = { roles: [] };
const DEFAULT_PERSONAL_PRESETS = { presets: [] };
const DEFAULT_COMMUNITY_PRESETS = { submissions: [] };
const DEFAULT_ROTATION = {
  rotation: { enabled: false, presetIds: [], intervalMs: 60000, currentIndex: 0, mode: 'automatic', updatedAt: null },
};
const DEFAULT_ACTIVITY_HISTORY = { events: [] };

const validateSettings = (d) => isObj(d) ? { ok: true } : { ok: false, error: 'settings root must be object' };
const validateAuthorizedUsers = (d) => isObj(d) && Array.isArray(d.users) ? { ok: true } : { ok: false, error: 'users must be array' };
const validateAuthorizedRoles = (d) => isObj(d) && Array.isArray(d.roles) ? { ok: true } : { ok: false, error: 'roles must be array' };
const validatePersonalPresets = (d) => isObj(d) && Array.isArray(d.presets) ? { ok: true } : { ok: false, error: 'presets must be array' };
const validateCommunityPresets = (d) => isObj(d) && Array.isArray(d.submissions) ? { ok: true } : { ok: false, error: 'submissions must be array' };
const validateRotation = (d) => isObj(d) && isObj(d.rotation) ? { ok: true } : { ok: false, error: 'rotation must be object' };
const validateActivityHistory = (d) => isObj(d) && Array.isArray(d.events) ? { ok: true } : { ok: false, error: 'events must be array' };

module.exports = {
  DEFAULT_SETTINGS, DEFAULT_AUTHORIZED_USERS, DEFAULT_AUTHORIZED_ROLES,
  DEFAULT_PERSONAL_PRESETS, DEFAULT_COMMUNITY_PRESETS, DEFAULT_ROTATION, DEFAULT_ACTIVITY_HISTORY,
  validateSettings, validateAuthorizedUsers, validateAuthorizedRoles,
  validatePersonalPresets, validateCommunityPresets, validateRotation, validateActivityHistory,
};