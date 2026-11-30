const client = require('..');
var ms = require("ms")
var Discord = require("discord.js");

client.on('ready', () => {
    console.log('Bot is ready!');
    client.user.setStatus("dnd") //من هون حاله البوت
    client.user.setActivity({"name":"Nova Bot","type":Discord.ActivityType.Playing}) //من هون تغير الكلام حق الحاله للبوت
 
});
