const {
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  Message,
  StringSelectMenuBuilder,
} = require("discord.js");

/**
 * @param {Message} message
 */
module.exports = {
  name: "panel",
  description: "buy project from store",
  cooldown: 5000,
  userPerms: ["ManageGuild"], // كان فاضي: أي عضو يقدر ينشر اللوحة
  botPerms: ["SendMessages"],
  run: async (client, message, args) => {
    const welcomeEmbed = new EmbedBuilder()
      .setColor("#e91d1d")
      .setTitle("👋 Welcome to the Project Store!")
      .setDescription(`
        **🔍 How to get started:**

        1️⃣ **Open a Ticket**:  
          Click the 'Order !' button to open your ticket and get started.

        2️⃣ **Select Your Project**:  
          After opening your ticket, choose the project you'd like to purchase from the list.  
          You will then see the price and payment instructions.

        3️⃣ **Make the Payment**:  
          Send the required amount to the provided bank details.  
          Once your payment is confirmed, we will process your order.

        4️⃣ **Order Confirmation**:  
          You will receive a confirmation once the payment has been successfully processed, and we’ll begin working on your project.

        **Important Reminders:**
        🕒 **Payment Time**: You have 2 minutes to complete your payment, or the order will be cancelled.  
        🔔 **Order Follow-Up**: If you don't complete the payment in time, we will send a reminder.  

        🛑 **Need Help?** Feel free to ask any questions during the process! We’re here to assist you.

      `);

    const embed = new EmbedBuilder()
      .setColor("Random")
      .setTimestamp()
      .setThumbnail(message.guild.iconURL())
      .setTitle("🎉 **Project Store** 🎉")
      .setDescription("**✨ Please click the button below to open a ticket and purchase the projects. ✨**")
      //.setImage("image_url_here")
      .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL() })
      .setAuthor({
        name: message.guild.name,
        iconURL: message.guild.iconURL(),
      });

    const btn = new ButtonBuilder()
      .setStyle(ButtonStyle.Primary)
      .setLabel("Order !")
      .setCustomId(`order`)
      .setEmoji("🎟️");

    const row = new ActionRowBuilder().setComponents(btn);

    // First send the introduction with instructions
    await message.channel.send({
      embeds: [welcomeEmbed],
    });

    // Then send the main panel with the button
    await message.channel.send({
      components: [row],
      embeds: [embed],
    });
  },
};
