const logger = require('../utils/logger');

class Authorization {
  constructor(store) {
    this.store = store;
    this.ownerId = process.env.OWNER_ID || null;
    if (!this.ownerId) logger.warn('OWNER_ID not set. Owner-only commands will not work.');
  }
  async getAuthorizedUsers() {
    const d = this.store.read('authorized_users.json', () => ({ users: [] }),
      (x) => x && Array.isArray(x.users) ? { ok: true } : { ok: false, error: 'users must be array' });
    return d.users;
  }
  async getAuthorizedRoles() {
    const d = this.store.read('authorized_roles.json', () => ({ roles: [] }),
      (x) => x && Array.isArray(x.roles) ? { ok: true } : { ok: false, error: 'roles must be array' });
    return d.roles;
  }
  async isOwner(userId) { return userId === this.ownerId; }
  async isAuthorized(source) {
    const userId = source.user?.id || source.author?.id;
    if (!userId) return { ok: false, reason: 'no user' };
    if (userId === this.ownerId) return { ok: true, reason: 'owner' };
    const users = await this.getAuthorizedUsers();
    if (users.some(u => u.id === userId)) return { ok: true, reason: 'authorized_user' };
    const roles = await this.getAuthorizedRoles();
    if (roles.length) {
      const memberRoles = source.member?.roles?.cache;
      if (memberRoles) {
        for (const r of roles) {
          if (memberRoles.has(r.id)) return { ok: true, reason: `role:${r.id}` };
        }
      }
    }
    return { ok: false, reason: 'not_authorized' };
  }
}
module.exports = { Authorization };