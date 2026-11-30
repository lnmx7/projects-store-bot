const client = require("..");
const {
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  PermissionFlagsBits, MessageFlags
} = require("discord.js");

const PAGE_SIZE = 5;

// يقسم المشاريع إلى صفحات (5 مشاريع في كل صفحة) بدون تعديل المصفوفة الأصلية
function buildPages(projects, filter) {
  const list = [...projects];
  if (filter === "price") list.sort((a, b) => a.price - b.price);
  else if (filter === "latest") list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  const pages = [];
  for (let i = 0; i < list.length; i += PAGE_SIZE) pages.push(list.slice(i, i + PAGE_SIZE));
  return { list, pages };
}

const isUrl = (s) => {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isButton()) return;
  if (!interaction.customId.startsWith("order")) return;
  if (!interaction.guild) return;

  const filter = interaction.customId.split("_")[1] || "latest";
  const ticketName = `ticket-${interaction.user.id}`;

  const existingChannel = interaction.guild.channels.cache.find((c) => c.name === ticketName);
  if (existingChannel) {
    return interaction
      .reply({
        content: `🚫 ${interaction.user}, you already have an open ticket: ${existingChannel}`,
        flags: MessageFlags.Ephemeral,
      })
      .catch(() => {});
  }

  await interaction
    .reply({ content: `⏳ Please wait while we prepare your ticket...`, flags: MessageFlags.Ephemeral })
    .catch(() => {});

  try {
    const { list, pages } = buildPages(client.projects, filter);

    const category = interaction.guild.channels.cache.get(client.config.parent);
    const Channel = await interaction.guild.channels.create({
      name: ticketName,
      parent: category ? category.id : undefined,
      permissionOverwrites: [
        { id: interaction.guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
        {
          id: interaction.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
          ],
        },
        {
          id: client.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.EmbedLinks,
            PermissionFlagsBits.ManageChannels,
          ],
        },
      ],
    });

    await interaction
      .editReply({ content: `🚀 Go ahead and check your ticket: ${Channel}` })
      .catch(() => {});

    const guildIcon = interaction.guild.iconURL() || undefined;

    const embed = new EmbedBuilder()
      .setColor("#FF6347")
      .setTimestamp()
      .setTitle("🛍️ **Project Store** 🛍️")
      .setDescription("Welcome to the Project Store! 🛒 Choose the project you'd like to purchase below.")
      .setThumbnail(guildIcon || null)
      .setFooter({ text: `Customer Service | ${interaction.guild.name}`, iconURL: guildIcon })
      .setAuthor({ name: interaction.guild.name, iconURL: guildIcon });

    let page = 0;

    const back = new ButtonBuilder()
      .setCustomId("back")
      .setLabel("Back")
      .setEmoji("◀️");
    const next = new ButtonBuilder()
      .setCustomId("next")
      .setLabel("Next")
      .setEmoji("▶️");
    const deletee = new ButtonBuilder()
      .setStyle(ButtonStyle.Danger)
      .setLabel("🗑️ Delete Ticket")
      .setCustomId("delete");
    const select = new StringSelectMenuBuilder()
      .setCustomId("select")
      .setPlaceholder("Choose a project from here...");

    const row = new ActionRowBuilder();
    const row1 = new ActionRowBuilder();
    const row11 = new ActionRowBuilder().setComponents(deletee);

    // يحدّث الأزرار والقائمة حسب الصفحة الحالية
    const render = () => {
      back
        .setDisabled(page === 0)
        .setStyle(page === 0 ? ButtonStyle.Danger : ButtonStyle.Primary);
      const last = page >= pages.length - 1;
      next.setDisabled(last).setStyle(last ? ButtonStyle.Danger : ButtonStyle.Primary);

      if (pages.length === 0) {
        select.setDisabled(true).setOptions({ label: "No projects available", value: "disabled" });
      } else {
        select.setDisabled(false).setOptions(
          pages[page].map((m) => ({
            label: String(m.name).slice(0, 100),
            description: m.price !== undefined ? `Price: ${m.price}`.slice(0, 100) : undefined,
            value: `project_${list.indexOf(m)}`,
          }))
        );
      }
      row.setComponents(back, next);
      row1.setComponents(select);
    };
    render();

    const Msgg = await Channel.send({
      content: `${interaction.user}`,
      components: [row, row1, row11],
      embeds: [embed],
    });

    const deleteChannel = () => Channel.delete().catch(() => {});
    // حذف تلقائي للتذكرة بعد 35 دقيقة كحد أقصى
    const maxLife = setTimeout(deleteChannel, 1000 * 60 * 35);

    const collector = Channel.createMessageComponentCollector({
      filter: (u) => u.user.id === interaction.user.id,
    });

    let projectEmbed;
    let ordering = false;

    const reviewRow = () => {
      if (!isUrl(client.config.reviewRoom)) return null;
      return new ActionRowBuilder().setComponents(
        new ButtonBuilder()
          .setStyle(ButtonStyle.Link)
          .setLabel("⭐ تقييم الخدمة")
          .setURL(client.config.reviewRoom)
      );
    };

    collector.on("collect", async (i) => {
      try {
        if (i.isButton()) {
          if (i.customId === "delete") {
            await i.deferUpdate().catch(() => {});
            clearTimeout(maxLife);
            collector.stop();
            return deleteChannel();
          }

          if (i.customId === "resend_project") {
            await i.deferUpdate().catch(() => {});
            const rr = reviewRow();
            try {
              if (!projectEmbed) throw new Error("Project embed is not available.");
              await i.user.send({ embeds: [projectEmbed], components: rr ? [rr] : [] });

              const reviewEmbed = new EmbedBuilder()
                .setColor("#00FF00")
                .setTitle("✅ تم إرسال المشروع بنجاح!")
                .setDescription(
                  `شكراً على ثقتك بنا! 🎉\n\n` +
                    `> 📩 تم إرسال المشروع لخاصك، تفقده الآن.\n` +
                    `> ⭐ **لا تنسى تقيّمنا!** رأيك يهمنا ويساعدنا على التطوير.` +
                    (rr ? `\n> اضغط الزر أدناه للدخول المباشر لروم التقييم.` : "")
                )
                .setTimestamp();

              await Msgg.edit({
                content: `${interaction.user}`,
                embeds: [reviewEmbed],
                components: rr ? [rr] : [],
              });
              setTimeout(deleteChannel, 30000);
            } catch {
              await Channel.send(`⚠️ You didn't open your DMs. The ticket will be deleted.`).catch(() => {});
              setTimeout(deleteChannel, 5000);
            }
            return;
          }

          if (i.customId === "next" || i.customId === "back") {
            if (ordering) return i.deferUpdate().catch(() => {});
            page += i.customId === "next" ? 1 : -1;
            page = Math.max(0, Math.min(page, pages.length - 1));
            render();
            await i.deferUpdate().catch(() => {});
            await Msgg.edit({ components: [row, row1, row11] });
          }
          return;
        }

        if (i.isStringSelectMenu()) {
          if (ordering) return i.deferUpdate().catch(() => {});
          if (client.probot.check(interaction)) {
            return Channel.send(`⚠️ You already have an active order!`);
          }

          const project = list[Number(i.values[0].split("_")[1])];
          if (!project) {
            return Msgg.edit({ content: "❌ Can't find the selected project." });
          }
          ordering = true;

          select.setDisabled(true);
          next.setDisabled(true).setStyle(ButtonStyle.Danger);
          back.setDisabled(true).setStyle(ButtonStyle.Danger);
          row.setComponents(back, next);
          row1.setComponents(select);

          // البوت يخصم 5% فنضيف ~5.26% للحصول على السعر الصحيح بعد الخصم
          const priceWithTax = Math.ceil(project.price / 0.95);

          embed.setDescription(
            `\n**💳 Transfer the following amount to the bank**:\n\`\`\`c ${client.config.bankid} ${priceWithTax}\`\`\`` +
              `\n> ⚠️ **ملاحظة:** المبلغ المطلوب تحويله \`${priceWithTax}\` بعد احتساب ضريبة الكريديت (~5%) حتى يصلنا \`${project.price}\` صافي.`
          );

          await i.deferUpdate().catch(() => {});
          await Channel.send({ content: `#credit ${client.config.bankid} ${priceWithTax}` });
          await Msgg.edit({ components: [row, row1, row11], embeds: [embed] });

          const check = await client.probot.collect(i, Channel, {
            probotId: client.config.probotid,
            owners: client.config.dev,
            time: 1000 * 60 * 2, // 2 minutes
            userId: i.user.id,
            price: project.price,
            fullPrice: false,
          });

          if (!check || !check.status) {
            // انتهى الوقت أو لم يتم التحويل: نعيد فتح الاختيار بدل ترك التذكرة معلقة
            ordering = false;
            render();
            await Channel.send(
              `⌛ ${interaction.user} لم يتم استلام التحويل خلال دقيقتين. يمكنك اختيار المشروع من جديد أو حذف التذكرة.`
            ).catch(() => {});
            return Msgg.edit({ components: [row, row1, row11] }).catch(() => {});
          }

          projectEmbed = new EmbedBuilder()
            .setTitle(project.name)
            .setColor("#a30a0a")
            .setDescription("ليعمل الرابط معاك يرجى نسخه ولصقه في المحادثه والنقر عليه")
            .addFields(
              { name: "السعر", value: `$${project.price}`, inline: true },
              { name: "الحالة", value: "تم الانتهاء بنجاح", inline: true }
            )
            .setTimestamp();
          if (isUrl(project.url)) projectEmbed.setURL(project.url);
          else projectEmbed.addFields({ name: "الرابط", value: String(project.url), inline: false });
          if (isUrl(project.thumbnailURL)) projectEmbed.setThumbnail(project.thumbnailURL);

          const rr = reviewRow();

          try {
            await i.user.send({ embeds: [projectEmbed], components: rr ? [rr] : [] });

            await Channel.send({ content: `${interaction.user} **Order completed successfully! 🎉**` });

            client.emit("logcreate", i, { name: project.name, price: project.price });

            const role = i.guild.roles.cache.get(client.config.clientrole);
            if (role) await i.member.roles.add(role).catch((e) => console.log("[ROLE]", e.message));

            const successEmbed = new EmbedBuilder()
              .setColor("#00FF00")
              .setTitle("✅ اكتمل الطلب بنجاح! 🎉")
              .setDescription(
                `شكراً على ثقتك بمتجرنا! تم إرسال المشروع لخاصك.\n\n` +
                  `> 📩 **تحقق من خاصك** — البوت أرسلك المشروع مباشرة.\n` +
                  `> ⭐ **لا تنسى تقيّمنا!** تقييمك يدعمنا ويطورنا.` +
                  (rr ? `\n> اضغط الزر أدناه للدخول المباشر لروم التقييم! 👇` : "")
              )
              .setTimestamp();

            await Msgg.edit({
              content: `${interaction.user}`,
              components: rr ? [rr] : [],
              embeds: [successEmbed],
            });

            clearTimeout(maxLife);
            collector.stop();
            setTimeout(deleteChannel, 30000);
          } catch (error) {
            const resendEmbed = new EmbedBuilder()
              .setColor("#FF6347")
              .setTitle("⚠️ خاصك مغلق!")
              .setDescription(
                "⚠️ **يبدو أن خاصك مغلق، افتحه ثم اضغط الزر أدناه لإعادة الإرسال.**\n\n" +
                  "> ⚠️ تحذير: إذا ضغطت الزر قبل فتح الخاص، سيتم حذف التذكرة تلقائياً."
              );

            const resendButton = new ButtonBuilder()
              .setCustomId("resend_project")
              .setLabel("📩 إعادة إرسال المشروع")
              .setStyle(ButtonStyle.Primary);

            await Msgg.edit({
              content: `${interaction.user}`,
              embeds: [resendEmbed],
              components: [new ActionRowBuilder().setComponents(resendButton)],
            });
          }
        }
      } catch (err) {
        console.log("[BUY]", err);
      }
    });
  } catch (error) {
    console.log("[BUY]", error);
    await interaction.editReply({ content: `⚠️ Error: ${error.message}` }).catch(() => {});
  }
});
