const logger = require('../../utils/logger');
const rotation = require('./rotationManager');

let timer = null;
let started = false;

async function tick() {
  try {
    const cfg = await rotation.getConfig();
    if (!cfg.enabled || !cfg.presetIds.length) return;
    await rotation.next();
    logger.debug('rotation tick — advanced (config management only, not published)');
  } catch (e) { logger.error('rotation tick error:', e); }
}

async function startScheduler() {
  if (started) return;
  started = true;
  try {
    const cfg = await rotation.getConfig();
    if (cfg.enabled && cfg.intervalMs >= 5000) {
      timer = setInterval(tick, cfg.intervalMs);
      logger.info(`Rotation scheduler started (${cfg.intervalMs}ms)`);
    } else {
      logger.info('Rotation scheduler idle (rotation not enabled or interval too small)');
    }
  } catch (e) { logger.error('scheduler start error:', e); }
}

function stopScheduler() {
  if (timer) { clearInterval(timer); timer = null; }
  started = false;
}

module.exports = { startScheduler, stopScheduler, tick };