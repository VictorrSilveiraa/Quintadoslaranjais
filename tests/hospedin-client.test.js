const test = require('node:test');
const assert = require('node:assert/strict');
const { createHospedinClient, mergeNights, baseUrl } = require('../server/hospedin-client.js');

const json = (body, status = 200, type = 'application/vnd.api+json') => new Response(JSON.stringify(body), { status, headers: { 'content-type': type } });
const tokenBody = (token = 'tok-1', expiresIn = 3600) => ({ meta: { access_token: token, token_type: 'Bearer', expires_in: expiresIn, expires_at: '2026-12-18T00:00:00Z' } });
const night = (date, availability, placeId = 7) => ({ type: 'availabilities', id: `p-${placeId}-${date}`, attributes: { date, place_type_id: 3, place_id: placeId, availability } });

function fakeFetch(routes) {
  const calls = [];
  const fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    const parsed = new URL(url);
    const handler = routes[parsed.pathname];
    if (!handler) throw new Error(`rota inesperada ${parsed.pathname}`);
    return handler(parsed, init, calls);
  };
  return { fetch, calls };
}

test('issues one token, reuses it and sends it only as a Bearer header', async () => {
  const { fetch, calls } = fakeFetch({
    '/api/v3/authentication/access_tokens': () => json(tokenBody(), 201),
    '/api/v3/availabilities': url => json({ data: [night(url.searchParams.get('check_in'), 1)] })
  });
  const client = createHospedinClient({ clientId: 'id-1', clientSecret: 'secret-1', fetch });
  await client.occupiedPeriods(7, '2026-12-20', '2026-12-21');
  await client.occupiedPeriods(7, '2026-12-20', '2026-12-21');
  const tokenCalls = calls.filter(call => call.url.endsWith('/access_tokens'));
  assert.equal(tokenCalls.length, 1);
  assert.equal(tokenCalls[0].url, `${baseUrl}/api/v3/authentication/access_tokens`);
  assert.equal(tokenCalls[0].init.method, 'POST');
  assert.deepEqual(JSON.parse(tokenCalls[0].init.body), { client_id: 'id-1', client_secret: 'secret-1' });
  const dataCalls = calls.filter(call => call.url.includes('/availabilities'));
  assert.equal(dataCalls.length, 2);
  for (const call of dataCalls) {
    assert.equal(call.init.headers.Authorization, 'Bearer tok-1');
    assert.equal(call.init.redirect, 'error');
    assert.ok(!call.url.includes('secret-1'));
    assert.ok(!JSON.stringify(call.init.headers).includes('secret-1'));
  }
});

test('renews the token before it expires', async () => {
  let time = Date.UTC(2026, 11, 17), issued = 0;
  const { fetch } = fakeFetch({
    '/api/v3/authentication/access_tokens': () => json(tokenBody(`tok-${++issued}`), 201),
    '/api/v3/availabilities': url => json({ data: [night(url.searchParams.get('check_in'), 1)] })
  });
  const client = createHospedinClient({ clientId: 'id', clientSecret: 'secret', fetch, now: () => time });
  await client.occupiedPeriods(7, '2026-12-20', '2026-12-21');
  time += 56 * 60000;
  await client.occupiedPeriods(7, '2026-12-20', '2026-12-21');
  assert.equal(issued, 2);
});

test('retries once with a new token when the API answers 401', async () => {
  let issued = 0, dataCalls = 0;
  const { fetch } = fakeFetch({
    '/api/v3/authentication/access_tokens': () => json(tokenBody(`tok-${++issued}`), 201),
    '/api/v3/availabilities': (url, init) => {
      dataCalls++;
      if (init.headers.Authorization === 'Bearer tok-1') return json({ errors: [{ status: '401' }] }, 401);
      return json({ data: [night(url.searchParams.get('check_in'), 0)] });
    }
  });
  const client = createHospedinClient({ clientId: 'id', clientSecret: 'secret', fetch });
  assert.deepEqual(await client.occupiedPeriods(7, '2026-12-20', '2026-12-21'), [{ start: '2026-12-20', end: '2026-12-21' }]);
  assert.equal(issued, 2);
  assert.equal(dataCalls, 2);
});

test('turns occupied nights into merged periods and treats missing nights as occupied', async () => {
  const { fetch } = fakeFetch({
    '/api/v3/authentication/access_tokens': () => json(tokenBody(), 201),
    '/api/v3/availabilities': () => json({ data: [
      night('2026-12-20', 1), night('2026-12-21', 0), night('2026-12-22', 0),
      night('2026-12-23', 1), night('2026-12-25', 1)
    ] })
  });
  const client = createHospedinClient({ clientId: 'id', clientSecret: 'secret', fetch });
  assert.deepEqual(await client.occupiedPeriods(7, '2026-12-20', '2026-12-26'), [
    { start: '2026-12-21', end: '2026-12-23' },
    { start: '2026-12-24', end: '2026-12-25' }
  ]);
});

test('splits long ranges into windows of at most 365 nights', async () => {
  const { fetch, calls } = fakeFetch({
    '/api/v3/authentication/access_tokens': () => json(tokenBody(), 201),
    '/api/v3/availabilities': () => json({ data: [night('2026-12-20', 1)] })
  });
  const client = createHospedinClient({ clientId: 'id', clientSecret: 'secret', fetch });
  await client.occupiedPeriods(7, '2026-12-20', '2028-03-01');
  const windows = calls.filter(call => call.url.includes('/availabilities')).map(call => {
    const url = new URL(call.url);
    return [url.searchParams.get('check_in'), url.searchParams.get('check_out'), url.searchParams.get('place_id')];
  });
  assert.deepEqual(windows, [['2026-12-20', '2027-12-20', '7'], ['2027-12-20', '2028-03-01', '7']]);
});

test('rejects answers that do not describe the requested unit', async () => {
  for (const data of [[], [night('2026-12-20', 1, 99)], [night('2026-12-20', 2)], [{ type: 'other', attributes: {} }]]) {
    const { fetch } = fakeFetch({
      '/api/v3/authentication/access_tokens': () => json(tokenBody(), 201),
      '/api/v3/availabilities': () => json({ data })
    });
    const client = createHospedinClient({ clientId: 'id', clientSecret: 'secret', fetch });
    await assert.rejects(client.occupiedPeriods(7, '2026-12-20', '2026-12-21'), { code: 'invalid_response' });
  }
});

test('reports HTTP failures by code without leaking credentials', async () => {
  for (const [status, code] of [[403, 'forbidden'], [429, 'rate_limited'], [500, 'http']]) {
    const { fetch } = fakeFetch({
      '/api/v3/authentication/access_tokens': () => json(tokenBody('tok-secret-value'), 201),
      '/api/v3/availabilities': () => json({ errors: [{ status: String(status) }] }, status)
    });
    const client = createHospedinClient({ clientId: 'id', clientSecret: 'secret-value', fetch });
    await assert.rejects(client.occupiedPeriods(7, '2026-12-20', '2026-12-21'), error => {
      assert.equal(error.code, code);
      assert.ok(!error.message.includes('secret-value'));
      assert.ok(!error.message.includes('tok-secret-value'));
      return true;
    });
  }
  const { fetch } = fakeFetch({ '/api/v3/authentication/access_tokens': () => json({ errors: [] }, 401) });
  const client = createHospedinClient({ clientId: 'id', clientSecret: 'secret-value', fetch });
  await assert.rejects(client.occupiedPeriods(7, '2026-12-20', '2026-12-21'), { code: 'unauthorized' });
});

test('refuses to run without credentials and never calls the network', async () => {
  let called = false;
  const client = createHospedinClient({ clientId: '', clientSecret: '', fetch: async () => { called = true; } });
  await assert.rejects(client.occupiedPeriods(7, '2026-12-20', '2026-12-21'), { code: 'not_configured' });
  assert.equal(called, false);
});

test('rejects non-JSON and oversized answers', async () => {
  const { fetch } = fakeFetch({
    '/api/v3/authentication/access_tokens': () => json(tokenBody(), 201),
    '/api/v3/availabilities': () => new Response('<html>', { status: 200, headers: { 'content-type': 'text/html' } })
  });
  await assert.rejects(createHospedinClient({ clientId: 'id', clientSecret: 'secret', fetch }).occupiedPeriods(7, '2026-12-20', '2026-12-21'), { code: 'invalid_response' });
  const big = fakeFetch({
    '/api/v3/authentication/access_tokens': () => json(tokenBody(), 201),
    '/api/v3/availabilities': () => new Response('x'.repeat(2 * 1024 * 1024), { status: 200, headers: { 'content-type': 'application/json' } })
  });
  await assert.rejects(createHospedinClient({ clientId: 'id', clientSecret: 'secret', fetch: big.fetch }).occupiedPeriods(7, '2026-12-20', '2026-12-21'), { code: 'invalid_response' });
});

test('lists units across pages and never follows a link to another host', async () => {
  const page = (id, next) => json({ links: { first: 'x', ...(next ? { next } : {}) }, data: [{ type: 'places', id: String(id), attributes: { title: `UH ${id}`, place_type_id: 3, status: true } }] });
  const { fetch, calls } = fakeFetch({
    '/api/v3/authentication/access_tokens': () => json(tokenBody(), 201),
    '/api/v3/rooms': url => url.searchParams.get('page[after]') ? page(2) : page(1, `${baseUrl}/api/v3/rooms?page%5Bafter%5D=abc&page%5Bsize%5D=100`)
  });
  const client = createHospedinClient({ clientId: 'id', clientSecret: 'secret', fetch });
  assert.deepEqual(await client.listPlaces(), [
    { id: 1, title: 'UH 1', placeTypeId: 3, active: true },
    { id: 2, title: 'UH 2', placeTypeId: 3, active: true }
  ]);
  assert.equal(new URL(calls[1].url).searchParams.get('page[size]'), '100');
  const evil = fakeFetch({
    '/api/v3/authentication/access_tokens': () => json(tokenBody(), 201),
    '/api/v3/rooms': () => page(1, 'https://evil.example/api/v3/rooms?page%5Bafter%5D=abc')
  });
  await assert.rejects(createHospedinClient({ clientId: 'id', clientSecret: 'secret', fetch: evil.fetch }).listPlaces(), { code: 'invalid_response' });
  assert.ok(!evil.calls.some(call => call.url.includes('evil.example')));
});

test('mergeNights builds checkout-exclusive periods', () => {
  assert.deepEqual(mergeNights(['2026-12-31', '2027-01-01', '2027-01-03']), [
    { start: '2026-12-31', end: '2027-01-02' },
    { start: '2027-01-03', end: '2027-01-04' }
  ]);
  assert.deepEqual(mergeNights([]), []);
});
