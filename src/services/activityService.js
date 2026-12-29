// src/services/activityService.js
const { ACTIVITIES, ACTIVITY_INTERVAL_MS } = require('../config/activityMessages');
const logger = require('../config/logger');

let lastIndex = -1;

/**
 * Pone una frase al azar en la actividad del bot, sin repetir la anterior.
 */
function setRandomActivity(client) {
  if (!ACTIVITIES.length) return;

  let index = Math.floor(Math.random() * ACTIVITIES.length);
  if (index === lastIndex) index = (index + 1) % ACTIVITIES.length;
  lastIndex = index;

  try {
    // Copia: discord.js modifica el objeto en las actividades Custom.
    client.user.setPresence({ activities: [{ ...ACTIVITIES[index] }] });
  } catch (err) {
    logger.error('Error cambiando la actividad del bot:', err);
  }
}

function startActivityRotation(client) {
  setRandomActivity(client);
  setInterval(() => setRandomActivity(client), ACTIVITY_INTERVAL_MS);
}

module.exports = {
  setRandomActivity,
  startActivityRotation
};
