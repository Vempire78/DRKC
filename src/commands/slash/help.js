const embeds = require('../../utils/embedBuilder');
const TEXT = `**DRKC Fam — Discord Activity Studio**

**Commands (slash and \`+\` prefix):**
- \`/rpc\` \`+rpc\` — Dashboard
- \`/link\` \`+link\` — Link account
- \`/unlink\` \`+unlink\` — Unlink account
- \`/help\` \`+help\` — Help
- \`/ar\` \`+ar\` — Authorization (owner only)

**Dashboard sections:** Create Activity, My Presets, Community Library, Rotation Manager, Settings, Publishing Status.

**Reminder:** DRKC Fam never requests your Discord password or personal user token. Personal Rich Presence publishing is not available in this deployment — see Publishing Status.`;
module.exports = {
  async execute(interaction) { await interaction.reply({ embeds: [embeds.info('Help', TEXT)], ephemeral: true }); },
  async executePrefix(message) { await message.reply({ embeds: [embeds.info('Help', TEXT)] }); },
};