const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const embeds = require('../../utils/embedBuilder');

function buildMainRows(userId) {
  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`dash:create:${userId}`).setLabel('Create Activity').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId(`dash:presets:${userId}`).setLabel('My Presets').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`dash:community:${userId}`).setLabel('Community Library').setStyle(ButtonStyle.Secondary),
  );
  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`dash:rotation:${userId}`).setLabel('Rotation Manager').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`dash:settings:${userId}`).setLabel('Settings').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`dash:status:${userId}`).setLabel('Publishing Status').setStyle(ButtonStyle.Secondary),
  );
  return [row1, row2];
}

async function open(source, ctx) {
  const userId = source.user?.id || source.author?.id;
  const embed = embeds.info('DRKC Fam — Discord Activity Studio', 'Select a section. All data is private to you unless you submit to the Community Library.');
  const rows = buildMainRows(userId);
  if (source.reply && source.deferReply) {
    await source.reply({ embeds: [embed], components: rows, ephemeral: true });
  } else {
    await source.reply({ embeds: [embed], components: rows });
  }
}
module.exports = { open, buildMainRows };