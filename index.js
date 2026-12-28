const { Telegraf } = require('telegraf');
const express = require('express');
const { default: makeWASocket, useMultiFileAuthState, delay, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');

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
    const { version } = await fetchLatestBaileysVersion();
    const { state, saveCreds } = await useMultiFileAuthState(`./session_${number}`);
    const sock = makeWASocket({
      version,
      auth: state,
      printQRInTerminal: false,
      browser: ['Chrome','Chrome','120.0.0.0'],
      syncFullHistory: false
    });
    sock.ev.on('creds.update', saveCreds);

    // Wait for socket to connect small
    await delay(5000);

    if(!sock.authState.creds.registered){
      let code = await sock.requestPairingCode(number);
      code = code?.match(/.{1,4}/g)?.join('-') || code;
      await ctx.reply(`✅ YOUR PAIR CODE:\n\n*${code}*\n\nGo WhatsApp > Linked Devices > Link with phone number > Put this code\n\nE go expire in 1 min`, {parse_mode:'Markdown'});
    } else {
      await ctx.reply('This number don pair before.');
    }
    // Close socket make e no hang
    setTimeout(()=>{ try{ sock.end(); }catch(e){} }, 90000);
  } catch(e){
    console.log(e);
    await ctx.reply('❌ Error! Try again in 1 min. Make sure number correct.');
  }
});

bot.launch();
console.log('Telegram Pair Bot started');
