#!/usr/bin/env node
// Confere a integração com o Hospedin sem expor credenciais.
// Uso: node scripts/hospedin-check.cjs [dias]   (padrão: 60 dias a partir de hoje)
// Lê HOSPEDIN_CLIENT_ID e HOSPEDIN_CLIENT_SECRET do .env.local ou do ambiente.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const envFile = path.join(root, '.env.local');
if (fs.existsSync(envFile) && typeof process.loadEnvFile === 'function') process.loadEnvFile(envFile);

const { createHospedinClient } = require(path.join(root, 'server', 'hospedin-client.js'));
const { placeIds } = require(path.join(root, 'server', 'hospedin-places.js'));

const days = Math.min(Math.max(Number(process.argv[2]) || 60, 1), 365);
const explain = {
  not_configured: 'Faltam HOSPEDIN_CLIENT_ID e/ou HOSPEDIN_CLIENT_SECRET no arquivo .env.local.',
  unauthorized: 'Credenciais recusadas (401). Confira se copiou o client_id e o client_secret completos, sem espaços, e se a integração não foi revogada ou regenerada.',
  forbidden: 'Acesso negado (403). Confira no Hospedin se a integração está ativa e se o plano inclui o recurso.',
  rate_limited: 'Limite de consultas por minuto atingido (429). Espere um minuto e rode de novo.',
  timeout: 'O Hospedin demorou para responder. Tente de novo.',
  network: 'Não foi possível conectar ao Hospedin. Confira a internet.',
  invalid_response: 'O Hospedin respondeu em um formato inesperado.'
};

function today() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Fortaleza', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
function addDays(value, count) {
  const date = new Date(`${value}T00:00:00Z`); date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
const br = value => value.split('-').reverse().join('/');

async function main() {
  const client = createHospedinClient();
  const chaletByPlace = new Map(Object.entries(placeIds).filter(([, id]) => id).map(([key, id]) => [id, key]));

  const [types, places] = [await client.listPlaceTypes(), await client.listPlaces()];
  const typeTitle = new Map(types.map(type => [type.id, type.title]));
  console.log('\nConexão com o Hospedin: OK\n');
  console.log('UHs cadastradas:');
  console.table(places.map(place => ({
    place_id: place.id, título: place.title, categoria: typeTitle.get(place.placeTypeId) ?? place.placeTypeId,
    ativa: place.active ? 'sim' : 'não', 'chalé no site': chaletByPlace.get(place.id) ?? '—'
  })));

  const from = today(), to = addDays(from, days);
  console.log(`Noites ocupadas de ${br(from)} até ${br(addDays(to, -1))} (check-out não conta como noite):`);
  for (const place of places.filter(item => item.active)) {
    const periods = await client.occupiedPeriods(place.id, from, to);
    const label = `${place.title} (place_id ${place.id}${chaletByPlace.has(place.id) ? ` → ${chaletByPlace.get(place.id)}` : ''})`;
    console.log(`\n• ${label}`);
    if (!periods.length) console.log('  todas as noites livres');
    for (const period of periods) console.log(`  ocupado: entrada ${br(period.start)} → saída ${br(period.end)}`);
  }

  const missing = Object.entries(placeIds).filter(([, id]) => !id).map(([key]) => key);
  const unknownIds = Object.entries(placeIds).filter(([, id]) => id && !places.some(place => place.id === id)).map(([key]) => key);
  if (missing.length) console.log(`\nChalés ainda sem UH em hospedin-places.js: ${missing.join(', ')}`);
  if (unknownIds.length) console.log(`\nATENÇÃO: UH configurada não existe no Hospedin para: ${unknownIds.join(', ')}`);
  console.log('');
}

main().catch(error => {
  console.error(`\nFalha: ${explain[error?.code] || 'erro inesperado.'}${error?.status ? ` (HTTP ${error.status})` : ''}\n`);
  process.exitCode = 1;
});
