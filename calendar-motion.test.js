const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const motion = require('./calendar-motion.js');

test('month direction follows calendar order across years', () => {
  assert.equal(motion.monthDirection(new Date(2026, 11, 1), new Date(2027, 0, 1)), 1);
  assert.equal(motion.monthDirection(new Date(2027, 0, 1), new Date(2026, 11, 1)), -1);
  assert.equal(motion.monthDirection(new Date(2027, 0, 1), new Date(2027, 0, 1)), 0);
});

test('calendar motion only animates transform and opacity and respects reduced motion', () => {
  const source = fs.readFileSync(require.resolve('./calendar-motion.js'), 'utf8');
  assert.match(source, /prefers-reduced-motion: reduce/);
  const animated = [...source.matchAll(/\{ (\w+):/g)].map((match) => match[1]).filter((key) => !['duration', 'exit', 'opacity', 'transform'].includes(key));
  assert.deepEqual(animated, []);
});

test('both calendars and both pages use the shared motion module', () => {
  for (const file of ['booking-controller.js', 'chalet-details.js']) {
    const source = fs.readFileSync(require.resolve(`./${file}`), 'utf8');
    assert.match(source, /CalendarMotion\.slideMonths/);
    assert.match(source, /CalendarMotion\.settleThenClose/);
  }
  for (const page of ['index.html', 'busca.html']) {
    const html = fs.readFileSync(require.resolve(`./${page}`), 'utf8');
    assert.ok(html.indexOf('calendar-motion.js') < html.indexOf('booking-controller.js'));
  }
  const css = fs.readFileSync(require.resolve('./chalet-details.css'), 'utf8');
  assert.match(css, /\.chalet-modal-calendar-selections\[data-active="checkout"\]::after \{[^}]*translateX/);
});

test('the active-field frame includes its border in the box so it lines up with the field', () => {
  const css = fs.readFileSync(require.resolve('./chalet-details.css'), 'utf8');
  assert.match(css, /\.chalet-modal-calendar-selections::after \{[^}]*box-sizing: border-box/);
});

test('choosing the check-out hands over to the guest picker in both calendars', () => {
  const bar = fs.readFileSync(require.resolve('./booking-controller.js'), 'utf8');
  const modal = fs.readFileSync(require.resolve('./chalet-details.js'), 'utf8');
  assert.match(bar, /settleThenClose\(calendar, \(\) => \{ if \(guestMenu\.hidden\) openGuestMenu\(\)/);
  assert.match(modal, /settleThenClose\(calendar, \(\) => toggleGuestMenu\(true\)\)/);
});
