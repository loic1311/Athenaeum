// Adapt the current catalog without modifying persisted keys or loading all lesson packs.
import { summaries } from '../academy/catalog.js?v=161';
import { readingProgrammes } from '../academy/history-programmes.js?v=161';
import { studyReadings } from '../academy/study-history.js?v=150';

export const buildings = Object.freeze([
  'Paideia', 'Lingua', 'Bibliotheca', 'Encyclopaedia', 'Traditio', 'Examens', 'Overige',
]);
export const paths = Object.freeze([
  ['Mesopotamië', 'aarde', 10], ['Egypte', 'geel', 20], ['Griekenland', 'blauw', 25],
  ['Rome', 'rood', 25], ['Middeleeuwen', 'groen', 25], ['Vroegmoderne tijd', 'oranje', 25],
  ['Moderne en hedendaagse tijd', 'paars', 25],
].map(([name, colour, target]) => Object.freeze({name, colour, target})));

export function legacyCatalogue() {
  return summaries.map(({id, track, title, pack}) => ({id, track, title, pack}));
}

export function romanPilot() {
  const route = readingProgrammes('roman').find(p => p.anchor === 'acad-eerste-triumviraat');
  if (!route?.parts.length) throw Error('Romeinse leesreeks ontbreekt');
  return route.parts.map(({id, title}) => ({id, title}));
}

// Pure projection. Readings are evidence of activity, never of mastery.
export function readingProgress(records, profile, now = Date.now()) {
  if (!profile || !Number.isFinite(now)) throw Error('Profiel en tijdstip vereist');
  const latest = new Map(), days = new Set();
  for (const {lesson, at} of studyReadings(records.filter(r => r.profile === profile))) {
    if (!lesson || !Number.isSafeInteger(at) || at < 0 || at > now) continue;
    const date = new Date(at);
    if (!Number.isFinite(date.getTime())) continue;
    days.add([date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'),
      String(date.getDate()).padStart(2,'0')].join('-'));
    if (!latest.has(lesson) || latest.get(lesson).at < at) {
      latest.set(lesson, {at, recent: now - at < 30 * 86400000});
    }
  }
  return {latest, days};
}
