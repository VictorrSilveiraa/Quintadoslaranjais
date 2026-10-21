const catalog = require('./chalet-data.js');
const siteConfig = require('./site-config.js');
const core = require('./availability-core.js');
const { createAvailabilityService } = require('./availability-service.js');
const priorities = ['terra', 'beija-flor', 'bromelia', 'lima', 'tangerina'];
const defaultChalets = priorities.map(key => catalog.chaletData[key]);
const service = createAvailabilityService();
const error = (status, message) => ({ status, body: { error: message } });
function todayInFortaleza(now) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Fortaleza', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
function one(params, name, fallback = null) { const values = params.getAll(name); return values.length > 1 ? null : values[0] ?? fallback; }
function count(params, name, fallback) { const raw = one(params, name, String(fallback)); return /^\d+$/.test(raw ?? '') ? Number(raw) : NaN; }
function withinWindow(from, to, today, maxNights) {
  if (!core.validDate(from) || !core.validDate(to) || from < today || to <= from) return false;
  const days = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000;
  const latest = new Date(`${today}T00:00:00Z`); latest.setUTCMonth(latest.getUTCMonth() + 15);
  return days <= maxNights && to <= latest.toISOString().slice(0, 10);
}
function createApi(options = {}) {
  const chalets = options.catalog || defaultChalets;
  const getAll = options.getAll || (keys => service.getAll(keys));
  const now = options.now || (() => new Date());
  async function trustedSnapshots() {
    const snapshots = await getAll(chalets.map(chalet => chalet.key));
    return Object.fromEntries(chalets.map(chalet => {
      const snapshot = snapshots[chalet.key];
      // A recent feed is not proof of complete coverage. Preserve known blocks,
      // but never advertise free nights for a feed that missed Airbnb blocks.
      return [chalet.key, chalet.calendarFeedVerified === false && snapshot?.status === 'fresh'
        ? { ...snapshot, status: 'unverified' }
        : snapshot];
    }));
  }
  async function availability(params) {
    const checkin = one(params, 'checkin'), checkout = one(params, 'checkout');
    const adults = count(params, 'adults', 1), children = count(params, 'children', 0), babies = count(params, 'babies', 0), pets = count(params, 'pets', 0);
    if (!withinWindow(checkin, checkout, todayInFortaleza(now()), 90)) return error(400, 'Confira as datas da estadia. O limite é 90 noites nos próximos 15 meses.');
    if (![adults, children, babies, pets].every(value => Number.isInteger(value) && value >= 0 && value <= 99) || adults < 1) return error(400, 'Confira a quantidade de adultos, crianças, bebês e animais.');
    const guests = one(params, 'guests');
    if (guests !== null && (!/^\d+$/.test(guests) || Number(guests) !== adults + children)) return error(400, 'A quantidade de hóspedes não corresponde aos adultos e crianças.');
    const snapshots = await trustedSnapshots();
    const result = core.search(chalets, { checkin, checkout, adults, children, babies, pets }, snapshots);
    return { status: 200, body: result };
  }
  async function blockedDates(params) {
    const chalet = one(params, 'chalet');
    if (chalet !== null && !chalets.some(item => item.key === chalet)) return error(400, 'Chalé inválido.');
    const from = one(params, 'from'), to = one(params, 'to');
    if (!withinWindow(from, to, todayInFortaleza(now()), 470)) return error(400, 'Confira o período do calendário.');
    const snapshots = await trustedSnapshots();
    const ranges = chalets.map(item => snapshots[item.key]);
    const unknownChalets = chalets.filter(item => !Array.isArray(snapshots[item.key]?.periods) || !['fresh', 'stale'].includes(snapshots[item.key]?.status)).map(item => item.key);
    const stale = ranges.some(item => item?.status === 'stale');
    const allBlockedNights = [];
    if (!unknownChalets.length) {
      for (let date = from; date < to; date = core.addDays(date, 1)) {
        if (ranges.every(item => core.conflicts(item.periods, date, core.addDays(date, 1)))) allBlockedNights.push(date);
      }
    }
    const selected = chalet ? snapshots[chalet] : null;
    return { status: 200, body: {
      blockedNights: selected && Array.isArray(selected.periods) ? core.nights(selected.periods, from, to) : [],
      allBlockedNights, dataFreshness: unknownChalets.length ? 'unknown' : stale ? 'stale' : 'fresh',
      chaletFreshness: selected?.status || 'unknown', unknownChalets
    } };
  }
  return { availability, blockedDates };
}
const liveApi = createApi();
const recent = new Map();
async function handle(kind, request, response) {
  if (request.method !== 'GET') return response.writeHead(405, { Allow: 'GET' }).end();
  const ip = String(request.headers['x-forwarded-for'] || request.socket?.remoteAddress || '').split(',')[0];
  const now = Date.now(); const history = (recent.get(ip) || []).filter(time => now - time < 60000);
  if (history.length >= 60) return response.writeHead(429, { 'Content-Type': 'application/json; charset=utf-8', 'Retry-After': '60' }).end(JSON.stringify({ error: 'Muitas consultas. Tente novamente em um minuto.' }));
  history.push(now); recent.set(ip, history);
  if (recent.size > 500) for (const [key, values] of recent) if (values.at(-1) < now - 60000) recent.delete(key);
  try {
    const params = new URL(request.url, siteConfig.local.origin).searchParams;
    const result = await liveApi[kind](params);
    response.writeHead(result.status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }).end(JSON.stringify(result.body));
  } catch {
    response.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(JSON.stringify({ error: 'Não foi possível consultar os calendários agora.' }));
  }
}
module.exports = { createApi, handle, todayInFortaleza, withinWindow };
