const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');
const fs = require('fs');
const cron = require('node-cron');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

const FILE = './cumple.json';

function cargarCumples() {
  if (!fs.existsSync(FILE)) return {};
  return JSON.parse(fs.readFileSync(FILE));
}

function guardarCumples(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

client.once('ready', () => {
  console.log('Bot listo 🎂');

  cron.schedule('0 9 * * *', () => {
    const data = cargarCumples();
    const hoy = new Date();
    const fechaHoy = `${hoy.getDate()}/${hoy.getMonth() + 1}`;

    client.guilds.cache.forEach(guild => {
      const canal = guild.systemChannel;
      if (!canal) return;

      for (let userId in data) {
        if (data[userId] === fechaHoy) {
          const user = client.users.cache.get(userId);
          if (!user) continue;

          canal.send({
            content: `🎉 Feliz cumpleaños <@${userId}> 🎂`,
            files: [user.displayAvatarURL({ extension: 'png', size: 512 })]
          });
        }
      }
    });
  });
});

client.on('messageCreate', message => {
  if (!message.content.startsWith('!cumple')) return;

  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply('No tenés permisos ❌');
  }

  const args = message.content.split(' ');
  const user = message.mentions.users.first();
  const fecha = args[2];

  if (!user || !fecha) {
    return message.reply('Usá: !cumple @usuario DD/MM');
  }

  const data = cargarCumples();
  data[user.id] = fecha;
  guardarCumples(data);

  message.reply(`Cumple registrado 🎂 (${fecha})`);
});

client.login('MTQ4NjA2NzYxNDI3MzkwMDY0Ng.G9kU5Y.4aSQ4mdCRLFAB-uKmUCA7OoVHJQEZBu361ldEg');