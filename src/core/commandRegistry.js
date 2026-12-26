const { REST, Routes, SlashCommandBuilder } = require('discord.js');
const logger = require('../utils/logger');

function buildSlashDefinitions() {
  return [
    new SlashCommandBuilder().setName('rpc').setDescription('Open the DRKC Fam Activity Studio dashboard').toJSON(),
    new SlashCommandBuilder().setName('link').setDescription('Link your account')
      .addStringOption(o => o.setName('note').setDescription('Optional note').setRequired(false)).toJSON(),
    new SlashCommandBuilder().setName('unlink').setDescription('Unlink your account').toJSON(),
    new SlashCommandBuilder().setName('help').setDescription('Show help').toJSON(),
    new SlashCommandBuilder().setName('ar').setDescription('Authorization management (owner only)')
      .addSubcommand(s => s.setName('add-user').setDescription('Add user')
        .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
      .addSubcommand(s => s.setName('remove-user').setDescription('Remove user')
        .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
      .addSubcommand(s => s.setName('add-role').setDescription('Add role')
        .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
      .addSubcommand(s => s.setName('remove-role').setDescription('Remove role')
        .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
      .addSubcommand(s => s.setName('list').setDescription('List authorized'))
      .toJSON(),
  ];
}

async function registerSlashCommands(token, clientId, guildId) {
  const rest = new REST({ version: '10' }).setToken(token);
  const body = buildSlashDefinitions();
  try {
    if (guildId) {
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body });
      logger.info(`Registered ${body.length} slash commands for guild ${guildId}`);
    } else {
      await rest.put(Routes.applicationCommands(clientId), { body });
      logger.info(`Registered ${body.length} global slash commands`);
    }
  } catch (e) { logger.error('Failed to register slash commands:', e); }
}
module.exports = { buildSlashDefinitions, registerSlashCommands };