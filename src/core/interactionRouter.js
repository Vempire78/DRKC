const logger = require('../utils/logger');
const embeds = require('../utils/embedBuilder');

class InteractionRouter {
  constructor(auth, handlers) {
    this.auth = auth;
    this.handlers = handlers;
  }
  async route(interaction) {
    try {
      // Re-check authorization on every interaction.
      const result = await this.auth.isAuthorized(interaction);
      if (!result.ok) {
        if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
          await interaction.reply({ embeds: [embeds.danger('Not authorized', 'You do not have access to DRKC Fam Activity Studio.')], ephemeral: true }).catch(() => {});
        }
        return;
      }
      if (interaction.isChatInputCommand()) {
        const h = this.handlers.slash[interaction.commandName];
        if (h) await h.execute(interaction, { auth: this.auth });
      } else if (interaction.isButton() || interaction.isStringSelectMenu() || interaction.isModalSubmit()) {
        const id = interaction.customId || '';
        // Verify embedded user ownership when customId includes :<userId>:
        const parts = id.split(':');
        if (parts.length >= 2 && /^\d{17,20}$/.test(parts[1]) && parts[1] !== interaction.user.id) {
          await interaction.reply({ embeds: [embeds.danger('Denied', 'This interaction belongs to another user.')], ephemeral: true }).catch(() => {});
          return;
        }
        // Find handler: exact match, or prefix wildcard
        let handler = this.handlers.components[id];
        if (!handler) {
          // Try prefix match
          for (const key of Object.keys(this.handlers.components)) {
            if (key.endsWith(':*') && id.startsWith(key.slice(0, -1))) {
              handler = this.handlers.components[key];
              break;
            }
          }
        }
        if (handler) await handler(interaction, { auth: this.auth });
        else await interaction.reply({ content: 'Unknown interaction.', ephemeral: true }).catch(() => {});
      }
    } catch (e) {
      logger.error('router error:', e);
      try {
        if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
          await interaction.reply({ embeds: [embeds.danger('Error', e.message)], ephemeral: true }).catch(() => {});
        } else if (interaction.isRepliable() && !interaction.replied) {
          await interaction.followUp({ embeds: [embeds.danger('Error', e.message)], ephemeral: true }).catch(() => {});
        }
      } catch {}
    }
  }
}
module.exports = { InteractionRouter };