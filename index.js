const {
  Client,
  GatewayIntentBits,
  Partials,
  Collection, Options
} = require("discord.js");

/* تقليل استهلاك الذاكرة: ما نخزّن إلا اللي يحتاجه البوت فعلاً */
const LEAN = {
  makeCache: Options.cacheWithLimits({ MessageManager: 20, GuildEmojiManager: 0, GuildStickerManager: 0, StageInstanceManager: 0, GuildScheduledEventManager: 0, GuildInviteManager: 0, GuildBanManager: 0, PresenceManager: 0, ReactionManager: 0, ReactionUserManager: 0 }),
  sweepers: { users: { interval: 3600, filter: () => u => u.id !== u.client.user?.id }, messages: { interval: 300, lifetime: 1800 } },
};

var Discord = require("discord.js");

const client = new Client({ ...LEAN,
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const fs = require("fs");
client.config = require("./config.json");

const projects = require("./projects");
client.commands = new Collection();
client.aliases = new Collection();
client.slashCommands = new Collection();
client.buttons = new Collection();
client.prefix = client.config.prefix;
client.projects = projects;
const { Probot } = require("probot-transfer-uniqx"); // npm i discord-probot-transfer
/// Important !
client.probot = Probot(client, {
  fetchGuilds: true, // enable event for all bot guilds
  data: [
    {
      fetchMembers: true,
      guildId: client.config.serverid,
      probotId: client.config.probotid,
      owners: client.config.dev,
    },
  ],
});

module.exports = client;

fs.readdirSync("./handlers").forEach((handler) => {
  require(`./handlers/${handler}`)(client);
});
client.setMaxListeners(500);

if (!client.config.token || client.config.token === "توكن البوت") {
  console.log("❌ ضع توكن البوت في config.json أولاً / Put your bot token in config.json first.");
  process.exit(1);
}
client.login(client.config.token);

client.on("error", (err) => {
  console.log(err);
});

process.on("uncaughtException", (err) => {
  console.log(err);
});
process.on("uncaughtExceptionMonitor", (err) => {
  console.log(err);
});
process.on("unhandledRejection", (err) => {
  console.log(err);
});
