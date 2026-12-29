// src/services/profileLogService.js
//
// Logs de cambios de perfil (foto, nombre visible, username).
// Las fotos se suben como adjuntos: el enlace del CDN de una foto anterior
// puede dejar de funcionar, el adjunto queda guardado en el canal de logs.
const axios = require('axios');
const {
  getUserEventLogChannel,
  getAdminEventLogChannel,
  getAdminLogFlag
} = require('./guildService');
const { buildLogEmbed } = require('../utils/embedLogger');
const logger = require('../config/logger');

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/**
 * Descarga la foto que tenía/tiene un User o GuildMember.
 * Si el GIF no se puede bajar (p. ej. por tamaño), intenta la versión estática.
 *
 * @param {import('discord.js').User|import('discord.js').GuildMember} target
 * @param {string} baseName  nombre del adjunto, sin extensión
 * @returns {Promise<{attachment: Buffer, name: string}|null>}
 */
async function downloadAvatar(target, baseName) {
  const urls = new Set([
    target.displayAvatarURL({ extension: 'png', size: 512 }),
    target.displayAvatarURL({ extension: 'png', size: 512, forceStatic: true })
  ]);

  for (const url of urls) {
    try {
      const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 10000,
        maxContentLength: MAX_IMAGE_BYTES
      });
      const ext = new URL(url).pathname.endsWith('.gif') ? 'gif' : 'png';
      return { attachment: Buffer.from(res.data), name: `${baseName}.${ext}` };
    } catch (err) {
      logger.warn(`No se pudo descargar la foto (${baseName}) ${url}: ${err.message}`);
    }
  }

  return null;
}

/**
 * Descarga las fotos anterior y nueva de un cambio de foto.
 */
async function downloadAvatarChange(oldTarget, newTarget) {
  const [before, after] = await Promise.all([
    downloadAvatar(oldTarget, 'antes'),
    downloadAvatar(newTarget, 'despues')
  ]);
  return { before, after };
}

/**
 * Canal de logs de usuario o, si no está configurado, el de logs administrativos.
 */
async function resolveProfileLogChannelId(guildId) {
  const userChannelId = await getUserEventLogChannel(guildId);
  if (userChannelId) return userChannelId;

  if (!(await getAdminLogFlag(guildId))) return null;
  return getAdminEventLogChannel(guildId);
}

/**
 * @param {import('discord.js').Client} client
 * @param {string} guildId
 * @param {Object} options
 * @param {string} options.title
 * @param {string} options.description
 * @param {{before: Object|null, after: Object|null}} [options.photos]
 */
async function sendProfileLog(client, guildId, { title, description, photos = null }) {
  try {
    const guild = client.guilds.cache.get(guildId);
    if (!guild) return;

    const channelId = await resolveProfileLogChannelId(guildId);
    if (!channelId) return;

    const channel = guild.channels.cache.get(channelId);
    if (!channel) {
      logger.warn(`Canal de logs de perfil ${channelId} no encontrado en guild ${guildId}`);
      return;
    }

    const embed = buildLogEmbed(client, { level: 'info', title, description });
    if (!photos) {
      await channel.send({ embeds: [embed] });
      return;
    }

    const photoEmbed = (label, file) => (file
      ? { title: label, color: embed.color, image: { url: `attachment://${file.name}` } }
      : { title: label, color: embed.color, description: '(no se pudo recuperar la foto)' });

    try {
      await channel.send({
        embeds: [
          embed,
          photoEmbed('Foto anterior', photos.before),
          photoEmbed('Foto nueva', photos.after)
        ],
        files: [photos.before, photos.after].filter(Boolean)
      });
    } catch (err) {
      // Sin permiso de adjuntar archivos, por ejemplo: no perder el log.
      logger.error(`Error enviando fotos al log de perfil del guild ${guildId}:`, err);
      await channel.send({ embeds: [embed] });
    }
  } catch (err) {
    logger.error(`Error enviando log de perfil al guild ${guildId}:`, err);
  }
}

module.exports = {
  downloadAvatarChange,
  sendProfileLog
};
