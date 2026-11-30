const { EmbedBuilder } = require("discord.js");
const client = require("..");

client.on("logcreate", async (interaction, data) => {
  try {
    const logChannel = interaction.guild.channels.cache.get(client.config.channellog);
    if (!logChannel) {
      console.warn(`[LOGCREATE] Log channel (${client.config.channellog}) not found in guild: ${interaction.guild.id}`);
      return;
    }

    // Build embed with fallback values and clean formatting
    const embed = new EmbedBuilder()
      .setColor(data.color ?? "#3498db") // Default to nice blue if no color provided
      .setTitle("📈 New Project Purchased")
      .setDescription(`User **${interaction.user.tag}** has completed a purchase!`)
      .setThumbnail(interaction.guild.iconURL() || undefined)
      .addFields(
        { name: "📚 Project Name", value: `\`${data.name || "Unknown"}\``, inline: true },
        { name: "💵 Amount Paid", value: `\`${data.price || "N/A"}\``, inline: true },
        { name: "👤 Customer", value: `${interaction.user}`, inline: false },
        { name: "⏰ Purchase Time", value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false }
      )
      .setAuthor({ name: interaction.guild.name, iconURL: interaction.guild.iconURL() || undefined })
      .setFooter({ text: `Logged by ${client.user.tag}`, iconURL: client.user.displayAvatarURL() })
      .setTimestamp();

    await logChannel.send({ embeds: [embed] });
  } catch (error) {
    console.error("[LOGCREATE] Failed to send log embed:", error);
  }
});
