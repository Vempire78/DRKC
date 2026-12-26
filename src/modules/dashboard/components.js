// Multi-step continuation buttons (open the next modal from a ButtonInteraction).
'creator:guided:next:*': async (interaction) => {
  const parts = interaction.customId.split(':');
  const step = Number(parts[4]);
  await guided.showStepModal(interaction, step);
},
'creator:compact:next:*': async (interaction) => {
  const parts = interaction.customId.split(':');
  const step = Number(parts[4]);
  await compact.showStepModal(interaction, step);
},