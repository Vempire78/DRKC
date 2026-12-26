const embeds = require('../../utils/embedBuilder');
module.exports = {
  async execute(interaction) {
    const note = interaction.options.getString('note') || '(none)';
    await interaction.reply({ embeds: [embeds.info('Account link', `Linked. Note: ${note}\n\nReminder: DRKC Fam never requests your Discord password or personal user token.`)], ephemeral: true });
  },
  async executePrefix(message, args) {
    await message.reply({ embeds: [embeds.info('Account link', 'Linked.\n\nReminder: DRKC Fam never requests your Discord password or personal user token.')] });
  },
};