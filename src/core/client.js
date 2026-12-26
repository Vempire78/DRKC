const { Client, GatewayIntentBits } = require('discord.js');
const logger = require('../utils/logger');

function createClient() {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
    ],
  });
  client.once('ready', () => {
    logger.info(`Logged in as ${client.user.tag} (${client.user.id})`);
    console.log('DRKC_FAM_READY');
  });
  return client;
}

function isDisallowedIntentsError(err) {
  const msg = String(err && err.message ? err.message : err);
  return msg.includes('disallowed intents') || msg.includes('DisallowedIntents');
}

function printDisallowedIntentsFix(logger) {
  const lines = [
    '════════════════════════════════════════════════════════',
    'LOGIN FAILED: DISALLOWED INTENTS',
    '',
    'DRKC Fam requires the Message Content Intent for prefix commands (+).',
    'It is a privileged intent and must be enabled in the Developer Portal.',
    '',
    'Fix:',
    '  1. Open https://discord.com/developers/applications',
    '  2. Select your DRKC Fam application',
    '  3. Left sidebar → Bot',
    '  4. Under "Privileged Gateway Intents":',
    '     · Message Content Intent            → ENABLE',
    '     · Server Members Intent             → ENABLE (recommended)',
    '  5. Click Save Changes',
    '  6. Restart this server in your panel',
    '',
    'Without these intents, the bot cannot connect.',
    '════════════════════════════════════════════════════════',
  ];
  for (const l of lines) logger.error(l);
}

module.exports = { createClient, isDisallowedIntentsError, printDisallowedIntentsFix };