const test = require('node:test');
const assert = require('node:assert/strict');
const client = require('./availability-client.js');
test('calendar range may end on the next blocked night but never cross it', () => {
  const blocked = new Set(['2026-11-14', '2026-11-15']);
  assert.equal(client.rangeIsClear('2026-11-12', '2026-11-14', blocked), true);
  assert.equal(client.rangeIsClear('2026-11-12', '2026-11-15', blocked), false);
  assert.equal(client.rangeIsClear('2026-11-16', '2026-11-17', blocked), true);
});

test('a stale chalet calendar requires confirmation instead of direct booking', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => ({
    ok: true,
    json: async () => ({ blockedNights: ['2026-11-14'], allBlockedNights: [], chaletFreshness: 'stale', dataFreshness: 'stale' })
  });
  try {
    const result = await client.getBlocked('terra', { force: true });
    assert.equal(result.status, 'unknown');
    assert.equal(result.blocked.has('2026-11-14'), true);
  } finally { global.fetch = originalFetch; }
});
