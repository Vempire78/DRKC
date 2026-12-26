const logger = require('../../utils/logger');
const embeds = require('../../utils/embedBuilder');

const handlers = {
  rpc: (m, a, c) => require('../slash/rpc').executePrefix(m, a, c),
  link: (m, a, c) => require('../slash/link').executePrefix(m, a, c),
  unlink: (m, a, c) => require('../slash/unlink').executePrefix(m, a, c),
  help: (m, a, c) => require('../slash/help').executePrefix(m, a, c),
  ar: (m, a, c) => require('../slash/ar').executePrefix(m, a, c),
};

async function handlePrefixMessage(message, auth) {
  const prefix = process.env.PREFIX || '+';
  if (!message.content.startsWith(prefix) || message.author.bot) return;
  const args = message.content.slice(prefix.length).trim().split(/\s+/);
  const cmd = args.shift()?.toLowerCase();
  if (!cmd) return;

  const result = await auth.isAuthorized(message);
  if (!result.ok) {
    await message.reply({ embeds: [embeds.danger('Not authorized', 'You do not have access to DRKC Fam Activity Studio.')] }).catch(() => {});
    return;
  }
  const handler = handlers[cmd];
  if (!handler) return;
  try { await handler(message, args, { auth }); }
  catch (e) { logger.error(`prefix ${cmd} error:`, e); await message.reply({ embeds: [embeds.danger('Error', e.message)] }).catch(() => {}); }
}
module.exports = { handlePrefixMessage };