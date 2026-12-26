const embeds = require('../../utils/embedBuilder');

async function run(source, ctx, sub, opts) {
  const isOwner = await ctx.auth.isOwner(source.user?.id || source.author?.id);
  if (!isOwner) return { error: 'Only the bot owner can use /ar.' };

  const store = ctx.auth.store;
  const users = store.read('authorized_users.json', () => ({ users: [] }));
  const roles = store.read('authorized_roles.json', () => ({ roles: [] }));

  if (sub === 'add-user') {
    const user = opts.user;
    if (!user) return { error: 'Mention a user.' };
    if (users.users.some(u => u.id === user.id)) return { msg: 'Already authorized.' };
    users.users.push({ id: user.id, addedBy: source.user?.id || source.author?.id, addedAt: new Date().toISOString() });
    await store.write('authorized_users.json', users);
    return { msg: `Added ${user.tag || user.id}.` };
  }
  if (sub === 'remove-user') {
    const user = opts.user;
    if (!user) return { error: 'Mention a user.' };
    users.users = users.users.filter(u => u.id !== user.id);
    await store.write('authorized_users.json', users);
    return { msg: `Removed ${user.tag || user.id}.` };
  }
  if (sub === 'add-role') {
    const role = opts.role;
    if (!role) return { error: 'Mention a role.' };
    if (roles.roles.some(r => r.id === role.id)) return { msg: 'Already authorized.' };
    roles.roles.push({ id: role.id, addedBy: source.user?.id || source.author?.id, addedAt: new Date().toISOString() });
    await store.write('authorized_roles.json', roles);
    return { msg: `Added role ${role.name || role.id}.` };
  }
  if (sub === 'remove-role') {
    const role = opts.role;
    if (!role) return { error: 'Mention a role.' };
    roles.roles = roles.roles.filter(r => r.id !== role.id);
    await store.write('authorized_roles.json', roles);
    return { msg: `Removed role ${role.name || role.id}.` };
  }
  if (sub === 'list') {
    const u = users.users.map(x => `<@${x.id}>`).join(', ') || 'None';
    const r = roles.roles.map(x => `<@&${x.id}>`).join(', ') || 'None';
    return { msg: `**Users:** ${u}\n**Roles:** ${r}` };
  }
  return { error: 'Unknown subcommand. Usage: +ar add-user @user | remove-user @user | add-role @role | remove-role @role | list' };
}

module.exports = {
  async execute(interaction, ctx) {
    const sub = interaction.options.getSubcommand();
    const opts = {
      user: sub.includes('user') ? interaction.options.getUser('user') : undefined,
      role: sub.includes('role') ? interaction.options.getRole('role') : undefined,
    };
    const r = await run(interaction, ctx, sub, opts);
    const embed = r.error ? embeds.danger('Error', r.error) : embeds.success('Authorization', r.msg);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
  async executePrefix(message, args, ctx) {
    // Support shorthand: +ar @user  -> add-user
    //                  +ar @role  -> add-role
    let sub = args[0]?.toLowerCase();
    let mention = args[1]?.match(/^<@!?(\d+)>$/);
    let mentionRole = args[1]?.match(/^<@&(\d+)>$/);

    if (sub && /^<@!?\d+>$/.test(sub)) {
      mention = sub.match(/^<@!?(\d+)>$/);
      sub = 'add-user';
      mentionRole = null;
    } else if (sub && /^<@&\d+>$/.test(sub)) {
      mentionRole = sub.match(/^<@&(\d+)>$/);
      sub = 'add-role';
      mention = null;
    }

    const opts = {
      user: mention ? { id: mention[1], tag: mention[1] } : undefined,
      role: mentionRole ? { id: mentionRole[1], name: mentionRole[1] } : undefined,
    };
    const r = await run(message, ctx, sub, opts);
    await message.reply({ embeds: [r.error ? embeds.danger('Error', r.error) : embeds.success('Authorization', r.msg)] });
  },
};