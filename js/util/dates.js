/**
 * Calendar helpers. Every "day" in Project Gamma is an Israeli calendar day
 * (Asia/Jerusalem), the same rule the database view activity_days uses, so a
 * streak never breaks at 02:00 because of UTC.
 * Day keys are 'YYYY-MM-DD' strings; arithmetic on them is done in UTC to
 * avoid daylight-saving surprises.
 */
import { TIME_ZONE } from '../config.js';

const DAY_MS = 86400000;

const partsFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
});

/** 'YYYY-MM-DD' of the given moment, in Israel. */
export function dayKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const p = Object.fromEntries(partsFmt.formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

export function todayKey() {
  return dayKey(new Date());
}

function keyToUTC(key) {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function isDayKey(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(keyToUTC(value));
}

export function addDays(key, n) {
  return new Date(keyToUTC(key) + n * DAY_MS).toISOString().slice(0, 10);
}

/** a - b, in whole days. */
export function diffDays(a, b) {
  return Math.round((keyToUTC(a) - keyToUTC(b)) / DAY_MS);
}

/** 0 = Sunday … 6 = Saturday (the Israeli week starts on Sunday). */
export function weekday(key) {
  return new Date(keyToUTC(key)).getUTCDay();
}

export function startOfWeek(key) {
  return addDays(key, -weekday(key));
}

const longFmt = new Intl.DateTimeFormat('he-IL', {
  timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});
const timeFmt = new Intl.DateTimeFormat('he-IL', {
  timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
const shortTimeFmt = new Intl.DateTimeFormat('he-IL', {
  timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

/** "יום שלישי, 1 בדצמבר 2026" */
export function formatLongDate(date = new Date()) {
  return longFmt.format(date);
}

/** "21:04:33" */
export function formatTime(date = new Date()) {
  return timeFmt.format(date);
}

/** "01/12 21:04" (Israel time). */
export function formatStamp(date) {
  const d = date instanceof Date ? date : new Date(date);
  const [, m, day] = dayKey(d).split('-');
  return `${day}/${m} ${shortTimeFmt.format(d)}`;
}

/** "01/12" for a day key. */
export function formatDayShort(key) {
  const [, m, d] = key.split('-');
  return `${d}/${m}`;
}

/** "1 בדצמבר" for a day key. */
export function formatDayLong(key) {
  return new Intl.DateTimeFormat('he-IL', { timeZone: 'UTC', day: 'numeric', month: 'long' })
    .format(new Date(keyToUTC(key)));
}
