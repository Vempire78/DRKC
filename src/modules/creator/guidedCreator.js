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
  if (!sessions.has(userId)) {
    sessions.set(userId, { step: 1, data: presetService.emptyPreset(), presetName: '' });
  }
  return sessions.get(userId);
}
function clearSession(userId) { sessions.delete(userId); }

function buildModal(step, session) {
  const d = session.data;
  if (step === 1) {
    return new ModalBuilder().setCustomId('creator:guided:modal:1')
      .setTitle('Step 1/6 — Basic Information')
      .addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('name').setLabel('Activity name').setStyle(TextInputStyle.Short).setRequired(true).setValue(d.name || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('type').setLabel('Activity type (0-5)').setStyle(TextInputStyle.Short).setRequired(false).setValue(String(d.type ?? 0))),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('details').setLabel('Details').setStyle(TextInputStyle.Paragraph).setRequired(false).setValue(d.details || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('state').setLabel('State').setStyle(TextInputStyle.Paragraph).setRequired(false).setValue(d.state || '')),
      );
  }
  if (step === 2) {
    return new ModalBuilder().setCustomId('creator:guided:modal:2')
      .setTitle('Step 2/6 — Images')
      .addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('largeImage').setLabel('Large image asset key').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.assets.largeImage || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('largeText').setLabel('Large image hover text').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.assets.largeText || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('smallImage').setLabel('Small image asset key').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.assets.smallImage || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('smallText').setLabel('Small image hover text').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.assets.smallText || '')),
      );
  }
  if (step === 3) {
    return new ModalBuilder().setCustomId('creator:guided:modal:3')
      .setTitle('Step 3/6 — Timestamps')
      .addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('mode').setLabel('Mode (none/elapsed/countdown)').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.timestamps.mode || 'none')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('start').setLabel('Start (ms epoch or ISO date)').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.timestamps.start != null ? String(d.timestamps.start) : '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('end').setLabel('End (ms epoch or ISO date)').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.timestamps.end != null ? String(d.timestamps.end) : '')),
      );
  }
  if (step === 4) {
    return new ModalBuilder().setCustomId('creator:guided:modal:4')
      .setTitle('Step 4/6 — Party')
      .addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('partyId').setLabel('Party ID').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.party.id || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('current').setLabel('Current party size').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.party.current != null ? String(d.party.current) : '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('max').setLabel('Maximum party size').setStyle(TextInputStyle.Short).setRequired(false).setValue(d.party.max != null ? String(d.party.max) : '')),
      );
  }
  if (step === 5) {
    const b1 = d.buttons[0] || { label: '', url: '' };
    const b2 = d.buttons[1] || { label: '', url: '' };
    return new ModalBuilder().setCustomId('creator:guided:modal:5')
      .setTitle('Step 5/6 — Buttons')
      .addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('label1').setLabel('Button 1 label').setStyle(TextInputStyle.Short).setRequired(false).setValue(b1.label || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('url1').setLabel('Button 1 URL').setStyle(TextInputStyle.Short).setRequired(false).setValue(b1.url || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('label2').setLabel('Button 2 label').setStyle(TextInputStyle.Short).setRequired(false).setValue(b2.label || '')),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('url2').setLabel('Button 2 URL').setStyle(TextInputStyle.Short).setRequired(false).setValue(b2.url || '')),
      );
  }
  if (step === 6) {
    return new ModalBuilder().setCustomId('creator:guided:modal:6')
      .setTitle('Step 6/6 — Save Preset')
      .addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('presetName').setLabel('Preset name').setStyle(TextInputStyle.Short).setRequired(true).setValue(session.presetName || '')),
      );
  }
  return null;
}

// Called from a ButtonInteraction — this is allowed to show a modal.
async function showStepModal(interaction, step) {
  const session = getSession(interaction.user.id);
  const modal = buildModal(step, session);
  if (modal) await interaction.showModal(modal);
}

// Called from the dashboard "Guided Creator" button.
async function start(interaction) {
  const userId = interaction.user.id;
  const session = getSession(userId);
  session.step = 1;
  const modal = buildModal(1, session);
  await interaction.showModal(modal);
}

async function continueTo(interaction, nextStep) {
  await interaction.reply({
    embeds: [embeds.info(`Step ${nextStep - 1} complete`, `Click **Continue** to open Step ${nextStep}/6.`)],
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`creator:guided:next:${interaction.user.id}:${nextStep}`)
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
  for (const row of interaction.components) {
    for (const comp of row.components) fields[comp.customId] = comp.value ?? '';
  }

  if (step === 1) {
    session.data.name = fields.name?.trim() || '';
    const typeNum = parseInt(fields.type || '0', 10);
    session.data.type = Number.isInteger(typeNum) ? typeNum : 0;
    session.data.details = fields.details?.trim() || null;
    session.data.state = fields.state?.trim() || null;
    session.step = 2;
    return continueTo(interaction, 2);
  }
  if (step === 2) {
    session.data.assets = {
      largeImage: fields.largeImage?.trim() || null,
      largeText: fields.largeText?.trim() || null,
      smallImage: fields.smallImage?.trim() || null,
      smallText: fields.smallText?.trim() || null,
    };
    session.step = 3;
    return continueTo(interaction, 3);
  }
  if (step === 3) {
    const mode = (fields.mode || 'none').trim().toLowerCase();
    const parse = (s) => {
      if (!s) return null;
      if (/^\d+$/.test(s)) return Number(s);
      const p = Date.parse(s);
      return Number.isNaN(p) ? null : p;
    };
    session.data.timestamps = {
      mode: ['none', 'elapsed', 'countdown'].includes(mode) ? mode : 'none',
      start: parse(fields.start),
      end: parse(fields.end),
    };
    session.step = 4;
    return continueTo(interaction, 4);
  }
  if (step === 4) {
    session.data.party = {
      id: fields.partyId?.trim() || null,
      current: fields.current?.trim() ? parseInt(fields.current, 10) : null,
      max: fields.max?.trim() ? parseInt(fields.max, 10) : null,
    };
    session.step = 5;
    return continueTo(interaction, 5);
  }
  if (step === 5) {
    const buttons = [];
    if (fields.label1?.trim() && fields.url1?.trim()) buttons.push({ label: fields.label1.trim(), url: fields.url1.trim() });
    if (fields.label2?.trim() && fields.url2?.trim()) buttons.push({ label: fields.label2.trim(), url: fields.url2.trim() });
    session.data.buttons = buttons;
    session.step = 6;
    return continueTo(interaction, 6);
  }
  if (step === 6) {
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