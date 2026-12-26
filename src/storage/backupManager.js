const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');
const MAX_BACKUPS = 10;

class BackupManager {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.backupDir = path.join(dataDir, 'backups');
    if (!fs.existsSync(this.backupDir)) fs.mkdirSync(this.backupDir, { recursive: true });
  }
  backupBeforeWrite(filePath) {
    try {
      if (!fs.existsSync(filePath)) return;
      const base = path.basename(filePath, '.json');
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const dest = path.join(this.backupDir, `${base}.${stamp}.json`);
      fs.copyFileSync(filePath, dest);
      this.prune(base);
    } catch (e) { logger.warn('backup failed:', e.message); }
  }
  prune(base) {
    try {
      const files = fs.readdirSync(this.backupDir)
        .filter(f => f.startsWith(`${base}.`) && f.endsWith('.json'))
        .sort().reverse();
      for (const old of files.slice(MAX_BACKUPS)) fs.unlinkSync(path.join(this.backupDir, old));
    } catch (e) { logger.warn('prune failed:', e.message); }
  }
  latestValid(filePath) {
    const base = path.basename(filePath, '.json');
    try {
      const files = fs.readdirSync(this.backupDir)
        .filter(f => f.startsWith(`${base}.`) && f.endsWith('.json'))
        .sort().reverse();
      for (const f of files) {
        try {
          const raw = fs.readFileSync(path.join(this.backupDir, f), 'utf8');
          JSON.parse(raw);
          return { path: path.join(this.backupDir, f), raw };
        } catch { continue; }
      }
    } catch {}
    return null;
  }
}
module.exports = { BackupManager };