const adapter = require('./rpcAdapter.stub');

async function getStatus() {
  return {
    adapterName: adapter.name,
    state: adapter.isAvailable() ? 'available' : 'not_configured',
    detail: adapter.isAvailable()
      ? 'Adapter is available.'
      : 'Personal Rich Presence publishing is not available in this deployment. No officially supported server-side mechanism exists within Pterodactyl-only constraints. Preset creation, rotation, and community features remain fully functional. Self-botting and user-token automation are prohibited and will not be implemented.',
  };
}
module.exports = { getStatus };