const { Telegraf } = require('telegraf');
const express = require('express');
const { default: makeWASocket, useMultiFileAuthState, delay } = require('@whiskeysockets/baileys');

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if(!BOT_TOKEN){ console.log('No TELEGRAM_BOT_TOKEN!'); process.exit(1); }

const bot = new Telegraf(BOT_TOKEN);
const app = express();
app.get('/', (req,res)=>res.send('Carlos Pair Bot is Live 🔥'));
app.listen(process.env.PORT || 3000, ()=>console.log('Web server running'));

bot.start((ctx)=>{
  ctx.reply(`🔥 Welcome to CARLOS XMD PAIR\n\nTo pair:\n/pair 2348012345678\n\nPut your WhatsApp number with country code, no + , no 0`);
});

bot.command('pair', async (ctx)=>{
  let number = ctx.message.text.split(' ')[1];
  if(!number) return ctx.reply('Put number na!\nExample:\n/pair 2348012345678');
  number = number.replace(/[^0-9]/g,'');
  await ctx.reply(`⏳ Generating code for ${number}... wait small`);
  try{
    const { state, saveCreds } = await useMultiFileAuthState(`./session_${number}_${Date.now()}`);
    const sock = makeWASocket({ auth: state, printQRInTerminal: false, browser: ['Carlos XMD','Chrome','1.0'] });
    sock.ev.on('creds.update', saveCreds);
    await delay(10000);
    if(!sock.authState.creds.registered){
      let code = await sock.requestPairingCode(number);
      code = code?.match(/.{1,4}/g)?.join('-') || code;
      await ctx.reply(`✅ YOUR PAIR CODE:\n\n*${code}*\n\nGo WhatsApp > Linked Devices > Link with phone number > Put this code\n\nE go expire in 1 min, if e expire do /pair again`, {parse_mode:'Markdown'});
    } else {
      await ctx.reply('This number don pair before.');
    }
  } catch(e){
    console.log(e);
    await ctx.reply('❌ Error! Try again in 1 min. Make sure number correct.');
  }
});

bot.launch();
console.log('Telegram Pair Bot started');
