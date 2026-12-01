# Projects Store Bot — Sell Projects on Discord

> A Discord bot for selling projects and source code through tickets: an order button that opens a private ticket, a paginated project menu, ProBot credit payments with tax handled, and automatic delivery of the project in DMs once the transfer is confirmed, plus purchase logs and a review room.

[🌐 Live page / صفحة المشروع](https://ahmadds.qzz.io/w/projects-store-bot) · [⬇️ Download / تحميل](https://ahmadds.qzz.io/files/projects_bot.zip)

**Version:** 1.0.0  
**Language:** JavaScript  
`Discord` `Bot` `JavaScript` `Node.js` `ProBot` `Shop` `Tickets` `discord.js` `Dark Studio`

## 🚀 Setup
1. Download the project and extract it, then install Node.js (v18 or newer) on your PC, or make sure it's on your hosting
2. From the Discord Developer Portal, create a bot, copy its token and enable Message Content Intent
3. Open `config.json` and fill in the token, `serverid`, `botid`, `bankid` (the bank account's ID), `clientrole`, `parent` (the category), `channellog` and `reviewRoom`
4. Open `projects.js` and add your projects (name, description, download link, price)
5. Open a terminal in the project folder (type `cmd` in the folder's address bar and press Enter), then install the packages with the {{Install packages command}}
6. Start it with the {{Run command}}
7. Invite the bot with Administrator, or with Manage Channels, Manage Roles, Send Messages and Embed Links
8. In your server type `$panel` to send the order panel; a member clicks Order !, picks a project and transfers the amount, and once ProBot confirms it the project arrives in their DMs

```bash
# Install packages command
npm install
# Run command
node index.js
```

## 🚀 طريقة التشغيل
1. نزّل المشروع وفك الضغط عنه، وثبّت Node.js (الإصدار 18 أو أحدث) على جهازك أو تأكد إنه مثبت على الاستضافة
2. من Discord Developer Portal أنشئ بوت وانسخ التوكن وفعّل Message Content Intent
3. افتح `config.json` وعبّي التوكن و serverid و botid و bankid (آي دي حساب البنك) و clientrole و parent (الكاتيجوري) و channellog و reviewRoom
4. افتح `projects.js` وأضف مشاريعك (الاسم، الوصف، رابط التحميل، السعر)
5. افتح الـ cmd داخل مجلد المشروع (اكتب cmd في شريط عنوان المجلد واضغط Enter)، ثم نزّل الحزم عن طريق {{أمر تثبيت الحزم}}
6. شغّل المشروع عن طريق {{أمر التشغيل}}
7. ادعُ البوت بصلاحيات Administrator أو Manage Channels و Manage Roles و Send Messages و Embed Links
8. في السيرفر اكتب $panel لإرسال لوحة الطلب، والعضو يضغط زر Order ! ويختار المشروع ويحوّل المبلغ، وبعد تأكيد ProBot يوصله المشروع بالخاص

## 📝 بالعربي

**بوت بيع بروجكتات**

بوت ديسكورد لبيع المشاريع والأكواد عبر التذاكر: زر لفتح تذكرة خاصة، قائمة مشاريع بصفحات، دفع بكريدت ProBot مع احتساب الضريبة، وإرسال المشروع بالخاص تلقائياً بعد تأكيد التحويل مع سجل مشتريات وروم تقييم.

---
Made with ❤️ — more projects at https://ahmadds.qzz.io

📦 [All versions / كل الإصدارات](https://github.com/lnmx7/projects-store-bot/releases)
