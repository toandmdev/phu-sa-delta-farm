// The delta's year: four seasons of ten days. The flood is not a disaster, it is a date on the calendar.
import { hash01 } from '../world/rng.js';

export const DAYS_PER_SEASON = 10;
export const YEAR_DAYS = 40;

export const SEASONS = [
  { id: 'dry', name: 'Mùa Khô', en: 'Dry Season', rain: 0.06, sky: '#f6d58b', tint: 'rgba(255,214,140,0.10)', grass: '#9cbf55' },
  { id: 'rains', name: 'Mùa Mưa', en: 'Rainy Season', rain: 0.5, sky: '#b9d2c6', tint: 'rgba(120,170,160,0.08)', grass: '#6fae49' },
  { id: 'flood', name: 'Mùa Nước Nổi', en: 'Flood Season', rain: 0.3, sky: '#c9d9d2', tint: 'rgba(110,150,170,0.10)', grass: '#64a64c' },
  { id: 'tet', name: 'Mùa Gặt & Tết', en: 'Harvest & Tết', rain: 0.1, sky: '#f7c98a', tint: 'rgba(255,190,120,0.10)', grass: '#8cb64e' },
];

export function seasonOf(day) {
  return Math.floor(((day - 1) % YEAR_DAYS) / DAYS_PER_SEASON);
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function yearOf(day) {
  return Math.floor((day - 1) / YEAR_DAYS) + 1;
}

// The river covers the low fields from flood day 2 to day 9; the forecast is public from day 1 of the year.
export function isFloodDay(day) {
  const d = ((day - 1) % YEAR_DAYS) + 1;
  return d >= 22 && d <= 29;
}

// Floating-market fair every fifth day: the boat pays more.
export function isMarketDay(day) {
  return day % 5 === 0;
}

export function isTet(day) {
  return ((day - 1) % YEAR_DAYS) + 1 === YEAR_DAYS;
}

export function weatherOf(seed, day) {
  if (isFloodDay(day)) return hash01(seed, day * 7 + 3) < 0.45 ? 'rain' : 'cloud';
  const s = SEASONS[seasonOf(day)];
  const r = hash01(seed, day * 7 + 1);
  if (r < s.rain) return 'rain';
  if (r < s.rain + 0.2) return 'cloud';
  return 'sun';
}

export function clockText(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  const m = Math.floor(minutes % 60 / 10) * 10;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
