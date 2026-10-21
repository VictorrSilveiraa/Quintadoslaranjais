const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { parseCalendar } = require('./ical-parser.js');

const wrap = lines => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Quinta Test//EN', ...lines, 'END:VCALENDAR'].join('\r\n');
test('parses all-day and timed blocks with exclusive endings', () => {
  const input = wrap([
    'BEGIN:VEVENT', 'UID:one@example.com', 'DTSTART;VALUE=DATE:20261114', 'DTEND;VALUE=DATE:20261117', 'SUMMARY:Reserved', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:two@example.com', 'DTSTART:20261201T140000Z', 'DTEND:20261202T110000Z', 'SUMMARY:Not available', 'END:VEVENT'
  ]);
  assert.deepEqual(parseCalendar(input), [
    { start: '2026-11-14', end: '2026-11-17' },
    { start: '2026-12-01', end: '2026-12-02' }
  ]);
});
test('rejects invalid and empty calendars, merges overlaps', () => {
  assert.throws(() => parseCalendar('bad'));
  assert.deepEqual(parseCalendar(wrap([])), []);
  const input = wrap(['BEGIN:VEVENT', 'UID:a@example.com', 'DTSTART;VALUE=DATE:20261114', 'DTEND;VALUE=DATE:20261117', 'END:VEVENT', 'BEGIN:VEVENT', 'UID:b@example.com', 'DTSTART;VALUE=DATE:20261116', 'DTEND;VALUE=DATE:20261118', 'END:VEVENT']);
  assert.deepEqual(parseCalendar(input), [{ start: '2026-11-14', end: '2026-11-18' }]);
});

test('preserves all-day Airbnb dates regardless of the server timezone', () => {
  const input = wrap([
    'BEGIN:VEVENT', 'UID:timezone@example.com',
    'DTSTART;VALUE=DATE:20261024', 'DTEND;VALUE=DATE:20261027',
    'SUMMARY:Reserved', 'END:VEVENT'
  ]);
  const script = `const { parseCalendar } = require('./ical-parser.js'); console.log(JSON.stringify(parseCalendar(${JSON.stringify(input)})))`;
  for (const timezone of ['UTC', 'America/Fortaleza', 'Asia/Tokyo']) {
    const output = execFileSync(process.execPath, ['-e', script], {
      cwd: __dirname, env: { ...process.env, TZ: timezone }, encoding: 'utf8'
    });
    assert.deepEqual(JSON.parse(output), [{ start: '2026-10-24', end: '2026-10-27' }], timezone);
  }
});
