require('dotenv').config();
const path = require('path');
const logger = require('./utils/logger');
const { JsonStore } = require('./storage/jsonStore');
const { Authorization } = require('./auth/authorization');
const { createClient, isDisallowedIntentsError, printDisallowedIntentsFix } = require('./core/client');
const { attach: attachErrorHandlers } = require('./core/errorHandler');
const { InteractionRouter } = require('./core/interactionRouter');
const { registerSlashCommands } = require('./core/commandRegistry');
const { handlePrefixMessage } = require('./commands/prefix');
const { startScheduler } = require('./modules/rotation/scheduler');

async function main() {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;
  const ownerId = process.env.OWNER_ID;
  const guildId = process.env.GUILD_ID || null;

  // ── Hard requirements ────────────────────────────────────────────
  const missing = [];
  if (!token) missing.push('DISCORD_TOKEN');
  if (!clientId) missing.push('CLIENT_ID');
  if (!ownerId) missing.push('OWNER_ID');

  if (missing.length) {
    logger.error(`Missing required environment variable(s): ${missing.join(', ')}`);
    logger.error('Set them in the panel Startup tab, then restart.');
    process.exit(1);
  }

  const dataDir = path.join(__dirname, '..', 'data');
  const store = new JsonStore(dataDir);
  const auth = new Authorization(store);

  const client = createClient();
  attachErrorHandlers(client);

  const slashHandlers = {
    rpc: require('./commands/slash/rpc'),
    link: require('./commands/slash/link'),
    unlink: require('./commands/slash/unlink'),
    help: require('./commands/slash/help'),
    ar: require('./commands/slash/ar'),
  };

  const componentHandlers = require('./modules/dashboard/components').handlers;

  const router = new InteractionRouter(auth, { slash: slashHandlers, components: componentHandlers });

  client.on('interactionCreate', (interaction) => router.route(interaction));
  client.on('messageCreate', (message) => {
    if (message.author.bot) return;
    handlePrefixMessage(message, auth).catch((e) => logger.error('prefix error:', e));
  });

  // ── Register slash commands ──────────────────────────────────────
  await registerSlashCommands(token, clientId, guildId);

  // ── Login with clear handling of disallowed intents ──────────────
  try {
    await client.login(token);
  } catch (e) {
    if (isDisallowedIntentsError(e)) {
      printDisallowedIntentsFix(logger);
      process.exit(1);
    }
    logger.error('login error:', e);
    process.exit(1);
  }

  // ── Start rotation scheduler after login ─────────────────────────
  startScheduler(client);
}

main().catch((e) => {
  logger.error('fatal:', e);
  process.exit(1);
});