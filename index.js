require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Bot } = require('grammy');

const { BOT_TOKEN, ADMIN_ID } = process.env;
if (!BOT_TOKEN) { console.error('Put BOT_TOKEN in .env'); process.exit(1); }
const admin = Number(ADMIN_ID);

const FILE = path.join(__dirname, 'data.json');
const map = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
const bot = new Bot(BOT_TOKEN);
const pm = bot.chatType('private');

pm.command('id', ctx => ctx.reply(String(ctx.from.id)));
pm.command('start', ctx => ctx.reply('أهلاً! اكتب رسالتك وسنرد عليك هنا.'));

pm.on('message', async ctx => {
  if (!admin) return ctx.reply('البوت لم يُضبط بعد.');
  if (ctx.from.id === admin) {
    const user = map[ctx.message.reply_to_message?.message_id];
    if (!user) return ctx.reply('للرد: اعمل Reply على رسالة المستخدم.');
    await ctx.copyMessage(user);
    return ctx.reply('تم الإرسال ✅');
  }
  const header = await ctx.api.sendMessage(admin, `من: ${ctx.from.first_name} (${ctx.from.id})`);
  const copy = await ctx.copyMessage(admin);
  map[header.message_id] = ctx.from.id;
  map[copy.message_id] = ctx.from.id;
  fs.writeFileSync(FILE, JSON.stringify(map));
  return ctx.reply('وصلت رسالتك ✅');
});

bot.catch(err => console.error(err.error));
bot.start();
