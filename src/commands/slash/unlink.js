const embeds = require('../../utils/embedBuilder');
module.exports = {
  async execute(interaction) {
    await interaction.reply({ embeds: [embeds.info('Account unlinked', 'Your account has been unlinked.')], ephemeral: true });
  },
  async executePrefix(message) {
    await message.reply({ embeds: [embeds.info('Account unlinked', 'Your account has been unlinked.')] });
  },
};