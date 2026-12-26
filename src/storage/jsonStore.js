const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');
const { BackupManager } = require('./backupManager');
const { quarantine, atomicWriteFileSync } = require('./recovery');

class JsonStore {
  constructor(dataDir) {
    this.dataDir = dataDir;
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    this.backups = new BackupManager(dataDir);
    this.queues = new Map();
  }
  path(file) { return path.join(this.dataDir, file); }
  enqueue(file, fn) {
    const prev = this.queues.get(file) || Promise.resolve();
    const next = prev.then(fn, fn);
    this.queues.set(file, next.catch(() => {}));
    return next;
  }
  read(file, defaultFactory, validate) {
    const p = this.path(file);
    try {
      if (!fs.existsSync(p)) {
        const def = defaultFactory();
        atomicWriteFileSync(p, JSON.stringify(def, null, 2));
        return def;
      }
      const raw = fs.readFileSync(p, 'utf8');
      const parsed = JSON.parse(raw);
      if (validate) {
        const r = validate(parsed);
        if (!r.ok) throw new Error(`schema invalid: ${r.error}`);
      }
      return parsed;
    } catch (e) {
      logger.warn(`read ${file} failed (${e.message}) — recovering`);
      quarantine(p);
      const backup = this.backups.latestValid(p);
      if (backup) {
        try {
          const parsed = JSON.parse(backup.raw);
          if (!validate || validate(parsed).ok) {
            atomicWriteFileSync(p, backup.raw);
            logger.info(`recovered ${file} from ${backup.path}`);
            return parsed;
          }
        } catch {}
      }
      const def = defaultFactory();
      atomicWriteFileSync(p, JSON.stringify(def, null, 2));
      logger.warn(`reinitialized ${file}`);
      return def;
    }
  }
  write(file, data, validate) {
    return this.enqueue(file, async () => {
      if (validate) {
        const r = validate(data);
        if (!r.ok) throw new Error(`refusing write ${file}: ${r.error}`);
      }
      const p = this.path(file);
      this.backups.backupBeforeWrite(p);
      atomicWriteFileSync(p, JSON.stringify(data, null, 2));
      return true;
    });
  }
}
module.exports = { JsonStore };