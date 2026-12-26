const dashboard = require('../../modules/dashboard/dashboard');
module.exports = {
  async execute(interaction, ctx) { return dashboard.open(interaction, ctx); },
  async executePrefix(message, args, ctx) { return dashboard.open(message, ctx); },
};