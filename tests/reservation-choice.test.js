const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = (file) => fs.readFileSync(file, 'utf8');

test('o shell compartilha um único diálogo acessível de escolha da reserva', () => {
  const shell = read('js/booking-shell.js');
  assert.equal((shell.match(/id="reservation-choice-modal"/g) || []).length, 1);
  assert.match(shell, /class="reservation-choice-backdrop"[^>]*hidden/);
  assert.match(shell, /role="dialog"[^>]*aria-modal="true"[^>]*aria-labelledby="reservation-choice-title"[^>]*aria-describedby="reservation-choice-summary"/);
  assert.match(shell, /aria-label="Fechar opções de reserva"/);
  assert.match(shell, /class="reservation-choice-handle"[^>]*aria-hidden="true"/);
  assert.equal((shell.match(/class="reservation-choice-summary-item[ "]/g) || []).length, 3);
  assert.match(shell, /class="reservation-choice-eyebrow">Sua reserva</);
  assert.match(shell, /data-reservation-choice-thumbs aria-hidden="true" hidden/);
  assert.match(shell, /<small class="sr-only">Datas: <\/small>/);
  assert.match(shell, /<small class="sr-only">Hóspedes: <\/small>/);
  assert.match(shell, /data-reservation-choice-chalet/);
  assert.match(shell, /data-reservation-choice-dates/);
  assert.match(shell, /data-reservation-choice-guests/);
  assert.match(shell, /class="reservation-choice-option reservation-choice-whatsapp"[^>]*target="_blank"[^>]*rel="noopener noreferrer"[^>]*aria-describedby="reservation-choice-whatsapp-hint"/);
  assert.match(shell, /class="reservation-choice-option reservation-choice-online"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/);
  assert.match(shell, /<small id="reservation-choice-whatsapp-hint">/);
  assert.match(shell, /class="reservation-choice-tag">Desconto</);
  assert.match(shell, /class="reservation-choice-note">Valores e disponibilidade são confirmados na próxima etapa\.</);
  const choiceMarkup = shell.slice(shell.indexOf('reservationChoiceMarkup'));
  assert.doesNotMatch(choiceMarkup.slice(0, choiceMarkup.indexOf('</section>')), /M5 15 15 5M7 5h8v8/, 'opções não usam seta decorativa');
  assert.match(shell, /Reservar pelo WhatsApp/);
  assert.match(shell, /desconto especial na reserva/);
  assert.match(shell, /<strong>Reservar online<\/strong>/);
  assert.match(shell, /class="reservation-choice-option reservation-choice-online"[^>]*aria-describedby="reservation-choice-online-hint"/);
  assert.match(shell, /<small id="reservation-choice-online-hint" data-reservation-choice-online-hint>/);
  assert.doesNotMatch(shell, /Airbnb/);
  assert.match(shell, /você poderá reservar online ou direto pelo WhatsApp/);
});

test('o controlador preserva e restaura estados inert anteriores', () => {
  const { captureInertState, isolateElements, restoreInertState } = require('../js/reservation-choice.js');
  const makeElement = (inert) => ({
    inert,
    hasAttribute(name) { return name === 'inert' ? this.inert : false; },
    setAttribute(name) { if (name === 'inert') this.inert = true; },
    removeAttribute(name) { if (name === 'inert') this.inert = false; }
  });
  const alreadyInert = makeElement(true);
  const active = makeElement(false);
  const snapshot = captureInertState([alreadyInert, active]);
  isolateElements(snapshot);
  assert.equal(alreadyInert.inert, true);
  assert.equal(active.inert, true);
  restoreInertState(snapshot);
  assert.equal(alreadyInert.inert, true);
  assert.equal(active.inert, false);
});

test('home e busca carregam estilo, modelo e controlador na ordem correta', () => {
  for (const file of ['index.html', 'busca.html']) {
    const html = read(file);
    assert.match(html, /css\/reservation-choice\.css\?v=20261218-escolha/);
    const model = html.indexOf('js/reservation-choice-model.js');
    const controller = html.indexOf('js/reservation-choice.js');
    const details = html.indexOf('js/chalet-details.js');
    assert.ok(model > -1, `${file} carrega o modelo`);
    assert.ok(controller > model, `${file} carrega o controlador após o modelo`);
    assert.ok(details > controller, `${file} carrega detalhes depois do controlador`);
  }
});

test('o visual segue o diálogo compacto no desktop e a gaveta inferior no mobile', () => {
  const css = read('css/reservation-choice.css');
  assert.match(css, /\.reservation-choice-modal\s*\{[^}]*width:\s*min\(480px,\s*100%\)/);
  assert.match(css, /\.reservation-choice-modal\s*\{[^}]*background:\s*var\(--color-modal-surface/);
  assert.match(css, /\.reservation-choice-header h2\s*\{[^}]*font:\s*200 /);
  assert.match(css, /\.reservation-choice-summary\s*\{[^}]*display:\s*flex[^}]*background:\s*var\(--color-surface\)/);
  assert.match(css, /\.reservation-choice-options\s*\{[^}]*display:\s*flex[^}]*flex-direction:\s*column[^}]*border:\s*1px solid var\(--color-line\)/);
  assert.doesNotMatch(css, /\.reservation-choice-whatsapp\s*\{[^}]*background:\s*var\(--color-primary\)/, 'WhatsApp não é mais um bloco marrom');
  assert.match(css, /background:\s*var\(--color-modal-backdrop\)/);
  assert.match(css, /backdrop-filter:\s*blur\(var\(--modal-backdrop-blur\)\)/);
  assert.match(css, /@media \(max-width: 700px\)[\s\S]*?border-radius:\s*16px 16px 0 0/);
  assert.match(css, /@media \(max-width: 700px\)[\s\S]*?\.reservation-choice-handle\s*\{[^}]*display:\s*block/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});


