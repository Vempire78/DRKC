const logger = require('../utils/logger');
function attach(client) {
  client.on('error', (e) => logger.error('client error:', e));
  client.on('warn', (msg) => logger.warn('client warn:', msg));
  client.on('shardError', (e) => logger.error('shard error:', e));
  process.on('unhandledRejection', (e) => logger.error('unhandledRejection:', e));
  process.on('uncaughtException', (e) => logger.error('uncaughtException:', e));
}
module.exports = { attach };