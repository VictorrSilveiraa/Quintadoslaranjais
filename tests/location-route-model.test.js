const { test } = require('node:test');
const assert = require('node:assert/strict');

const RouteModel = require('../js/location-route-model.js');

const destination = { lat: -3.6013724855798226, lng: -41.07232604232787 };

test('monta autocomplete em português, limitado ao Brasil e próximo da Quinta', () => {
  const url = new URL(RouteModel.buildAutocompleteUrl({
    query: 'Fortaleza',
    apiKey: 'teste',
    destination
  }));
  assert.equal(url.origin + url.pathname, 'https://api.geoapify.com/v1/geocode/autocomplete');
  assert.equal(url.searchParams.get('text'), 'Fortaleza');
  assert.equal(url.searchParams.get('lang'), 'pt');
  assert.equal(url.searchParams.get('limit'), '5');
  assert.equal(url.searchParams.get('filter'), 'countrycode:br');
  assert.equal(url.searchParams.get('bias'), `proximity:${destination.lng},${destination.lat}`);
  assert.equal(url.searchParams.get('apiKey'), 'teste');
});

test('normaliza sugestões válidas e ignora resultados sem coordenadas', () => {
  const suggestions = RouteModel.parseSuggestions({ results: [
    { place_id: 'a', formatted: 'Fortaleza, Ceará, Brasil', lon: -38.5, lat: -3.7 },
    { place_id: 'b', formatted: 'Inválido', lon: null, lat: null },
    { place_id: 'c', address_line1: 'Sobral', address_line2: 'Ceará, Brasil', lon: -40.35, lat: -3.68 }
  ] });
  assert.deepEqual(suggestions, [
    { id: 'a', label: 'Fortaleza, Ceará, Brasil', lng: -38.5, lat: -3.7 },
    { id: 'c', label: 'Sobral, Ceará, Brasil', lng: -40.35, lat: -3.68 }
  ]);
});

test('monta rota de carro na ordem latitude,longitude exigida pela Geoapify', () => {
  const origin = { lat: -3.73, lng: -38.52 };
  const url = new URL(RouteModel.buildRoutingUrl({ origin, destination, apiKey: 'teste' }));
  assert.equal(url.origin + url.pathname, 'https://api.geoapify.com/v1/routing');
  assert.equal(url.searchParams.get('waypoints'), `${origin.lat},${origin.lng}|${destination.lat},${destination.lng}`);
  assert.equal(url.searchParams.get('mode'), 'drive');
  assert.equal(url.searchParams.get('format'), 'geojson');
});

test('interpreta a rota e formata distância e duração em português', () => {
  const payload = { features: [{
    type: 'Feature',
    properties: { distance: 12540, time: 5020 },
    geometry: { type: 'LineString', coordinates: [[-38.52, -3.73], [-41.07, -3.6]] }
  }] };
  const route = RouteModel.parseRoute(payload);
  assert.equal(route.distanceMeters, 12540);
  assert.equal(route.durationSeconds, 5020);
  assert.deepEqual(route.coordinates, payload.features[0].geometry.coordinates);
  assert.equal(RouteModel.formatDistance(route.distanceMeters), '12,5 km');
  assert.equal(RouteModel.formatDuration(route.durationSeconds), '1 h 24 min');
});

test('aceita MultiLineString e cria URL do Google Maps com origem e destino', () => {
  const route = RouteModel.parseRoute({ features: [{
    properties: { distance: 850, time: 540 },
    geometry: { type: 'MultiLineString', coordinates: [[[-40, -3.5], [-40.5, -3.55]], [[-40.5, -3.55], [-41.07, -3.6]]] }
  }] });
  assert.equal(route.coordinates.length, 4);
  assert.equal(RouteModel.formatDistance(route.distanceMeters), '850 m');
  assert.equal(RouteModel.formatDuration(route.durationSeconds), '9 min');
  const url = new URL(RouteModel.buildGoogleRouteUrl({ lat: -3.73, lng: -38.52 }, destination));
  assert.equal(url.searchParams.get('origin'), '-3.73,-38.52');
  assert.equal(url.searchParams.get('destination'), `${destination.lat},${destination.lng}`);
  assert.equal(url.searchParams.get('travelmode'), 'driving');
});

test('considera a chave configurada somente quando ela é utilizável', () => {
  assert.equal(RouteModel.hasApiKey(' chave-real '), true);
  assert.equal(RouteModel.hasApiKey(''), false);
  assert.equal(RouteModel.hasApiKey('YOUR_GEOAPIFY_API_KEY'), false);
  assert.equal(RouteModel.hasApiKey('[PREENCHER]'), false);
});

test('detecta quando um trecho da rota cruza a área ocupada pelo resumo', () => {
  const card = { left: 20, top: 250, right: 290, bottom: 390 };
  assert.equal(RouteModel.polylineIntersectsRect([
    { x: 10, y: 220 },
    { x: 310, y: 360 }
  ], card, 12), true);
  assert.equal(RouteModel.polylineIntersectsRect([
    { x: 20, y: 80 },
    { x: 300, y: 160 }
  ], card, 12), false);
});

test('considera segmentos que atravessam o card mesmo com as pontas fora dele', () => {
  const card = { left: 80, top: 80, right: 180, bottom: 180 };
  assert.equal(RouteModel.polylineIntersectsRect([
    { x: 20, y: 130 },
    { x: 240, y: 130 }
  ], card), true);
});
