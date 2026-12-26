const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const CURRENT = LEVELS[(process.env.LOG_LEVEL || 'info').toLowerCase()] ?? 1;
const ts = () => new Date().toISOString();

module.exports = {
  debug: (...a) => { if (CURRENT <= 0) console.log(`[${ts()}] [DEBUG]`, ...a); },
  info:  (...a) => { if (CURRENT <= 1) console.log(`[${ts()}] [INFO]`, ...a); },
  warn:  (...a) => { if (CURRENT <= 2) console.warn(`[${ts()}] [WARN]`, ...a); },
  error: (...a) => { if (CURRENT <= 3) console.error(`[${ts()}] [ERROR]`, ...a); },
};