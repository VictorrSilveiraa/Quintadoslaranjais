const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = (file) => fs.readFileSync(file, 'utf8');

test('o shell compartilha um único diálogo acessível de escolha da reserva', () => {
  const shell = read('booking-shell.js');
  assert.equal((shell.match(/id="reservation-choice-modal"/g) || []).length, 1);
  assert.match(shell, /class="reservation-choice-backdrop"[^>]*hidden/);
  assert.match(shell, /role="dialog"[^>]*aria-modal="true"[^>]*aria-labelledby="reservation-choice-title"[^>]*aria-describedby="reservation-choice-summary"/);
  assert.match(shell, /aria-label="Fechar opções de reserva"/);
  assert.match(shell, /class="reservation-choice-handle"[^>]*aria-hidden="true"/);
  assert.equal((shell.match(/class="reservation-choice-summary-item"/g) || []).length, 3);
  assert.match(shell, /data-reservation-choice-chalet/);
  assert.match(shell, /data-reservation-choice-dates/);
  assert.match(shell, /data-reservation-choice-guests/);
  assert.match(shell, /class="reservation-choice-whatsapp"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/);
  assert.match(shell, /class="reservation-choice-online"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/);
  assert.match(shell, /Reservar pelo WhatsApp/);
  assert.match(shell, /desconto especial na reserva/);
  assert.match(shell, /<strong>Reservar online<\/strong>/);
  assert.match(shell, /class="reservation-choice-online"[^>]*aria-describedby="reservation-choice-online-hint"/);
  assert.match(shell, /<small id="reservation-choice-online-hint" data-reservation-choice-online-hint>/);
  assert.doesNotMatch(shell, /Airbnb/);
  assert.match(shell, /você poderá reservar online ou direto pelo WhatsApp/);
});

test('o controlador preserva e restaura estados inert anteriores', () => {
  const { captureInertState, isolateElements, restoreInertState } = require('./reservation-choice.js');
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
    assert.match(html, /reservation-choice\.css\?v=20261218-motor/);
    const model = html.indexOf('reservation-choice-model.js');
    const controller = html.indexOf('reservation-choice.js');
    const details = html.indexOf('chalet-details.js');
    assert.ok(model > -1, `${file} carrega o modelo`);
    assert.ok(controller > model, `${file} carrega o controlador após o modelo`);
    assert.ok(details > controller, `${file} carrega detalhes depois do controlador`);
  }
});

test('o visual segue o diálogo compacto no desktop e a gaveta inferior no mobile', () => {
  const css = read('reservation-choice.css');
  assert.match(css, /\.reservation-choice-modal\s*\{[^}]*width:\s*min\(520px,\s*100%\)/);
  assert.match(css, /\.reservation-choice-summary\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.reservation-choice-options\s*\{[^}]*display:\s*flex[^}]*flex-direction:\s*column[^}]*gap:\s*12px/);
  assert.match(css, /background:\s*var\(--color-modal-backdrop\)/);
  assert.match(css, /backdrop-filter:\s*blur\(var\(--modal-backdrop-blur\)\)/);
  assert.match(css, /@media \(max-width: 700px\)[\s\S]*?border-radius:\s*16px 16px 0 0/);
  assert.match(css, /@media \(max-width: 700px\)[\s\S]*?\.reservation-choice-handle\s*\{[^}]*display:\s*block/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});


