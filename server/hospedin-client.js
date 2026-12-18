// Cliente servidor-servidor da API v3 do Hospedin (somente leitura).
// As credenciais vêm de HOSPEDIN_CLIENT_ID / HOSPEDIN_CLIENT_SECRET e nunca
// devem chegar ao navegador, ao Git ou aos logs.
const { externalOrigins } = require('../js/site-config.js');

const baseUrl = externalOrigins.hospedinApi;
const maxBytes = 1024 * 1024;
const maxWindowNights = 365;
const maxPages = 20;
const renewBeforeMs = 5 * 60 * 1000;
const dayMs = 86400000;

class HospedinError extends Error {
  constructor(code, message, status) {
    super(message);
    this.name = 'HospedinError';
    this.code = code;
    if (status) this.status = status;
  }
}
const invalid = message => new HospedinError('invalid_response', message);

const isoDay = value => Date.UTC(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)));
const fromDay = day => new Date(day).toISOString().slice(0, 10);
const addDays = (value, count) => fromDay(isoDay(value) + count * dayMs);
const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(isoDay(value)) && fromDay(isoDay(value)) === value;

function mergeNights(nights) {
  const periods = [];
  for (const date of [...new Set(nights)].sort()) {
    const last = periods.at(-1);
    if (last && last.end === date) last.end = addDays(date, 1);
    else periods.push({ start: date, end: addDays(date, 1) });
  }
  return periods;
}

async function readJson(response) {
  const type = response.headers.get('content-type') || '';
  if (!/^application\/(vnd\.api\+)?json\b/i.test(type)) {
    await response.body?.cancel();
    throw invalid('Resposta do Hospedin em formato inesperado');
  }
  if (Number(response.headers.get('content-length')) > maxBytes) {
    await response.body?.cancel();
    throw invalid('Resposta do Hospedin excede o limite');
  }
  const chunks = []; let total = 0;
  if (response.body) {
    const reader = response.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) { await reader.cancel(); throw invalid('Resposta do Hospedin excede o limite'); }
      chunks.push(value);
    }
  }
  const bytes = new Uint8Array(total); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try { return JSON.parse(new TextDecoder().decode(bytes)); } catch { throw invalid('Resposta do Hospedin não é JSON válido'); }
}

function httpFailure(status) {
  const code = status === 401 ? 'unauthorized' : status === 403 ? 'forbidden' : status === 429 ? 'rate_limited' : 'http';
  return new HospedinError(code, `Hospedin respondeu ${status}`, status);
}

function createHospedinClient(options = {}) {
  const clientId = options.clientId ?? process.env.HOSPEDIN_CLIENT_ID;
  const clientSecret = options.clientSecret ?? process.env.HOSPEDIN_CLIENT_SECRET;
  const fetcher = options.fetch || globalThis.fetch;
  const now = options.now || Date.now;
  const timeoutMs = options.timeoutMs ?? 8000;
  const origin = new URL(baseUrl).origin;
  let cachedToken = null;
  let pendingToken = null;

  const configured = () => [clientId, clientSecret].every(value => typeof value === 'string' && value.trim() !== '');

  async function send(url, init) {
    try {
      return await fetcher(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(timeoutMs) });
    } catch (error) {
      throw new HospedinError(error?.name === 'TimeoutError' ? 'timeout' : 'network', 'Hospedin indisponível');
    }
  }

  async function issueToken() {
    const response = await send(`${baseUrl}/api/v3/authentication/access_tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/vnd.api+json' },
      body: JSON.stringify({ client_id: clientId.trim(), client_secret: clientSecret.trim() })
    });
    if (response.status !== 201 && response.status !== 200) { await response.body?.cancel(); throw httpFailure(response.status); }
    const meta = (await readJson(response))?.meta;
    if (typeof meta?.access_token !== 'string' || !meta.access_token || !Number.isFinite(meta.expires_in) || meta.expires_in <= 0) throw invalid('Token do Hospedin inválido');
    return { value: meta.access_token, expiresAt: now() + meta.expires_in * 1000 };
  }

  async function token() {
    if (!configured()) throw new HospedinError('not_configured', 'Credenciais do Hospedin não configuradas');
    if (cachedToken && cachedToken.expiresAt - now() > renewBeforeMs) return cachedToken.value;
    if (!pendingToken) pendingToken = issueToken().then(issued => { cachedToken = issued; return issued; }).finally(() => { pendingToken = null; });
    return (await pendingToken).value;
  }

  async function get(url) {
    if (new URL(url).origin !== origin) throw invalid('Link fora do domínio do Hospedin');
    for (let attempt = 0; ; attempt++) {
      const bearer = await token();
      const response = await send(url, { method: 'GET', headers: { Authorization: `Bearer ${bearer}`, Accept: 'application/vnd.api+json' } });
      if (response.status === 401 && attempt === 0) {
        await response.body?.cancel();
        if (cachedToken?.value === bearer) cachedToken = null;
        continue;
      }
      if (!response.ok) { await response.body?.cancel(); throw httpFailure(response.status); }
      return readJson(response);
    }
  }

  function apiUrl(path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) url.searchParams.set(name, String(value));
    return url.toString();
  }

  async function occupiedPeriods(placeId, from, to) {
    if (!Number.isSafeInteger(placeId) || placeId <= 0) throw new HospedinError('invalid_input', 'UH do Hospedin inválida');
    if (!validDate(from) || !validDate(to) || to <= from) throw new HospedinError('invalid_input', 'Período inválido');
    const occupied = [];
    for (let start = from; start < to;) {
      const limit = addDays(start, maxWindowNights);
      const end = limit < to ? limit : to;
      const body = await get(apiUrl('/api/v3/availabilities', { check_in: start, check_out: end, place_id: placeId }));
      if (!Array.isArray(body?.data) || !body.data.length) throw invalid('Hospedin não devolveu noites para a UH');
      const nights = new Map();
      for (const row of body.data) {
        const attributes = row?.attributes;
        if (row?.type !== 'availabilities' || !attributes || !validDate(attributes.date) || attributes.place_id !== placeId || ![0, 1].includes(attributes.availability)) throw invalid('Noite em formato inesperado');
        if (attributes.date < start || attributes.date >= end) continue;
        nights.set(attributes.date, Math.min(nights.get(attributes.date) ?? 1, attributes.availability));
      }
      // Uma noite ausente na resposta não é tratada como livre.
      for (let date = start; date < end; date = addDays(date, 1)) if (nights.get(date) !== 1) occupied.push(date);
      start = end;
    }
    return mergeNights(occupied);
  }

  async function list(path) {
    const items = [];
    let url = apiUrl(path, { 'page[size]': 100 });
    for (let page = 0; url; page++) {
      if (page >= maxPages) throw invalid('Paginação do Hospedin longa demais');
      const body = await get(url);
      if (!Array.isArray(body?.data)) throw invalid('Lista do Hospedin em formato inesperado');
      items.push(...body.data);
      const next = body.links?.next;
      if (next == null) url = null;
      else {
        const nextUrl = new URL(next, baseUrl);
        if (nextUrl.origin !== origin) throw invalid('Link fora do domínio do Hospedin');
        url = nextUrl.toString();
      }
    }
    return items;
  }

  async function listPlaces() {
    return (await list('/api/v3/rooms')).map(item => ({
      id: Number(item.id), title: item.attributes?.title ?? '', placeTypeId: item.attributes?.place_type_id ?? null, active: item.attributes?.status === true
    }));
  }

  async function listPlaceTypes() {
    return (await list('/api/v3/room_types')).map(item => ({
      id: Number(item.id), title: item.attributes?.title ?? '', occupants: item.attributes?.occupants ?? null, active: item.attributes?.status === true
    }));
  }

  return { configured, occupiedPeriods, listPlaces, listPlaceTypes };
}

module.exports = { createHospedinClient, HospedinError, mergeNights, baseUrl };
