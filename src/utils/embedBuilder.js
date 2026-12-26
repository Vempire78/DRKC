const { EmbedBuilder } = require('discord.js');
const { COLORS, PRODUCT_NAME } = require('../config/constants');

function base(title, description) {
  return new EmbedBuilder()
    .setTitle(title)
    .setDescription(description || null)
    .setColor(COLORS.PRIMARY)
    .setFooter({ text: PRODUCT_NAME })
    .setTimestamp();
}
module.exports = {
  base,
  success: (t, d) => base(t, d).setColor(COLORS.SUCCESS),
  warning: (t, d) => base(t, d).setColor(COLORS.WARNING),
  danger:  (t, d) => base(t, d).setColor(COLORS.DANGER),
  info:    (t, d) => base(t, d).setColor(COLORS.INFO),
};