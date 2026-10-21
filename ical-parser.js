const ical = require('node-ical');
const { addDays, validDate } = require('./availability-core.js');
const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza', year: 'numeric', month: '2-digit', day: '2-digit' });
function civilDate(date) {
  if (date.dateOnly) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  const parts = Object.fromEntries(formatter.formatToParts(date).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
function parseCalendar(source) {
  if (typeof source !== 'string' || !/BEGIN:VCALENDAR\b/.test(source) || !/END:VCALENDAR\b/.test(source)) throw new Error('Calendário iCal inválido');
  let data;
  try { data = ical.sync.parseICS(source); } catch { throw new Error('Calendário iCal inválido'); }
  if (!data || !Object.values(data).some(item => item?.type === 'VCALENDAR')) throw new Error('Calendário iCal inválido');
  const periods = [];
  for (const event of Object.values(data)) {
    if (event?.type !== 'VEVENT') continue;
    if (!(event.start instanceof Date) || !(event.end instanceof Date) || !Number.isFinite(event.start.getTime()) || !Number.isFinite(event.end.getTime())) throw new Error('Evento iCal inválido');
    const start = civilDate(event.start);
    let end = civilDate(event.end);
    if (!validDate(start) || !validDate(end)) throw new Error('Evento iCal inválido');
    if (!event.start.dateOnly && end <= start && event.end > event.start) end = addDays(start, 1);
    if (end <= start) throw new Error('Evento iCal inválido');
    periods.push({ start, end });
  }
  periods.sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));
  const merged = [];
  for (const period of periods) {
    const previous = merged.at(-1);
    if (previous && period.start <= previous.end) previous.end = previous.end > period.end ? previous.end : period.end;
    else merged.push({ ...period });
  }
  return merged;
}
module.exports = { parseCalendar };
