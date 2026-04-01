const { Client, GatewayIntentBits } = require('discord.js');
const https = require('https');
const http = require('http');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;
const WATCHED_CHANNEL_ID = process.env.WATCHED_CHANNEL_ID;
const BOT_TOKEN = process.env.BOT_TOKEN;

client.once('ready', () => {
  console.log('aipublicity Discord bot is online');
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.channel.id !== WATCHED_CHANNEL_ID) return;

  const content = message.content.toUpperCase().trim();
  
  const isApproval = content.startsWith('APPROVE') || content.startsWith('REDO');
  if (!isApproval) return;

  console.log('Approval received:', message.content);

  const payload = JSON.stringify({
    content: message.content,
    author: message.author.username,
    channelId: message.channel.id,
    timestamp: message.createdTimestamp
  });

  const url = new URL(N8N_WEBHOOK_URL);
  const options = {
    hostname: url.hostname,
    port: url.port || (url.protocol === 'https:' ? 443 : 80),
    path: url.pathname,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload)
    }
  };

  const req = (url.protocol === 'https:' ? https : http).request(options, (res) => {
    console.log('N8N response status:', res.statusCode);
    message.react('✅');
  });

  req.on('error', (error) => {
    console.error('Error sending to N8N:', error);
    message.react('❌');
  });

  req.write(payload);
  req.end();
});

client.login(BOT_TOKEN);
