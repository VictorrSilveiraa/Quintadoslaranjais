const test = require('node:test');
const assert = require('node:assert/strict');
const { createAvailabilityService } = require('./availability-service.js');
const calendar = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Test//EN\r\nBEGIN:VEVENT\r\nUID:one@example.com\r\nDTSTART;VALUE=DATE:20261114\r\nDTEND;VALUE=DATE:20261117\r\nEND:VEVENT\r\nEND:VCALENDAR';

test('fetches once, reuses snapshot, preserves it on failed refresh', async () => {
  let time = Date.UTC(2026, 9, 20), calls = 0, saved;
  const service = createAvailabilityService({
    now: () => time, urlFor: () => 'https://www.airbnb.com/calendar/ical/1.ics?t=secret',
    store: { read: async () => saved, write: async (_key, value) => { saved = value; } },
    fetcher: async () => { calls++; if (calls > 1) throw new Error('offline'); return { ok: true, headers: { get: () => 'text/calendar' }, text: async () => calendar }; },
    retries: 0
  });
  const first = await service.get('lima');
  assert.equal(first.status, 'fresh');
  assert.equal((await service.get('lima')).status, 'fresh');
  assert.equal(calls, 1);
  time += 7 * 3600000;
  const stale = await service.get('lima');
  assert.equal(stale.status, 'stale');
  assert.deepEqual(stale.periods, first.periods);
});

test('missing snapshot and failing feed remain unknown', async () => {
  const service = createAvailabilityService({ urlFor: () => '', store: { read: async () => null, write: async () => {} }, retries: 0 });
  assert.deepEqual(await service.get('lima'), { status: 'unknown', periods: [] });
});

test('rejects untrusted feed hosts', async () => {
  const service = createAvailabilityService({ urlFor: () => 'https://example.com/calendar.ics', store: { read: async () => null, write: async () => {} }, retries: 0 });
  assert.equal((await service.get('lima')).status, 'unknown');
});

test('refreshes a legacy snapshot immediately after a calendar parser correction', async () => {
  const now = Date.UTC(2026, 9, 21);
  let saved = { syncedAt: now, periods: [{ start: '2026-10-23', end: '2026-10-26' }] };
  const service = createAvailabilityService({
    now: () => now, urlFor: () => 'https://www.airbnb.com/calendar/ical/1.ics?t=secret',
    store: { read: async () => saved, write: async (_key, value) => { saved = value; } },
    fetcher: async () => calendar.replaceAll('20261114', '20261024').replaceAll('20261117', '20261027'),
    retries: 0
  });
  const result = await service.get('lima');
  assert.deepEqual(result.periods, [{ start: '2026-10-24', end: '2026-10-27' }]);
  assert.equal(saved.periods[0].start, '2026-10-24');
});
