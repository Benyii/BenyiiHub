// src/config/activityMessages.js
//
// Frases que rotan en la actividad del bot. Agrega o quita las que quieras.
// Discord antepone el texto según el tipo:
//   Playing   → "Jugando a ..."
//   Watching  → "Viendo ..."
//   Listening → "Escuchando ..."
//   Custom    → la frase tal cual
const { ActivityType } = require('discord.js');

const ACTIVITIES = [
  { type: ActivityType.Custom, name: 'Wena po, ¿tai bien?' },
  { type: ActivityType.Custom, name: 'Tengo 20 lucas noma, ¿me alcanza?' },
  { type: ActivityType.Custom, name: 'Te estoy juzgando en silencio po' },
  { type: ActivityType.Custom, name: 'La pizza con piña es delito' },
  { type: ActivityType.Custom, name: 'Una partida más y me acuesto' },
  { type: ActivityType.Custom, name: 'Voy al tiro, dame 5 minutos' },
  { type: ActivityType.Custom, name: 'No era lag, era yo nomás' },
  { type: ActivityType.Custom, name: 'Sígueme en Twitch po: BenyiiVT' },
  { type: ActivityType.Playing, name: 'hacerme el loco' },
  { type: ActivityType.Playing, name: 'que mañana me duermo temprano' },
  { type: ActivityType.Watching, name: 'quién se cambió la foto' },
  { type: ActivityType.Watching, name: 'si los caballos son seres humanos' },
  { type: ActivityType.Listening, name: 'puras excusas' }
];

// Cada cuánto cambia la frase
const ACTIVITY_INTERVAL_MS = 10 * 60 * 1000;

module.exports = {
  ACTIVITIES,
  ACTIVITY_INTERVAL_MS
};
