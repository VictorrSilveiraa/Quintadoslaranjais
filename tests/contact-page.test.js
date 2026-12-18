const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.existsSync(path.join(root, file))
  ? fs.readFileSync(path.join(root, file), 'utf8')
  : '';
const home = read('index.html');
const contact = read('contato.html');
const contactCss = read('css/contato.css');
const contactMain = contact.match(/<main[^>]*>[\s\S]*?<\/main>/)?.[0] || '';

test('Contato abre uma página própria e sai da home', () => {
  assert.ok(contact, 'contato.html deve existir');
  assert.match(home, /<a class="nav-link" href="contato\.html">Contato<\/a>/);
  assert.doesNotMatch(home, /<section class="host-contact"/);
  for (const page of ['experiencias.html', 'busca.html']) {
    assert.match(read(page), /<a class="nav-link" href="contato\.html">Contato<\/a>/);
  }
});

test('a página usa foto otimizada, cabeçalho transparente e painel de contato', () => {
  assert.match(contact, /<body class="contact-page"[^>]*>/);
  assert.match(contact, /<header class="site-header">/);
  assert.match(contact, /<a class="nav-link is-active" href="#conteudo" aria-current="page">Contato<\/a>/);
  assert.match(contact, /src="assets\/contato\/refugio-tropical\.webp"/);
  assert.match(contact, /srcset="assets\/contato\/refugio-tropical-mobile\.webp 960w, assets\/contato\/refugio-tropical\.webp 1672w"/);
  assert.match(contact, /fetchpriority="high"/);
  assert.match(contact, /<h1[^>]*>Entre em contato<\/h1>/);
  assert.match(contactCss, /\.contact-page \.site-header\s*\{[^}]*background:\s*transparent/s);
  assert.match(contactCss, /\.contact-panel\s*\{[^}]*border-radius:\s*0/s);
});

test('mostra contatos confirmados e uma única ação principal', () => {
  assert.match(contactMain, /\+55 \(88\) 99927-9960/);
  assert.match(contactMain, /Sítio Tabatinga, Viçosa do Ceará — CE/);
  assert.match(contactMain, /8h às 22h/);
  assert.match(contactMain, /Falar no WhatsApp/);
  assert.match(contactMain, /href="https:\/\/wa\.me\/5588999279960\?text=/);
  assert.match(contactMain, /target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(contactMain, /mailto:|E-mail/i);
  assert.equal((contact.match(/class="contact-action"/g) || []).length, 1);
});

test('a fotografia existe nas duas larguras e o painel adapta-se ao celular', () => {
  for (const image of ['refugio-tropical.webp', 'refugio-tropical-mobile.webp']) {
    const file = path.join(root, 'assets', 'contato', image);
    assert.ok(fs.existsSync(file), `${image} deve existir`);
    const bytes = fs.readFileSync(file);
    assert.equal(bytes.subarray(0, 4).toString('ascii'), 'RIFF');
    assert.equal(bytes.subarray(8, 12).toString('ascii'), 'WEBP');
  }
  assert.match(contactCss, /@media\s*\(max-width:\s*700px\)/);
  assert.match(contactCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});
