// Stub adapter — interface placeholder for a future legitimate publishing method.
// It deliberately reports unavailable. Do not fabricate success.
module.exports = {
  name: 'rpcAdapter.stub (no legitimate publisher configured)',
  isAvailable() { return false; },
  async publish(preset) {
    throw new Error('Personal RPC publishing is not available. No fabricated success.');
  },
};