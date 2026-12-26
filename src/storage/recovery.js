const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

function quarantine(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dest = `${filePath}.corrupt.${stamp}.json`;
    fs.renameSync(filePath, dest);
    return dest;
  } catch (e) {
    logger.error('quarantine failed:', e.message);
    return null;
  }
}

function atomicWriteFileSync(filePath, content) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmp = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, filePath);
}

module.exports = { quarantine, atomicWriteFileSync };