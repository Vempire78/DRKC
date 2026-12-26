const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const embeds = require('../../utils/embedBuilder');
const { validatePreset, validatePresetName } = require('./validator');
const presetService = require('../presets/presetService');

const sessions = new Map();
function getSession(userId) {
  if (!sessions.has(userId)) sessions.set(userId, { step: 1, data: presetService.emptyPreset(), presetName: '' });
  return sessions.get(userId);
}
function clearSession(userId) { sessions.delete(userId); }

function buildModal(step, session) {
  const d = session.data;
  if (step === 1) {
    return new ModalBuilder().setCustomId('creator:compact:modal:1')
      .setTitle('Compact 1/4 — Basic & State')
      .addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('name').setLabel('Activity name').setStyle(TextInputStyle.Short).setRequired(true).setValue(d.name || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('type').setLabel('Activity type (0-5)').setStyle(TextInputStyle.Short).setRequired(false).setValue(String(d.type ?? 0))),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('details').setLabel('Details').setStyle(TextInputStyle.Paragraph).setRequired(false).setValue(d.details || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('state').setLabel('State').setStyle(TextInputStyle.Paragraph).setRequired(false).setValue(d.state || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('largeImage').setLabel('Large image asset key').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.assets.largeImage || '')),
      );
  }
  if (step === 2) {
    return new ModalBuilder().setCustomId('creator:compact:modal:2')
      .setTitle('Compact 2/4 — Images & Timestamps')
      .addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('largeText').setLabel('Large image hover text').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.assets.largeText || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('smallImage').setLabel('Small image asset key').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.assets.smallImage || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('smallText').setLabel('Small image hover text').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.assets.smallText || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('mode').setLabel('Timestamp mode (none/elapsed/countdown)').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.timestamps.mode || 'none')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('start').setLabel('Start (ms/ISO)').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.timestamps.start != null ? String(d.timestamps.start) : '')),
      );
  }
  if (step === 3) {
    const b1 = d.buttons[0] || { label: '', url: '' };
    const b2 = d.buttons[1] || { label: '', url: '' };
    return new ModalBuilder().setCustomId('creator:compact:modal:3')
      .setTitle('Compact 3/4 — Party & Buttons')
      .addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('partyId').setLabel('Party ID').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.party.id || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('current').setLabel('Current party size').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.party.current != null ? String(d.party.current) : '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('max').setLabel('Max party size').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.party.max != null ? String(d.party.max) : '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('button1').setLabel('Button 1 (label|url)').setStyle(TextInputStyle.Short).setRequired(false).setValue(b1.label && b1.url ? `${b1.label}|${b1.url}` : '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('button2').setLabel('Button 2 (label|url)').setStyle(TextInputStyle.Short).setRequired(false).setValue(b2.label && b2.url ? `${b2.label}|${b2.url}` : '')),
      );
  }
  if (step === 4) {
    return new ModalBuilder().setCustomId('creator:compact:modal:4')
      .setTitle('Compact 4/4 — Save Preset')
      .addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('presetName').setLabel('Preset name').setStyle(TextInputStyle.Short).setRequired(true).setValue(session.presetName || '')),
      );
  }
  return null;
}

async function showStepModal(interaction, step) {
  const session = getSession(interaction.user.id);
  const modal = buildModal(step, session);
  if (modal) await interaction.showModal(modal);
}

async function start(interaction) {
  const userId = interaction.user.id;
  const session = getSession(userId);
  session.step = 1;
  await interaction.showModal(buildModal(1, session));
}

async function continueTo(interaction, nextStep) {
  await interaction.reply({
    embeds: [embeds.info(`Step ${nextStep - 1} complete`, `Click **Continue** to open Step ${nextStep}/4.`)],
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`creator:compact:next:${interaction.user.id}:${nextStep}`)
          .setLabel(`Continue to Step ${nextStep}`)
          .setStyle(ButtonStyle.Primary),
      ),
    ],
    ephemeral: true,
  });
}

async function handleModal(interaction) {
  const userId = interaction.user.id;
  const session = getSession(userId);
  const step = Number(interaction.customId.split(':').pop());
  const fields = {};
  for (const row of interaction.components) for (const c of row.components) fields[c.customId] = c.value ?? '';

  if (step === 1) {
    session.data.name = fields.name?.trim() || '';
    session.data.type = parseInt(fields.type || '0', 10) || 0;
    session.data.details = fields.details?.trim() || null;
    session.data.state = fields.state?.trim() || null;
    session.data.assets.largeImage = fields.largeImage?.trim() || null;
    session.step = 2;
    return continueTo(interaction, 2);
  }
  if (step === 2) {
    session.data.assets.largeText = fields.largeText?.trim() || null;
    session.data.assets.smallImage = fields.smallImage?.trim() || null;
    session.data.assets.smallText = fields.smallText?.trim() || null;
    const mode = (fields.mode || 'none').trim().toLowerCase();
    session.data.timestamps.mode = ['none', 'elapsed', 'countdown'].includes(mode) ? mode : 'none';
    const parse = (s) => {
      if (!s) return null;
      if (/^\d+$/.test(s)) return Number(s);
      const p = Date.parse(s);
      return Number.isNaN(p) ? null : p;
    };
    session.data.timestamps.start = parse(fields.start);
    session.step = 3;
    return continueTo(interaction, 3);
  }
  if (step === 3) {
    session.data.party.id = fields.partyId?.trim() || null;
    session.data.party.current = fields.current?.trim() ? parseInt(fields.current, 10) : null;
    session.data.party.max = fields.max?.trim() ? parseInt(fields.max, 10) : null;
    const buttons = [];
    for (const key of ['button1', 'button2']) {
      const raw = fields[key]?.trim();
      if (raw && raw.includes('|')) {
        const [label, url] = raw.split('|').map(s => s.trim());
        if (label && url) buttons.push({ label, url });
      }
    }
    session.data.buttons = buttons;
    session.step = 4;
    return continueTo(interaction, 4);
  }
  if (step === 4) {
    session.presetName = fields.presetName?.trim() || '';
    const nameCheck = validatePresetName(session.presetName);
    if (!nameCheck.ok) {
      await interaction.reply({ embeds: [embeds.danger('Invalid name', nameCheck.error)], ephemeral: true });
      return;
    }
    const v = validatePreset(session.data);
    if (!v.ok) {
      await interaction.reply({ embeds: [embeds.danger('Validation failed', v.errors.join('\n'))], ephemeral: true });
      return;
    }
    const preset = await presetService.createPreset(userId, session.presetName, session.data);
    clearSession(userId);
    await interaction.reply({
      embeds: [embeds.success('Preset saved', `Saved **${preset.name}**.\nID: \`${preset.id}\``)],
      ephemeral: true,
    });
  }
}

module.exports = { start, handleModal, showStepModal, getSession, clearSession };