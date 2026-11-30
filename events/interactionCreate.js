const { EmbedBuilder, Collection, PermissionsBitField, MessageFlags } = require("discord.js");
const ms = require("ms");
const client = require("..");

const cooldown = new Collection();

// أوامر السلاش فقط (الأزرار والقوائم تتعامل معها الأحداث الأخرى مثل buy.js)
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand() && !interaction.isAutocomplete()) return;

  const slashCommand = client.slashCommands.get(interaction.commandName);
  if (!slashCommand) return;

  try {
    if (interaction.isAutocomplete()) {
      if (slashCommand.autocomplete) await slashCommand.autocomplete(interaction, []);
      return;
    }

    if (slashCommand.userPerms && interaction.memberPermissions) {
      if (!interaction.memberPermissions.has(PermissionsBitField.resolve(slashCommand.userPerms))) {
        const e = new EmbedBuilder()
          .setDescription(`🚫 ${interaction.user}, You don't have \`${slashCommand.userPerms}\` permissions to use this command!`)
          .setColor("Red");
        return interaction.reply({ embeds: [e], flags: MessageFlags.Ephemeral });
      }
    }
    if (slashCommand.botPerms && interaction.guild) {
      const me = interaction.guild.members.me;
      if (!me || !me.permissions.has(PermissionsBitField.resolve(slashCommand.botPerms))) {
        const e = new EmbedBuilder()
          .setDescription(`🚫 ${interaction.user}, I don't have \`${slashCommand.botPerms}\` permissions to use this command!`)
          .setColor("Red");
        return interaction.reply({ embeds: [e], flags: MessageFlags.Ephemeral });
      }
    }

    if (slashCommand.cooldown) {
      const key = `slash-${slashCommand.name}${interaction.user.id}`;
      const until = cooldown.get(key);
      if (until && until > Date.now()) {
        return interaction.reply({
          content: `You are on \`${ms(until - Date.now(), { long: true })}\` cooldown!`,
          flags: MessageFlags.Ephemeral,
        });
      }
      cooldown.set(key, Date.now() + slashCommand.cooldown);
      setTimeout(() => cooldown.delete(key), slashCommand.cooldown);
    }

    await slashCommand.run(client, interaction);
  } catch (error) {
    console.log(error);
  }
});
