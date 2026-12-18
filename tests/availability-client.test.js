const test = require('node:test');
const assert = require('node:assert/strict');
const client = require('../js/availability-client.js');
test('calendar range may end on the next blocked night but never cross it', () => {
  const blocked = new Set(['2026-11-14', '2026-11-15']);
  assert.equal(client.rangeIsClear('2026-11-12', '2026-11-14', blocked), true);
  assert.equal(client.rangeIsClear('2026-11-12', '2026-11-15', blocked), false);
  assert.equal(client.rangeIsClear('2026-11-16', '2026-11-17', blocked), true);
});

test('an occupied night right after a free one is offered as check-out only', () => {
  const blocked = new Set(['2027-01-24', '2027-01-25', '2027-01-31']);
  const today = '2026-12-18';
  assert.equal(client.dayStatus('2026-12-17', blocked, today), 'past');
  assert.equal(client.dayStatus('2027-01-23', blocked, today), 'free');
  assert.equal(client.dayStatus('2027-01-24', blocked, today), 'checkout-only');
  assert.equal(client.dayStatus('2027-01-25', blocked, today), 'blocked');
  assert.equal(client.dayStatus('2027-01-31', blocked, today), 'checkout-only');
  // Hoje ocupado: a noite anterior já passou, então não há como sair nesse dia.
  assert.equal(client.dayStatus('2026-12-18', new Set(['2026-12-18']), today), 'blocked');
});

test('day buttons carry their status for styling and screen readers', () => {
  const classes = new Set();
  const button = { dataset: { label: '24 de janeiro' }, classList: { toggle: (name, on) => on ? classes.add(name) : classes.delete(name) } };
  client.markDay(button, 'checkout-only');
  assert.ok(classes.has('is-checkout-only'));
  assert.equal(button.dataset.label, '24 de janeiro, disponível somente para check-out');
  client.markDay(button, 'free');
  assert.equal(classes.size, 0);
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
