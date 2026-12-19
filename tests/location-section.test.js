const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.existsSync(path.join(root, file))
  ? fs.readFileSync(path.join(root, file), 'utf8')
  : '';

const html = read('index.html');
const css = read('css/location.css');
const controller = read('js/location.js');
const config = read('js/location-config.js');
const routeModel = read('js/location-route-model.js');

test('insere a localização logo após as avaliações e antes do fim do conteúdo', () => {
  const reviews = html.indexOf('<section class="rv-reviews"');
  const location = html.indexOf('<section class="loc-section"');
  assert.ok(reviews >= 0 && location > reviews);
  assert.ok(location < html.indexOf('</main>'));
  assert.match(html, /id="localizacao"[^>]*aria-labelledby="loc-title"/);
  assert.match(html, /<link rel="preload" as="style" href="css\/location\.css\?[^"']+"/);
  assert.match(html, /<script src="js\/location\.js\?[^"']+"><\/script>/);
  assert.doesNotMatch(html, /<link[^>]+assets\/vendor\/quinta-map-5\.24\.0\.css/);
  assert.doesNotMatch(html, /<script[^>]+assets\/vendor\/quinta-map-5\.24\.0\.js/);
  assert.match(controller, /MAPLIBRE_LOCAL_CSS\s*=\s*['"]assets\/vendor\/quinta-map-5\.24\.0\.css/);
  assert.match(controller, /MAPLIBRE_LOCAL_JS\s*=\s*['"]assets\/vendor\/quinta-map-5\.24\.0\.js/);
  assert.match(controller, /IntersectionObserver[\s\S]*?rootMargin:\s*['"]200px/);
});

test('mantém a aquarela inteira como transição independente entre avaliações e localização', () => {
  const location = html.indexOf('<section class="loc-section"');
  const transition = html.indexOf('<div class="location-transition-art"', location);

  assert.ok(location >= 0 && transition > location);
  assert.match(html, /<section class="loc-section"[\s\S]*?class="location-transition-art"[^>]*aria-hidden="true"[\s\S]*?src="assets\/performance\/location-citrus-480\.webp"[^>]*srcset="[^"]*location-citrus-768\.webp/);
  assert.match(css, /\.location-transition-art\s*\{[\s\S]*?position:\s*absolute[\s\S]*?height:\s*0[\s\S]*?overflow:\s*visible/s);
  assert.match(css, /\.location-transition-art img\s*\{[\s\S]*?bottom:\s*clamp\(-215px,\s*-11vw,\s*-145px\)[\s\S]*?left:\s*0[\s\S]*?width:\s*clamp\(270px,\s*20vw,\s*340px\)[\s\S]*?object-fit:\s*contain/s);
  assert.doesNotMatch(css, /\.loc-section::before\s*\{/);
});

test('integra o planejador de rota com configuração carregada antes do controlador', () => {
  const configScript = html.indexOf('js/location-config.js');
  const modelScript = html.indexOf('js/location-route-model.js');
  const controllerScript = html.indexOf('js/location.js');
  assert.ok(configScript >= 0 && configScript < modelScript && modelScript < controllerScript);
  assert.match(config, /window\.QuintaLocationConfig/);
  assert.match(config, /geoapifyApiKey:\s*["']/);
  assert.match(routeModel, /api\.geoapify\.com\/v1\/geocode\/autocomplete/);
  assert.match(routeModel, /api\.geoapify\.com\/v1\/routing/);
});

test('oferece pesquisa acessível com seleção direta, resumo e limpeza da rota', () => {
  assert.match(html, /data-loc-route-planner[^>]*hidden/);
  assert.match(html, /De onde você vem\?/);
  assert.match(html, /role="combobox"/);
  assert.match(html, /role="listbox"/);
  assert.doesNotMatch(html, /data-loc-use-location/);
  assert.doesNotMatch(html, /data-loc-trace-route/);
  assert.match(html, /data-loc-route-summary[^>]*hidden/);
  assert.match(html, /data-loc-clear-route/);
  assert.match(html, /Powered by Geoapify/);
  assert.match(html, /data-loc-google-route/);
});

test('integra o planejador como controle flutuante dentro do mapa', () => {
  const contentStart = html.indexOf('<div class="loc-content"');
  const mapShellStart = html.indexOf('<div class="loc-map-shell"');
  const mapCanvasStart = html.indexOf('<div class="loc-map"', mapShellStart);
  const plannerStart = html.indexOf('<section class="loc-route-planner"', mapShellStart);
  const loadingStart = html.indexOf('<div class="loc-map-loading"', mapShellStart);

  assert.ok(contentStart >= 0 && mapShellStart > contentStart);
  assert.ok(mapCanvasStart > mapShellStart);
  assert.ok(plannerStart > mapCanvasStart && plannerStart < loadingStart);
  assert.equal(html.slice(contentStart, mapShellStart).includes('data-loc-route-planner'), false);
  assert.match(html, /data-loc-route-panel[^>]*hidden/);
  assert.match(html, /placeholder="De onde você vem\?"/);
  const summaryStart = html.indexOf('<article class="loc-route-summary"', plannerStart);
  const creditStart = html.indexOf('Powered by Geoapify', plannerStart);
  assert.ok(creditStart > plannerStart && creditStart < summaryStart);
  assert.ok(summaryStart > plannerStart && summaryStart < loadingStart);
});

test('mantém o planejador sobre o mapa no desktop, mobile e tela cheia', () => {
  assert.match(css, /\.loc-route-planner\s*\{[^}]*position:\s*absolute[^}]*top:\s*16px[^}]*left:\s*16px[^}]*z-index:\s*7[^}]*width:\s*min\(250px,\s*calc\(100% - 88px\)\)/s);
  assert.match(css, /\.loc-route-field\s*\{[^}]*height:\s*54px[^}]*border-radius:\s*0[^}]*background:\s*rgba\(255,\s*255,\s*255,\s*\.97\)[^}]*box-shadow:/s);
  assert.match(css, /\.loc-route-panel\s*\{[^}]*position:\s*absolute[^}]*top:\s*calc\(100% \+ 8px\)[^}]*width:\s*min\(320px,\s*calc\(100vw - 40px\)\)[^}]*border-radius:\s*0[^}]*background:\s*var\(--color-white\)[^}]*box-shadow:/s);
  assert.match(css, /\.loc-route-summary\s*\{[^}]*position:\s*absolute[^}]*bottom:\s*42px[^}]*left:\s*16px[^}]*z-index:\s*6[^}]*width:\s*min\(278px,\s*calc\(100% - 32px\)\)[^}]*border-radius:\s*0[^}]*backdrop-filter:\s*blur\(14px\)/s);
  assert.match(css, /\.loc-map-shell(?::fullscreen|:-webkit-full-screen|\.loc-map-is-overlay)[\s\S]*\.loc-route-planner/s);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*\.loc-route-planner[^}]*\{[^}]*top:\s*12px[^}]*right:\s*auto[^}]*left:\s*12px[^}]*width:\s*min\(250px,\s*calc\(100% - 80px\)\)/s);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*\.loc-map-controls\s*\{[^}]*top:\s*16px[^}]*right:\s*12px[^}]*flex-direction:\s*column/s);
});

test('controla autocomplete, chamadas concorrentes e falhas sem quebrar o mapa', () => {
  assert.match(controller, /ROUTE_SEARCH_DELAY\s*=\s*350/);
  assert.match(controller, /query\.length\s*<\s*3/);
  assert.match(controller, /AbortController/);
  assert.match(controller, /setTimeout\([^,]+,\s*8000\)/s);
  assert.doesNotMatch(controller, /navigator\.geolocation|getCurrentPosition|useCurrentLocation/);
  assert.match(controller, /geoapifyApiKey/);
  assert.match(controller, /planner\.hidden\s*=\s*true/);
  assert.match(controller, /aria-activedescendant/);
  assert.match(controller, /ArrowDown|ArrowUp/);
  assert.doesNotMatch(controller, /endereços encontrados|endereço encontrado/);
  assert.match(controller, /function selectOrigin\(origin\)[\s\S]*routeOriginState[\s\S]*closePlanner\(\)[\s\S]*traceRoute\(\)/);
});

test('desenha a rota em duas camadas, enquadra o trajeto e restaura a visão inicial', () => {
  assert.match(controller, /loc-route-casing/);
  assert.match(controller, /loc-route-line/);
  assert.match(controller, /addSource\(['"]loc-route/);
  assert.match(controller, /fitBounds/);
  assert.match(controller, /loc-origin-marker/);
  assert.match(controller, /buildGoogleRouteUrl/);
  assert.match(controller, /function clearRoute/);
  assert.match(controller, /jumpTo\(\{\s*center:\s*CENTER,\s*zoom:\s*getInitialZoom\(\)/s);
});

test('reenquadra somente quando o resumo encobre algum trecho da rota', () => {
  assert.match(controller, /polylineIntersectsRect/);
  assert.match(controller, /map\.project/);
  assert.match(controller, /routeSummary\.getBoundingClientRect/);
  assert.match(controller, /map\.once\(['"]moveend['"]/);
  assert.match(controller, /bottom:\s*protectedBottom/);
});

test('mantém o conteúdo editorial e as ações de rota aprovados', () => {
  const eyebrow = html.indexOf('>LOCALIZAÇÃO</p>');
  const title = html.indexOf('>Onde você vai ficar</h2>');
  const description = html.indexOf('class="loc-description"');
  const address = html.indexOf('class="loc-address"');
  const facts = html.indexOf('class="loc-facts"');

  assert.ok(eyebrow >= 0 && eyebrow < title);
  assert.ok(title < description && description < address && address < facts);
  assert.match(html, /id="loc-title"[^>]*>Onde você vai ficar</);
  assert.match(html, /Na serra de Viçosa do Ceará, a Quinta é um refúgio tranquilo entre natureza, história, cultura e gastronomia\./);
  assert.match(html, /Sítio Tabatinga · a 4&nbsp;km do centro de Viçosa do Ceará/);
  // "Zona Rural" é permitido só no endereço completo do rodapé (NAP igual ao Perfil da Empresa no Google).
  const locSection = html.slice(html.indexOf('class="loc-section"'), html.indexOf('data-faq-section'));
  assert.doesNotMatch(locSection, /Zona Rural|04km|a 4 km do centro, a Quinta/);
  assert.match(html, /class="loc-address-icon"/);
  assert.match(html, /Parque Nacional de Ubajara[^<]*·[^<]*1&nbsp;h de carro/i);
  assert.doesNotMatch(html, /Parque Nacional de Ubajara[^<]*cerca de/i);
  assert.match(html, /A poucos minutos do centro histórico/);
  assert.match(html, /Fácil acesso de carro/);
  assert.match(html, /class="loc-button loc-button--primary"[\s\S]*?Como chegar/);
  assert.doesNotMatch(html, /class="loc-button loc-button--primary"[\s\S]*?→/);
  assert.match(html, /Abrir navegação no Waze/);
});

test('reserva o espaço do clima antes da resposta para não deslocar a rolagem', () => {
  assert.match(html, /data-loc-temperature(?![^>]*hidden)[^>]*>[\s\S]*?data-loc-temperature-value>Clima de serra<\/span>/);
  assert.match(controller, /temperatureValue\.textContent\s*=\s*`Clima de serra · \$\{Math\.round\(value\)\}\\u00A0°C agora`/);
  assert.doesNotMatch(controller, /temperatureTag\.hidden\s*=/);
});

test('simplifica as informações e reúne Google Maps e Waze em um único modal', () => {
  assert.doesNotMatch(html, /class="loc-tags"|class="loc-tag"|class="loc-distances"/);
  assert.match(html, /class="loc-facts"/);
  assert.match(html, /data-loc-directions-open/);
  assert.match(html, /data-loc-directions-modal[^>]*role="dialog"[^>]*aria-modal="true"/);
  assert.match(html, /data-loc-directions-close/);
  assert.match(html, /data-loc-google-route/);
  assert.match(html, /https:\/\/waze\.com\/ul\?/);
  assert.match(css, /\.loc-title\s*\{[^}]*font-family:\s*var\(--font-display\)[^}]*white-space:\s*nowrap/s);
  assert.match(css, /\.loc-address\s*\{[^}]*white-space:\s*nowrap/s);
  assert.match(css, /\.loc-eyebrow\s*\{[^}]*font-size:\s*11px[^}]*text-transform:\s*uppercase/s);
  assert.match(css, /\.loc-address\s*\{[^}]*font-size:\s*14px[^}]*font-weight:\s*400/s);
  assert.match(css, /\.loc-button--primary\s*\{[^}]*border-radius:\s*0/s);
  assert.match(controller, /function openDirectionsModal/);
  assert.match(controller, /function closeDirectionsModal/);
  assert.match(controller, /directionsOpenButtons\.forEach/);
  assert.match(controller, /addEventListener\(['"]click['"],\s*openDirectionsModal\)/);
  assert.match(controller, /event\.key\s*!==\s*['"]Escape['"]/);
});

test('organiza os fatos em duas colunas neutras e usa ações de rota quadradas', () => {
  assert.match(html, /class="loc-fact loc-fact--weather"/);
  assert.match(html, /class="loc-fact loc-fact--park"/);
  assert.match(html, /class="loc-fact loc-fact--center"/);
  assert.match(html, /class="loc-fact loc-fact--car"/);
  assert.doesNotMatch(html, /loc-directions-label|SUA ROTA/);
  assert.match(css, /\.loc-fact\s*\{[^}]*font-size:\s*14px/s);
  assert.match(css, /\.loc-fact\s*\{[^}]*color:\s*var\(--color-ink\)/s);
  assert.match(css, /\.loc-fact svg\s*\{[^}]*width:\s*30px[^}]*height:\s*30px[^}]*stroke:\s*var\(--color-forest\)/s);
  assert.match(css, /\.loc-fact--weather\s*\{[^}]*grid-area:\s*weather/s);
  assert.match(css, /\.loc-fact--park\s*\{[^}]*grid-area:\s*park/s);
  assert.match(css, /\.loc-fact--center\s*\{[^}]*grid-area:\s*center/s);
  assert.match(css, /\.loc-fact--car\s*\{[^}]*grid-area:\s*car/s);
  assert.match(css, /grid-template-areas:\s*"weather center"\s*"park car"/s);
  assert.match(css, /\.loc-facts\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1\.12fr\)\s+minmax\(0,\s*\.88fr\)/s);
  assert.match(css, /\.loc-fact\s*\{[^}]*white-space:\s*nowrap/s);
  assert.match(css, /\.loc-description\s*\{[^}]*max-width:\s*520px[^}]*text-wrap:\s*pretty/s);
  assert.match(css, /\.loc-address\s*\{[^}]*color:\s*color-mix\(in srgb,\s*var\(--color-muted\) 72%,\s*var\(--color-ink\)\)/s);
  assert.match(css, /\.loc-facts\s*\{[^}]*margin:\s*32px 0 0/s);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*grid-template-areas:\s*"weather"\s*"center"\s*"park"\s*"car"/s);
  assert.match(css, /\.loc-button\s*\{[^}]*border-radius:\s*0/s);
  assert.match(css, /\.loc-button--primary\s*\{[^}]*border:\s*1px solid var\(--color-forest\)[^}]*background:\s*transparent[^}]*color:\s*var\(--color-primary\)[^}]*font: 500 12px\/1\.2 var\(--font-body\)/s);
  assert.match(css, /\.loc-button--primary\s*\{[^}]*border-radius:\s*0/s);
  assert.match(css, /\.loc-directions-dialog\s*\{[^}]*border-radius:\s*0/s);
  assert.match(css, /\.loc-directions-dialog h2\s*\{[^}]*font-family:\s*var\(--font-display\)[^}]*white-space:\s*nowrap/s);
  assert.match(css, /\.loc-directions-options a\s*\{[^}]*border-radius:\s*0/s);
});

test('declara os dados editáveis sem inventar a terceira distância', () => {
  assert.match(controller, /const LOCAL\s*=\s*\{/);
  assert.match(controller, /nome:\s*["']Quinta dos Laranjais["']/);
  assert.match(controller, /cidade:\s*["']Viçosa do Ceará, Ceará["']/);
  assert.match(controller, /lng:\s*-41\.07232604232787/);
  assert.match(controller, /lat:\s*-3\.6013724855798226/);
  assert.match(controller, /Centro de Viçosa do Ceará["'],\s*tempo:\s*["']4 km/);
  assert.match(controller, /Parque Nacional de Ubajara["'],\s*tempo:\s*["']Cerca de 1h/);
  assert.match(controller, /lugar:\s*["']\[PREENCHER\]["'],\s*tempo:\s*["']\[PREENCHER\]/);
  assert.doesNotMatch(html, /\[PREENCHER\]/);
});

test('mantém somente o pin da Quinta centralizado no enquadramento regional', () => {
  assert.doesNotMatch(controller, /pontos:\s*\[/);
  assert.doesNotMatch(controller, /createPoiMarkers|syncPoiVisibility|fitMapToRegion|loc-poi-marker|poiPopup/);
  assert.match(controller, /center:\s*\[CONFIG\.local\.lng,\s*CONFIG\.local\.lat\]/);
  assert.match(controller, /getInitialZoom/);
  assert.doesNotMatch(css, /\.loc-poi-/);
});

test('centraliza toda a configuração visual e geográfica no topo do controlador', () => {
  assert.match(controller, /const CONFIG\s*=\s*\{/);
  assert.match(controller, /local:\s*\{\s*nome:\s*["']Quinta dos Laranjais["'],\s*lng:\s*-41\.07232604232787,\s*lat:\s*-3\.6013724855798226\s*\}/s);
  assert.match(controller, /zoomInicialDesktop:\s*10/);
  assert.match(controller, /zoomInicialMobile:\s*10/);
  assert.match(controller, /minZoom:\s*2\.5/);
  assert.match(controller, /maxZoom:\s*17/);
  assert.doesNotMatch(controller, /limiteKm|perimetro/);
  for (const color of ['#E5F1CC', '#DEF0C6', '#D4E8B4', '#EAF0CC', '#F3F3F2', '#CFE0E8', '#FFFFFF', '#E3E8D2']) {
    assert.ok(controller.includes(color), `paleta deve conter ${color}`);
  }
});

test('carrega MapLibre 5.24.0 sob demanda e cria um mapa livre com zoom pelo scroll', () => {
  assert.match(controller, /https:\/\/unpkg\.com\/maplibre-gl@5\.24\.0\/dist\/maplibre-gl\.css/);
  assert.match(controller, /https:\/\/unpkg\.com\/maplibre-gl@5\.24\.0\/dist\/maplibre-gl\.js/);
  assert.match(controller, /assets\/vendor\/quinta-map-5\.24\.0\.css/);
  assert.match(controller, /assets\/vendor\/quinta-map-5\.24\.0\.js/);
  assert.match(controller, /loadMapLibreAssets/);
  assert.match(controller, /loadAssets\(MAPLIBRE_CSS,\s*MAPLIBRE_JS,\s*'cdn'\)[\s\S]*catch[\s\S]*loadAssets\(MAPLIBRE_LOCAL_CSS,\s*MAPLIBRE_LOCAL_JS,\s*'local'/);
  assert.match(controller, /typeof window\.maplibregl\?\.Map\s*===\s*['"]function['"][\s\S]*typeof window\.maplibregl\?\.Marker\s*===\s*['"]function['"]/);
  assert.doesNotMatch(controller, /typeof window\.maplibregl\?\.Popup/);
  assert.match(controller, /if\s*\(!hasMapLibreAPI\(\)\)\s*reject\(new Error\(['"]MapLibre não foi inicializado/);
  assert.match(controller, /IntersectionObserver/);
  assert.match(controller, /rootMargin:\s*["']200px/);
  assert.match(controller, /MAP_STYLE\s*=\s*["']https:\/\/tiles\.openfreemap\.org\/styles\/liberty["']/);
  assert.match(controller, /style:\s*MAP_STYLE/);
  assert.match(controller, /center:\s*\[CONFIG\.local\.lng,\s*CONFIG\.local\.lat\]/);
  assert.match(controller, /zoom:\s*getInitialZoom\(\)/);
  assert.match(controller, /minZoom:\s*CONFIG\.minZoom/);
  assert.match(controller, /maxZoom:\s*CONFIG\.maxZoom/);
  assert.doesNotMatch(controller, /maxBounds:\s*createBounds|function createBounds/);
  assert.match(controller, /cooperativeGestures:\s*false/);
  assert.match(controller, /scrollZoom:\s*true/);
  assert.match(controller, /pitchWithRotate:\s*false/);
  assert.match(controller, /dragRotate:\s*false/);
  assert.match(controller, /touchPitch:\s*false/);
  assert.doesNotMatch(controller, /CooperativeGesturesHandler|Use Ctrl \+ scroll/);
  assert.doesNotMatch(controller, /new maplibregl\.NavigationControl/);
  assert.match(controller, /new maplibregl\.ScaleControl\(\{\s*maxWidth:\s*90,\s*unit:\s*["']metric["']/s);
  assert.match(controller, /["']bottom-right["']/);
  assert.match(controller, /map\.once\(['"]load['"],\s*markReady\)/);
  assert.match(controller, /attributionControl:\s*\{\s*compact:\s*true\s*\}/);
  assert.match(controller, /function keepAttributionCollapsed\(\)/);
  assert.match(controller, /classList\.add\(['"]maplibregl-compact['"]\)/);
  assert.match(controller, /classList\.remove\(['"]maplibregl-compact-show['"]\)/);
  assert.match(controller, /removeAttribute\(['"]open['"]\)/);
  assert.match(controller, /setAttribute\(['"]aria-expanded['"],\s*['"]false['"]\)/);
  assert.doesNotMatch(controller, /customAttribution/);
  assert.match(controller, /Promise\.race\(/);
  assert.match(controller, /Falha ao carregar o MapLibre/);
  assert.ok(fs.existsSync(path.join(root, 'assets', 'vendor', 'quinta-map-5.24.0.css')));
  assert.ok(fs.existsSync(path.join(root, 'assets', 'vendor', 'quinta-map-5.24.0.js')));
});

test('recolore o Liberty e antecipa limites, cidades e rodovias em zoom distante', () => {
  assert.match(controller, /function aplicarEstilo\(map\)/);
  assert.match(controller, /console\.table\(/);
  assert.match(controller, /source-layer/);
  for (const sourceLayer of ['landcover', 'landuse', 'park', 'water', 'waterway', 'transportation', 'transportation_name', 'place', 'poi', 'building', 'boundary', 'aeroway']) {
    assert.ok(controller.includes(`'${sourceLayer}'`) || controller.includes(`"${sourceLayer}"`), `deve tratar ${sourceLayer}`);
  }
  assert.match(controller, /setLayout\(layer,\s*['"]visibility['"],\s*['"]none['"]\)/);
  assert.match(controller, /setPaintProperty/);
  assert.match(controller, /line-dasharray/);
  assert.match(controller, /text-halo-width/);
  assert.match(controller, /text-letter-spacing/);
  assert.match(controller, /setZoomRange\(layer,\s*3\.5\)/);
  assert.match(controller, /setZoomRange\(layer,\s*6\)/);
  assert.match(controller, /setZoomRange\(layer,\s*8\.5\)/);
  assert.match(controller, /sourceLayer\s*===\s*['"]boundary['"]/);
  assert.match(controller, /setZoomRange\(layer,\s*isMainRoad\s*\?\s*4\s*:\s*6\)/);
  assert.match(controller, /setZoomRange\(layer,\s*6\.5\)/);
});

test('remove o círculo de alcance e continua sem pontos de interesse adicionais', () => {
  assert.doesNotMatch(controller, /createGeodesicCircle|addPerimeter|loc-perimeter|raioM/);
  assert.doesNotMatch(controller, /createPoiMarkers|loc-poi-marker/);
});

test('usa somente controles próprios de tela cheia e retorno ao local', () => {
  assert.match(controller, /loc-map-controls/);
  assert.match(controller, /requestFullscreen|webkitRequestFullscreen/);
  assert.match(controller, /loc-map-is-overlay/);
  assert.match(controller, /if\s*\(overlayMode\)\s*\{\s*exitOverlayMode\(\);\s*return;\s*\}/);
  assert.match(controller, /Promise\.resolve\(result\)[\s\S]*if\s*\(!active\)\s*enterOverlayMode\(\)/);
  assert.doesNotMatch(controller, /loc-map-zoom|map\.zoomIn|map\.zoomOut|Aumentar zoom|Diminuir zoom/);
  assert.match(controller, /loc-map-recenter/);
  assert.match(controller, /map\.flyTo\(/);
  assert.match(controller, /map\.on\(['"]moveend['"]/);
  assert.match(controller, /map\.resize\(\)/);
});

test('consulta o clima só na ativação sem inserir ou remover a linha', () => {
  assert.match(controller, /api\.open-meteo\.com\/v1\/forecast/);
  assert.match(controller, /current=temperature_2m/);
  assert.match(controller, /Math\.round\(/);
  assert.match(controller, /data-loc-temperature/);
  assert.doesNotMatch(controller, /temperatureTag\.hidden\s*=/);
});

test('implementa marcador visual sem popup, fallback e redimensionamento', () => {
  assert.match(controller, /createElement\(["']div["']\)/);
  assert.match(controller, /setAttribute\(['"]aria-hidden['"],\s*['"]true['"]\)/);
  assert.match(controller, /anchor:\s*["']bottom["']/);
  assert.match(controller, /loc-marker-visual/);
  assert.match(controller, /<svg[\s\S]*<path/);
  assert.doesNotMatch(controller, /new maplibregl\.Popup|openPopup|createPopupContent|loc-popup-action/);
  assert.doesNotMatch(controller, /markerElement\.addEventListener\(['"]click['"]/);
  assert.match(controller, /ResizeObserver/);
  assert.match(controller, /requestAnimationFrame\(\(\)\s*=>\s*\{[\s\S]*map\.resize\(\)/);
  assert.match(controller, /Escape/);
  assert.match(controller, /showFallback/);
  assert.match(controller, /https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=-3\.6013724855798226,-41\.07232604232787/);
  assert.match(html, /https:\/\/waze\.com\/ul\?ll=-3\.6013724855798226,-41\.07232604232787&amp;navigate=yes/);
  assert.match(html, /noopener noreferrer/);
  assert.match(css, /\.loc-marker:hover\s+\.loc-marker-visual\s*\{[^}]*transform:\s*scale\(1\.08\)/s);
  assert.doesNotMatch(css, /\.loc-marker:hover\s*\{[^}]*transform:/s);
  assert.doesNotMatch(css, /\.loc-section \.maplibregl-popup|\.loc-popup-/);
  assert.match(css, /\.loc-section \.maplibregl-ctrl-attrib\.maplibregl-compact:not\(\.maplibregl-compact-show\) \.maplibregl-ctrl-attrib-inner\s*\{[^}]*display:\s*none/s);
});

test('usa a geometria, os tokens e os breakpoints definidos', () => {
  assert.match(css, /\.loc-inner\s*\{[^}]*max-width:\s*1440px/s);
  assert.match(css, /\.loc-layout\s*\{[^}]*display:\s*grid[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*minmax\(620px,\s*728px\)/s);
  assert.match(css, /\.loc-content\s*\{[^}]*width:\s*100%[^}]*max-width:\s*none/s);
  assert.match(css, /\.loc-title\s*\{[^}]*font-family:\s*var\(--font-display\)/s);
  assert.match(css, /\.loc-section\s*\{[^}]*font-family:\s*var\(--font-body\)/s);
  assert.match(css, /\.loc-map-shell\s*\{[^}]*height:\s*480px[^}]*border:\s*0[^}]*border-radius:\s*0/s);
  assert.match(css, /\.loc-marker\s*\{[^}]*width:\s*44px[^}]*height:\s*54px/s);
  assert.match(css, /@media\s*\(hover:\s*hover\)[\s\S]*scale\(1\.08\)/s);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /\.loc-route-planner\s*\{[^}]*width:\s*min\(250px,\s*calc\(100% - 88px\)\)/s);
  assert.match(css, /\.loc-route-summary\s*\{[^}]*width:\s*min\(278px,\s*calc\(100% - 32px\)\)/s);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*\.loc-map-shell\s*\{[^}]*height:\s*420px/s);
  assert.match(css, /\.loc-map-control-button\s*\{[^}]*width:\s*44px[^}]*height:\s*44px/s);
  assert.doesNotMatch(css, /\.loc-map-zoom/);
});

test('desktop compacto reorganiza os fatos antes que as colunas se sobreponham', () => {
  assert.match(css, /@media\s*\(min-width:\s*1321px\)\s*and\s*\(max-width:\s*1500px\)/);
  assert.match(css, /@media\s*\(min-width:\s*1321px\)\s*and\s*\(max-width:\s*1500px\)[\s\S]*?\.loc-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(560px,\s*620px\)[^}]*gap:\s*clamp\(32px,\s*3vw,\s*48px\)/s);
  assert.match(css, /@media\s*\(min-width:\s*1321px\)\s*and\s*\(max-width:\s*1500px\)[\s\S]*?\.loc-facts\s*\{[^}]*grid-template-columns:\s*1fr[^}]*grid-template-areas:\s*"weather"\s*"center"\s*"park"\s*"car"/s);
  assert.match(css, /@media\s*\(min-width:\s*1321px\)\s*and\s*\(max-width:\s*1500px\)[\s\S]*?\.loc-fact\s*\{[^}]*white-space:\s*normal/s);
  assert.match(read('index.html'), /css\/location\.css\?v=20261218-home-motion/g);
});

test('preserva a área renderizável do mapa quando o CSS do MapLibre chega depois', () => {
  assert.match(css, /\.loc-map\.maplibregl-map\s*\{[^}]*position:\s*absolute[^}]*inset:\s*0/s);
});

test('gera uma imagem WebP leve para o mapa e o fallback', () => {
  const imagePath = path.join(root, 'assets', 'location', 'localizacao-chale.webp');
  assert.ok(fs.existsSync(imagePath));
  const image = fs.readFileSync(imagePath);
  assert.equal(image.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(image.subarray(8, 12).toString('ascii'), 'WEBP');
  assert.ok(image.length < 150 * 1024, `imagem deve ficar abaixo de 150KB; atual: ${image.length}`);
  assert.match(html, /src="assets\/location\/localizacao-chale\.webp"[^>]*loading="lazy"[^>]*alt="[^"]+"/);
});

test('declara o favicon e mantém imagens lazy com espaço reservado', () => {
  assert.match(html, /<link[^>]+rel=["']icon["'][^>]+sizes=["']48x48["'][^>]+href=["']assets\/performance\/favicon-48\.png\?v=20261012-performance["']/);
  assert.ok(fs.existsSync(path.join(root, 'assets', 'performance', 'favicon-48.png')));
  const lazyImages = [...html.matchAll(/<img\b[^>]*loading=["']lazy["'][^>]*>/g)].map((match) => match[0]);
  assert.ok(lazyImages.length > 0);
  lazyImages.forEach((image) => {
    assert.ok(/\bwidth=["']\d+["']/.test(image) || /\baspect-ratio\s*:/.test(image), `imagem lazy sem largura reservada: ${image}`);
    assert.ok(/\bheight=["']\d+["']/.test(image) || /\baspect-ratio\s*:/.test(image), `imagem lazy sem altura reservada: ${image}`);
  });
});
