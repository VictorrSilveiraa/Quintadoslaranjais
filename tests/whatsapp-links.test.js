const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const PAGES = ['index.html', 'busca.html', 'experiencias.html', 'gastronomia.html', 'contato.html', '404.html'];
const SCRIPTS = ['js/busca.js', 'js/reservation-choice-model.js', 'js/reservation-choice.js', 'js/booking-shell.js'];

function whatsappMessages(html) {
  return [...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map(([, href]) => {
    const url = new URL(href.replace(/&amp;/g, '&'));
    return { number: url.pathname.slice(1), text: url.searchParams.get('text') || '' };
  });
}

test('nenhum botão de WhatsApp cita nome de pessoa da equipe', () => {
  for (const file of [...PAGES, ...SCRIPTS]) {
    if (!fs.existsSync(file)) continue;
    const source = fs.readFileSync(file, 'utf8');
    for (const { text } of whatsappMessages(source)) assert.doesNotMatch(text, /Kaique|Diogo/, file);
    assert.doesNotMatch(source, /Kaique/, file);
  }
});

// Único outro número permitido: o da Køben, no crédito do rodapé (pedido de orçamento de site).
const KOBEN_WHATSAPP = '5588996093878';

test('o crédito da Køben no rodapé leva ao WhatsApp dela com o pedido de orçamento', () => {
  for (const file of PAGES) {
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8');
    if (!html.includes('site-footer-credit')) continue;
    const credit = html.match(/<a class="site-footer-credit" href="https:\/\/wa\.me\/(\d+)\?text=([^"]+)"/);
    assert.ok(credit, file);
    assert.equal(credit[1], KOBEN_WHATSAPP, file);
    assert.match(decodeURIComponent(credit[2]), /^Olá! Vim pelo site da Quinta dos Laranjais/, file);
    const others = whatsappMessages(html).filter(({ number }) => number === KOBEN_WHATSAPP);
    assert.equal(others.length, 1, `${file}: o número da Køben só aparece no crédito`);
  }
});

test('todos os links de WhatsApp vão para o número da Quinta e levam mensagem', () => {
  for (const file of PAGES) {
    if (!fs.existsSync(file)) continue;
    for (const { number, text } of whatsappMessages(fs.readFileSync(file, 'utf8'))) {
      if (number === KOBEN_WHATSAPP) continue; // crédito "Desenvolvido por" no rodapé
      assert.equal(number, '5588999279960', file);
      assert.match(text, /^Olá!/, file);
    }
  }
});

test('a mensagem muda conforme o lugar do botão', () => {
  const messages = (file) => whatsappMessages(fs.readFileSync(file, 'utf8')).map(({ text }) => text);
  assert.ok(messages('gastronomia.html').some((text) => /reservar uma mesa no restaurante Flor de Laranjeira\.\nData: \nHorário: \nQuantidade de pessoas: $/.test(text)));
  assert.ok(messages('gastronomia.html').some((text) => /Vi o restaurante Flor de Laranjeira no site/.test(text)), 'rodapé da gastronomia');
  assert.ok(messages('contato.html').some((text) => /Minha dúvida é sobre: $/.test(text)), 'botão principal do contato');
  assert.ok(messages('index.html').some((text) => /dúvida antes de reservar: $/.test(text)), 'pergunta frequente');
  assert.ok(messages('experiencias.html').some((text) => /montar um roteiro/.test(text)), 'ajuda com roteiro');
  assert.ok(messages('experiencias.html').some((text) => /Vi as experiências no site/.test(text)), 'rodapé de experiências');
});
