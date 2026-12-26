class Permissions {
  constructor(auth) { this.auth = auth; }
  async canManageCommunity(userId) { return await this.auth.isOwner(userId); }
  async canAccessPreset(userId, preset) {
    if (await this.auth.isOwner(userId)) return true;
    return preset.ownerId === userId;
  }
}
module.exports = { Permissions };