const CONFIG = {
  local: { nome: "Quinta dos Laranjais", lng: -41.07245478836064, lat: -3.602882262809031 },
  zoomInicialDesktop: 10,
  zoomInicialMobile: 10,
  minZoom: 2.5,
  maxZoom: 17,
  paleta: {
    terra: '#E5F1CC', vegetacao: '#DEF0C6', parque: '#D4E8B4', agricultura: '#EAF0CC',
    urbano: '#F3F3F2', agua: '#CFE0E8', rua: '#FFFFFF', contornoRua: '#E3E8D2',
    texto: '#3C4043', textoSecundario: '#5F6368', textoLocal: '#70757A',
    parqueTexto: '#6FA52A', aguaTexto: '#5B7C8D', marca: '#4D3528'
  }
};

const LOCAL = {
  nome: CONFIG.local.nome,
  cidade: "Viçosa do Ceará, Ceará",
  lng: CONFIG.local.lng,
  lat: CONFIG.local.lat,
  distancias: [
    { lugar: "Centro de Viçosa do Ceará", tempo: "4 km" },
    { lugar: "[PREENCHER]", tempo: "[PREENCHER]" },
    { lugar: "Parque Nacional de Ubajara", tempo: "Cerca de 1h" }
  ]
};

(() => {
  const section = document.querySelector('[data-location-section]');
  if (!section) return;

  const MAPLIBRE_CSS = 'https://unpkg.com/maplibre-gl@5.24.0/dist/maplibre-gl.css';
  const MAPLIBRE_JS = 'https://unpkg.com/maplibre-gl@5.24.0/dist/maplibre-gl.js';
  const MAPLIBRE_LOCAL_CSS = 'assets/vendor/quinta-map-5.24.0.css';
  const MAPLIBRE_LOCAL_JS = 'assets/vendor/quinta-map-5.24.0.js';
  const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
  const GOOGLE_ROUTE = 'https://www.google.com/maps/dir/?api=1&destination=-3.602882262809031,-41.07245478836064';
  const CENTER = [CONFIG.local.lng, CONFIG.local.lat];
  const DESTINATION = { lng: CONFIG.local.lng, lat: CONFIG.local.lat };
  const ROUTE_MODEL = window.QuintaLocationRouteModel;
  const GEOAPIFY_API_KEY = String(window.QuintaLocationConfig?.geoapifyApiKey || '').trim();
  const ROUTE_SEARCH_DELAY = 350;
  const mobileMapViewport = window.matchMedia('(max-width: 600px)');

  const mapContainer = section.querySelector('[data-loc-map]');
  const mapShell = section.querySelector('[data-loc-map-shell]');
  const fallback = section.querySelector('[data-loc-fallback]');
  const temperatureTag = section.querySelector('[data-loc-temperature]');
  const temperatureValue = section.querySelector('[data-loc-temperature-value]');
  const loading = section.querySelector('[data-loc-loading]');
  const planner = section.querySelector('[data-loc-route-planner]');
  const routePanel = section.querySelector('[data-loc-route-panel]');
  const originInput = section.querySelector('[data-loc-origin-input]');
  const suggestionsList = section.querySelector('[data-loc-suggestions]');
  const routeSpinner = section.querySelector('[data-loc-route-spinner]');
  const routeStatus = section.querySelector('[data-loc-route-status]');
  const routeSummary = section.querySelector('[data-loc-route-summary]');
  const routeOrigin = section.querySelector('[data-loc-route-origin]');
  const routeDistance = section.querySelector('[data-loc-route-distance]');
  const routeDuration = section.querySelector('[data-loc-route-duration]');
  const clearRouteButton = section.querySelector('[data-loc-clear-route]');
  const directionsModal = document.querySelector('[data-loc-directions-modal]');
  const directionsDialog = directionsModal?.querySelector('.loc-directions-dialog');
  const directionsOpenButtons = Array.from(document.querySelectorAll('[data-loc-directions-open]'));
  const directionsCloseButton = directionsModal?.querySelector('[data-loc-directions-close]');

  let activated = false;
  let map = null;
  let resizeObserver = null;
  let resizeFrame = 0;
  let overlayViewportTimer = 0;
  let initialLoadTimer = 0;
  let overlayMode = false;
  let previousBodyOverflow = '';
  let mapReady = false;
  let routeOriginState = null;
  let suggestions = [];
  let activeSuggestion = -1;
  let searchTimer = 0;
  let searchController = null;
  let routeController = null;
  let originMarker = null;
  let activeRoute = null;
  let directionsTrigger = null;
  let directionsPreviousOverflow = '';
  let mobileMapTouchGate = null;
  let mobileMapInteractionActive = false;
  const googleRouteLinks = new Set(document.querySelectorAll('[data-loc-google-route]'));

  const createElement = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  };

  const hasMapLibreAPI = () => (
    typeof window.maplibregl?.Map === 'function'
    && typeof window.maplibregl?.Marker === 'function'
    && typeof window.maplibregl?.ScaleControl === 'function'
  );

  const getInitialZoom = () => window.matchMedia('(max-width: 599px)').matches
    ? CONFIG.zoomInicialMobile
    : CONFIG.zoomInicialDesktop;

  async function loadWeather() {
    temperatureTag.hidden = true;
    const endpoint = `https://api.open-meteo.com/v1/forecast?latitude=${LOCAL.lat}&longitude=${LOCAL.lng}&current=temperature_2m&timezone=America%2FFortaleza`;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch(endpoint, { signal: controller.signal });
      if (!response.ok) throw new Error('Não foi possível consultar o clima.');
      const data = await response.json();
      const value = Number(data?.current?.temperature_2m);
      if (!Number.isFinite(value)) throw new Error('Temperatura indisponível.');
      temperatureValue.textContent = `Clima de serra · ${Math.round(value)}\u00A0°C agora`;
      temperatureTag.hidden = false;
    } catch {
      temperatureTag.hidden = true;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function loadStylesheet(url, source) {
    const existing = document.querySelector(`link[data-loc-maplibre-css="${source}"]`);
    if (existing) {
      if (existing.sheet) return Promise.resolve();
      return new Promise((resolve, reject) => {
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', reject, { once: true });
      });
    }
    return new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      link.dataset.locMaplibreCss = source;
      link.addEventListener('load', resolve, { once: true });
      link.addEventListener('error', reject, { once: true });
      document.head.append(link);
    });
  }

  function loadScript(url, source) {
    if (hasMapLibreAPI()) return Promise.resolve(window.maplibregl);
    const existing = document.querySelector(`script[data-loc-maplibre-js="${source}"]`);
    if (existing) {
      return new Promise((resolve, reject) => {
        existing.addEventListener('load', () => {
          if (!hasMapLibreAPI()) reject(new Error('MapLibre não foi inicializado pelo recurso carregado.'));
          else resolve(window.maplibregl);
        }, { once: true });
        existing.addEventListener('error', reject, { once: true });
      });
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.async = true;
      script.dataset.locMaplibreJs = source;
      script.addEventListener('load', () => {
        if (!hasMapLibreAPI()) reject(new Error('MapLibre não foi inicializado pelo recurso carregado.'));
        else resolve(window.maplibregl);
      }, { once: true });
      script.addEventListener('error', reject, { once: true });
      document.head.append(script);
    });
  }

  async function loadAssets(cssUrl, jsUrl, source) {
    let resourceTimer = 0;
    try {
      await Promise.race([
        Promise.all([loadStylesheet(cssUrl, source), loadScript(jsUrl, source)]),
        new Promise((_, reject) => {
          resourceTimer = window.setTimeout(() => reject(new Error(`Falha ao carregar o MapLibre (${source}).`)), source === 'cdn' ? 3500 : 7000);
        })
      ]);
    } finally {
      window.clearTimeout(resourceTimer);
    }
  }

  async function loadMapLibreAssets() {
    if (hasMapLibreAPI()) {
      mapShell.dataset.locLoader = 'local-static-ready';
      return;
    }
    mapShell.dataset.locLoader = 'cdn-start';
    try {
      await loadAssets(MAPLIBRE_CSS, MAPLIBRE_JS, 'cdn');
      mapShell.dataset.locLoader = 'cdn-ready';
    } catch (error) {
      mapShell.dataset.locLoader = `cdn-failed: ${error?.message || 'erro desconhecido'}`;
      document.querySelectorAll('[data-loc-maplibre-css="cdn"], [data-loc-maplibre-js="cdn"]').forEach((element) => element.remove());
      window.maplibregl = undefined;
      await loadAssets(MAPLIBRE_LOCAL_CSS, MAPLIBRE_LOCAL_JS, 'local');
      mapShell.dataset.locLoader = 'local-ready';
    }
  }

  function clearLoading() {
    if (loading?.isConnected) loading.remove();
  }

  function showFallback(reason = 'indisponível') {
    mapShell.dataset.locFallbackReason = reason;
    window.clearTimeout(initialLoadTimer);
    clearLoading();
    if (resizeObserver) resizeObserver.disconnect();
    if (map) {
      try { map.remove(); } catch { /* O fallback continua disponível. */ }
      map = null;
    }
    mapReady = false;
    if (planner && !planner.hidden) setRouteMessage('O mapa está indisponível agora. Você ainda pode usar os links de navegação.', true);
    fallback.hidden = false;
    mapShell.classList.add('loc-map-has-fallback');
  }

  function closePopupOnEscape(event) {
    if (event.key !== 'Escape') return;
    if (directionsModal && !directionsModal.hidden) {
      closeDirectionsModal();
      return;
    }
    if (overlayMode) exitOverlayMode();
  }

  function getDirectionsFocusable() {
    if (!directionsDialog) return [];
    return Array.from(directionsDialog.querySelectorAll('button:not([disabled]), a[href]'));
  }

  function openDirectionsModal(event) {
    if (!directionsModal) return;
    directionsTrigger = event?.currentTarget || document.activeElement;
    directionsPreviousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    directionsModal.hidden = false;
    directionsCloseButton?.focus({ preventScroll: true });
  }

  function closeDirectionsModal() {
    if (!directionsModal || directionsModal.hidden) return;
    directionsModal.hidden = true;
    document.body.style.overflow = directionsPreviousOverflow;
    directionsTrigger?.focus?.({ preventScroll: true });
    directionsTrigger = null;
  }

  function handleDirectionsKeydown(event) {
    if (!directionsModal || directionsModal.hidden || event.key !== 'Tab') return;
    const focusable = getDirectionsFocusable();
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function setupDirectionsModal() {
    if (!directionsModal) return;
    directionsOpenButtons.forEach((button) => button.addEventListener('click', openDirectionsModal));
    directionsCloseButton?.addEventListener('click', closeDirectionsModal);
    directionsDialog?.querySelectorAll('a[href]').forEach((link) => link.addEventListener('click', closeDirectionsModal));
    directionsModal.addEventListener('pointerdown', (event) => {
      if (event.target === directionsModal) closeDirectionsModal();
    });
    directionsModal.addEventListener('keydown', handleDirectionsKeydown);
    document.addEventListener('keydown', closePopupOnEscape);
  }

  function createMarker(maplibregl) {
    const markerElement = document.createElement('div');
    markerElement.className = 'loc-marker';
    markerElement.setAttribute('aria-hidden', 'true');
    markerElement.innerHTML = '<span class="loc-marker-label" aria-hidden="true">Quinta dos Laranjais</span><span class="loc-marker-visual" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m4 11 8-7 8 7v9H4v-9Z"/><path d="M9 20v-6h6v6"/></svg></span>';
    new maplibregl.Marker({ element: markerElement, anchor: 'bottom' })
      .setLngLat(CENTER)
      .addTo(map);
  }

  function keepAttributionCollapsed() {
    const attribution = mapContainer.querySelector('.maplibregl-ctrl-attrib');
    if (!attribution) return;
    attribution.classList.add('maplibregl-compact');
    attribution.classList.remove('maplibregl-compact-show');
    attribution.removeAttribute('open');
    if ('open' in attribution) attribution.open = false;
    attribution.querySelector('.maplibregl-ctrl-attrib-button')?.setAttribute('aria-expanded', 'false');
  }

  function setupCompactAttribution() {
    keepAttributionCollapsed();
    const attribution = mapContainer.querySelector('.maplibregl-ctrl-attrib');
    if (!attribution || attribution.dataset.locCompactReady === 'true') return;
    attribution.dataset.locCompactReady = 'true';
    attribution.addEventListener('mouseleave', keepAttributionCollapsed);
    attribution.addEventListener('focusout', () => requestAnimationFrame(() => {
      if (!attribution.contains(document.activeElement)) keepAttributionCollapsed();
    }));
    map.on('movestart', keepAttributionCollapsed);
  }

  function safeStyleChange(callback) {
    try {
      callback();
    } catch (error) {
      console.warn('Ajuste visual do mapa ignorado:', error?.message || error);
    }
  }

  function setPaint(layer, property, value) {
    safeStyleChange(() => map.setPaintProperty(layer.id, property, value));
  }

  function setLayout(layer, property, value) {
    safeStyleChange(() => map.setLayoutProperty(layer.id, property, value));
  }

  function setZoomRange(layer, minZoom, maxZoom = 24) {
    safeStyleChange(() => map.setLayerZoomRange(layer.id, minZoom, maxZoom));
  }

  function stylePlaceLabels(layer) {
    const filterText = JSON.stringify(layer.filter || []);
    setPaint(layer, 'text-halo-color', '#FFFFFF');
    setPaint(layer, 'text-halo-width', 2);
    setPaint(layer, 'text-halo-blur', 0.5);
    if (/city|town/i.test(filterText)) {
      setPaint(layer, 'text-color', CONFIG.paleta.texto);
      setLayout(layer, 'text-size', ['interpolate', ['linear'], ['zoom'], 3.5, 11.5, 8, 16]);
      setZoomRange(layer, 3.5);
    } else if (/village/i.test(filterText)) {
      setPaint(layer, 'text-color', CONFIG.paleta.textoSecundario);
      setLayout(layer, 'text-size', ['interpolate', ['linear'], ['zoom'], 6, 10.5, 10, 13]);
      setZoomRange(layer, 6);
    } else {
      setPaint(layer, 'text-color', CONFIG.paleta.textoLocal);
      setLayout(layer, 'text-size', 10.5);
      setLayout(layer, 'text-letter-spacing', 0.06);
      setLayout(layer, 'text-transform', 'uppercase');
      setZoomRange(layer, 8.5);
    }
  }

  function styleRoadLayer(layer) {
    const filterText = JSON.stringify(layer.filter || []);
    const isTrail = /track|path|footway|bridleway/i.test(filterText);
    const isMainRoad = /motorway|trunk|primary/i.test(filterText);
    const width = [
      'interpolate', ['linear'], ['zoom'],
      4, ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 1.15, ['secondary', 'tertiary'], 0.72, 0.35],
      16, ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 10, ['secondary', 'tertiary'], 7, 3]
    ];
    setPaint(layer, 'line-color', CONFIG.paleta.rua);
    setPaint(layer, 'line-width', width);
    setPaint(layer, 'line-opacity', 0.96);
    if (isTrail) {
      setPaint(layer, 'line-dasharray', [2, 1.5]);
      setZoomRange(layer, 12);
    } else {
      setZoomRange(layer, isMainRoad ? 4 : 6);
    }
  }

  function aplicarEstilo(map) {
    const layers = map.getStyle()?.layers || [];
    console.table(layers.map((layer) => ({ id: layer.id, type: layer.type, 'source-layer': layer['source-layer'] || '' })));
    layers.forEach((layer) => {
      const sourceLayer = layer['source-layer'] || '';
      const filterText = JSON.stringify(layer.filter || []);
      if (layer.type === 'background') {
        setPaint(layer, 'background-color', CONFIG.paleta.terra);
        return;
      }
      if (sourceLayer === 'poi' || (sourceLayer === 'transportation' && /rail|subway|tram/i.test(filterText))) {
        setLayout(layer, 'visibility', 'none');
        return;
      }
      if (sourceLayer === 'landcover' && layer.type === 'fill') {
        setPaint(layer, 'fill-color', CONFIG.paleta.vegetacao);
        setPaint(layer, 'fill-opacity', 0.76);
      } else if (sourceLayer === 'park' && layer.type === 'fill') {
        setPaint(layer, 'fill-color', CONFIG.paleta.parque);
        setPaint(layer, 'fill-opacity', 0.82);
      } else if (sourceLayer === 'park' && layer.type === 'symbol') {
        setPaint(layer, 'text-color', CONFIG.paleta.parqueTexto);
        setPaint(layer, 'text-halo-color', '#FFFFFF');
        setPaint(layer, 'text-halo-width', 2);
      } else if (sourceLayer === 'landuse' && layer.type === 'fill') {
        setPaint(layer, 'fill-color', ['match', ['get', 'class'], ['residential', 'commercial', 'industrial'], CONFIG.paleta.urbano, ['farmland', 'farm', 'orchard', 'grass', 'meadow'], CONFIG.paleta.agricultura, CONFIG.paleta.terra]);
        setPaint(layer, 'fill-opacity', 0.9);
      } else if (sourceLayer === 'water' && layer.type === 'fill') {
        setPaint(layer, 'fill-color', CONFIG.paleta.agua);
      } else if (sourceLayer === 'water' && layer.type === 'symbol') {
        setPaint(layer, 'text-color', CONFIG.paleta.aguaTexto);
        setPaint(layer, 'text-halo-color', '#FFFFFF');
        setPaint(layer, 'text-halo-width', 2);
      } else if (sourceLayer === 'waterway' && layer.type === 'line') {
        setPaint(layer, 'line-color', CONFIG.paleta.agua);
      } else if (sourceLayer === 'transportation' && layer.type === 'line') {
        styleRoadLayer(layer);
      } else if (sourceLayer === 'transportation_name' && layer.type === 'symbol') {
        setLayout(layer, 'text-size', 11);
        setZoomRange(layer, 6.5);
        setPaint(layer, 'text-color', CONFIG.paleta.textoLocal);
        setPaint(layer, 'text-halo-color', '#FFFFFF');
        setPaint(layer, 'text-halo-width', 2);
      } else if (sourceLayer === 'place' && layer.type === 'symbol') {
        stylePlaceLabels(layer);
      } else if (sourceLayer === 'boundary' && layer.type === 'line') {
        setPaint(layer, 'line-color', CONFIG.paleta.contornoRua);
        setPaint(layer, 'line-opacity', 0.78);
        setPaint(layer, 'line-width', ['interpolate', ['linear'], ['zoom'], 2.5, 0.7, 8, 1.25]);
        setZoomRange(layer, 2.5);
      } else if (sourceLayer === 'building') {
        if (layer.type === 'fill-extrusion') setLayout(layer, 'visibility', 'none');
        else {
          setZoomRange(layer, 15);
          setPaint(layer, 'fill-color', '#ECEDE2');
          setPaint(layer, 'fill-opacity', 0.72);
        }
      } else if (sourceLayer === 'aeroway') {
        if (layer.type === 'fill') setPaint(layer, 'fill-color', CONFIG.paleta.urbano);
        if (layer.type === 'line') setPaint(layer, 'line-color', CONFIG.paleta.contornoRua);
      }
    });
  }

  function distanceBetween(lngA, latA, lngB, latB) {
    const toRadians = (value) => value * Math.PI / 180;
    const deltaLat = toRadians(latB - latA);
    const deltaLng = toRadians(lngB - lngA);
    const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(toRadians(latA)) * Math.cos(toRadians(latB)) * Math.sin(deltaLng / 2) ** 2;
    return 6371008.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function iconButton(className, label, svg) {
    const button = createElement('button', `loc-map-control-button ${className}`);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.innerHTML = svg;
    return button;
  }

  function resizeMapSoon() {
    window.requestAnimationFrame(() => map?.resize());
  }

  function syncOverlayViewport() {
    if (!overlayMode || !mobileMapViewport.matches) return;
    const viewport = window.visualViewport;
    const width = viewport?.width || window.innerWidth;
    const height = viewport?.height || window.innerHeight;
    const left = Math.max(0, viewport?.offsetLeft || 0);
    const top = Math.max(0, viewport?.offsetTop || 0);
    mapShell.style.setProperty('--loc-overlay-left', `${left}px`);
    mapShell.style.setProperty('--loc-overlay-top', `${top}px`);
    mapShell.style.setProperty('--loc-overlay-width', `${width}px`);
    mapShell.style.setProperty('--loc-overlay-height', `${height}px`);
  }

  function clearOverlayViewport() {
    window.clearTimeout(overlayViewportTimer);
    ['--loc-overlay-left', '--loc-overlay-top', '--loc-overlay-width', '--loc-overlay-height']
      .forEach((property) => mapShell.style.removeProperty(property));
  }

  function settleOverlayAfterKeyboard() {
    syncOverlayViewport();
    window.requestAnimationFrame(syncOverlayViewport);
    window.clearTimeout(overlayViewportTimer);
    overlayViewportTimer = window.setTimeout(syncOverlayViewport, 180);
  }

  function setMobileMapInteraction(active) {
    if (!map) return;
    const shouldActivate = !mobileMapViewport.matches || Boolean(active);
    mobileMapInteractionActive = shouldActivate;
    mapShell.classList.toggle('loc-map-touch-active', shouldActivate);
    map.dragPan?.[shouldActivate ? 'enable' : 'disable']();
    map.scrollZoom?.[shouldActivate ? 'enable' : 'disable']();
    map.touchZoomRotate?.[shouldActivate ? 'enable' : 'disable']();
    if (shouldActivate && map.touchZoomRotate?.disableRotation) map.touchZoomRotate.disableRotation();
    if (mobileMapTouchGate) mobileMapTouchGate.hidden = shouldActivate || !mobileMapViewport.matches;
  }

  function createMobileMapTouchGate() {
    mobileMapTouchGate = createElement('button', 'loc-map-touch-gate');
    mobileMapTouchGate.type = 'button';
    mobileMapTouchGate.setAttribute('aria-label', 'Ativar interação com o mapa');
    mobileMapTouchGate.addEventListener('click', () => {
      setMobileMapInteraction(true);
    });
    mapShell.append(mobileMapTouchGate);
  }

  function exitOverlayMode() {
    if (!overlayMode) return;
    overlayMode = false;
    mapShell.classList.remove('loc-map-is-overlay');
    section.classList.remove('loc-section--map-overlay');
    clearOverlayViewport();
    document.body.style.overflow = previousBodyOverflow;
    mapShell.querySelector('.loc-map-fullscreen')?.setAttribute('aria-label', 'Abrir mapa em tela cheia');
    setMobileMapInteraction(false);
    resizeMapSoon();
  }

  function toggleFullscreen() {
    if (overlayMode) {
      exitOverlayMode();
      return;
    }
    if (mobileMapViewport.matches) {
      enterOverlayMode();
      return;
    }
    const fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement;
    if (fullscreenElement === mapShell) {
      const exitFullscreen = document.exitFullscreen || document.webkitExitFullscreen;
      if (exitFullscreen) exitFullscreen.call(document);
      return;
    }
    const requestFullscreen = mapShell.requestFullscreen || mapShell.webkitRequestFullscreen;
    if (requestFullscreen) {
      const result = requestFullscreen.call(mapShell);
      Promise.resolve(result).then(() => {
        window.requestAnimationFrame(() => {
          const active = document.fullscreenElement === mapShell || document.webkitFullscreenElement === mapShell;
          if (!active) enterOverlayMode();
        });
      }).catch(() => enterOverlayMode());
      return;
    }
    enterOverlayMode();
  }

  function enterOverlayMode() {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    overlayMode = true;
    section.classList.add('loc-section--map-overlay');
    mapShell.classList.add('loc-map-is-overlay');
    syncOverlayViewport();
    mapShell.querySelector('.loc-map-fullscreen')?.setAttribute('aria-label', 'Sair da tela cheia');
    setMobileMapInteraction(true);
    resizeMapSoon();
  }

  function createMapControls() {
    const controls = createElement('div', 'loc-map-controls');
    const fullscreen = iconButton('loc-map-fullscreen', 'Abrir mapa em tela cheia', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5"/></svg>');
    const recenter = iconButton('loc-map-recenter', 'Voltar para a Quinta dos Laranjais', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>');
    recenter.hidden = true;
    fullscreen.addEventListener('click', toggleFullscreen);
    recenter.addEventListener('click', () => map.flyTo({ center: CENTER, zoom: getInitialZoom(), duration: 700, essential: true }));
    controls.append(fullscreen, recenter);
    mapShell.append(controls);
    createMobileMapTouchGate();
    map.on('moveend', () => {
      const center = map.getCenter();
      recenter.hidden = distanceBetween(center.lng, center.lat, CONFIG.local.lng, CONFIG.local.lat) < 350;
    });
    const handleFullscreenChange = () => {
      const active = document.fullscreenElement === mapShell || document.webkitFullscreenElement === mapShell;
      fullscreen.setAttribute('aria-label', active ? 'Sair da tela cheia' : 'Abrir mapa em tela cheia');
      setMobileMapInteraction(active);
      resizeMapSoon();
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    window.visualViewport?.addEventListener('resize', syncOverlayViewport);
    window.visualViewport?.addEventListener('scroll', syncOverlayViewport);
    window.addEventListener('resize', syncOverlayViewport);
  }

  function watchSize() {
    if (!('ResizeObserver' in window)) return;
    resizeObserver = new ResizeObserver(() => {
      if (!map) return;
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        map.resize();
        if (activeRoute) requestAnimationFrame(() => protectRouteFromSummary(activeRoute));
      });
    });
    resizeObserver.observe(mapShell);
  }

  function setRouteMessage(message = '', isError = false) {
    if (!routeStatus) return;
    routeStatus.textContent = message;
    routeStatus.classList.toggle('is-error', Boolean(message && isError));
  }

  function setPlannerExpanded(expanded) {
    if (!planner || !routePanel) return;
    planner.classList.toggle('is-expanded', expanded);
    routePanel.hidden = !expanded;
  }

  function setPlannerBusy(isBusy, message = '') {
    routeSpinner.hidden = !isBusy;
    originInput.setAttribute('aria-busy', String(isBusy));
    if (message) setRouteMessage(message);
  }

  function closeSuggestions() {
    suggestionsList.hidden = true;
    originInput.setAttribute('aria-expanded', 'false');
    originInput.setAttribute('aria-activedescendant', '');
    activeSuggestion = -1;
  }

  function closePlanner() {
    closeSuggestions();
    setPlannerExpanded(false);
  }

  function setActiveSuggestion(index) {
    if (!suggestions.length) return;
    activeSuggestion = (index + suggestions.length) % suggestions.length;
    suggestionsList.querySelectorAll('[role="option"]').forEach((option, optionIndex) => {
      const active = optionIndex === activeSuggestion;
      option.setAttribute('aria-selected', String(active));
      if (active) {
        originInput.setAttribute('aria-activedescendant', option.id);
        option.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function selectOrigin(origin) {
    routeOriginState = { lat: origin.lat, lng: origin.lng, label: origin.label };
    originInput.value = origin.label;
    closePlanner();
    setRouteMessage('');
    traceRoute();
  }

  function renderSuggestions(items) {
    setPlannerExpanded(true);
    suggestions = items;
    const fragment = document.createDocumentFragment();
    items.forEach((item, index) => {
      const option = createElement('li', 'loc-route-option', item.label);
      option.id = `loc-route-option-${index}`;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        selectOrigin(item);
      });
      fragment.append(option);
    });
    suggestionsList.replaceChildren(fragment);
    suggestionsList.hidden = !items.length;
    originInput.setAttribute('aria-expanded', String(Boolean(items.length)));
    if (!items.length) setRouteMessage('Nenhum resultado. Tente informar também a cidade.', true);
  }

  async function fetchWithTimeout(url, controller) {
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (response.status === 429) throw new Error('O limite de consultas foi atingido. Tente novamente em alguns minutos.');
      if (!response.ok) throw new Error('Não foi possível consultar o serviço de rotas. Tente novamente.');
      return await response.json();
    } finally {
      window.clearTimeout(timeout);
    }
  }

  async function searchOrigins(query) {
    setPlannerExpanded(true);
    searchController?.abort();
    const controller = new AbortController();
    searchController = controller;
    setPlannerBusy(true, 'Buscando endereços…');
    try {
      const url = ROUTE_MODEL.buildAutocompleteUrl({
        query,
        apiKey: GEOAPIFY_API_KEY,
        destination: DESTINATION,
        limit: 5
      });
      const payload = await fetchWithTimeout(url, controller);
      if (searchController !== controller) return;
      renderSuggestions(ROUTE_MODEL.parseSuggestions(payload));
      if (suggestions.length) setRouteMessage('');
    } catch (error) {
      if (error?.name !== 'AbortError') {
        closeSuggestions();
        setRouteMessage(error?.message || 'Não foi possível buscar o endereço. Tente novamente.', true);
      }
    } finally {
      if (searchController === controller && !controller.signal.aborted) setPlannerBusy(false);
    }
  }

  function handleOriginInput() {
    window.clearTimeout(searchTimer);
    routeOriginState = null;
    closeSuggestions();
    const query = originInput.value.trim();
    if (query.length < 3) {
      searchController?.abort();
      setPlannerBusy(false);
      closeSuggestions();
      setRouteMessage(query ? 'Digite pelo menos 3 caracteres.' : '');
      setPlannerExpanded(Boolean(query));
      return;
    }
    searchTimer = window.setTimeout(() => searchOrigins(query), ROUTE_SEARCH_DELAY);
  }

  function handleOriginKeydown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePlanner();
      originInput.blur();
      return;
    }
    if (suggestionsList.hidden) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveSuggestion(activeSuggestion + (event.key === 'ArrowDown' ? 1 : -1));
      return;
    }
    if (event.key === 'Enter' && activeSuggestion >= 0) {
      event.preventDefault();
      selectOrigin(suggestions[activeSuggestion]);
    }
  }

  function removeRouteFromMap() {
    originMarker?.remove();
    originMarker = null;
    if (!map) return;
    ['loc-route-line', 'loc-route-casing'].forEach((layer) => {
      if (map.getLayer(layer)) map.removeLayer(layer);
    });
    if (map.getSource('loc-route')) map.removeSource('loc-route');
  }

  function getRouteBounds(route) {
    const bounds = new window.maplibregl.LngLatBounds();
    route.coordinates.forEach((coordinate) => bounds.extend(coordinate));
    bounds.extend(CENTER);
    return bounds;
  }

  function protectRouteFromSummary(route) {
    if (!map || !route || routeSummary.hidden) return;
    const shellRect = mapShell.getBoundingClientRect();
    const summaryRect = routeSummary.getBoundingClientRect();
    const protectedRect = {
      left: summaryRect.left - shellRect.left,
      top: summaryRect.top - shellRect.top,
      right: summaryRect.right - shellRect.left,
      bottom: summaryRect.bottom - shellRect.top
    };
    const projectedRoute = route.coordinates.map((coordinate) => map.project(coordinate));
    if (!ROUTE_MODEL.polylineIntersectsRect(projectedRoute, protectedRect, 16)) return;

    const basePadding = window.matchMedia('(max-width: 600px)').matches ? 42 : 64;
    const protectedBottom = Math.min(
      Math.max(basePadding, mapShell.clientHeight - protectedRect.top + 18),
      Math.max(basePadding, mapShell.clientHeight - basePadding - 32)
    );
    map.fitBounds(getRouteBounds(route), {
      padding: { top: basePadding, right: basePadding, bottom: protectedBottom, left: basePadding },
      maxZoom: 13,
      duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650
    });
  }

  function drawRoute(route) {
    removeRouteFromMap();
    activeRoute = route;
    map.addSource('loc-route', { type: 'geojson', data: route.feature });
    map.addLayer({
      id: 'loc-route-casing',
      type: 'line',
      source: 'loc-route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#FFFFFF', 'line-width': 8, 'line-opacity': .92 }
    });
    map.addLayer({
      id: 'loc-route-line',
      type: 'line',
      source: 'loc-route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': CONFIG.paleta.marca, 'line-width': 5, 'line-opacity': .9 }
    });
    const markerElement = createElement('span', 'loc-origin-marker');
    markerElement.setAttribute('aria-hidden', 'true');
    originMarker = new window.maplibregl.Marker({ element: markerElement, anchor: 'center' })
      .setLngLat([routeOriginState.lng, routeOriginState.lat])
      .addTo(map);
    const bounds = getRouteBounds(route);
    const mobile = window.matchMedia('(max-width: 600px)').matches;
    map.once('moveend', () => protectRouteFromSummary(route));
    map.fitBounds(bounds, {
      padding: mobile ? 42 : 64,
      maxZoom: 14,
      duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 850
    });
  }

  function updateGoogleRouteLinks() {
    const href = routeOriginState
      ? ROUTE_MODEL.buildGoogleRouteUrl(routeOriginState, DESTINATION)
      : GOOGLE_ROUTE;
    googleRouteLinks.forEach((link) => { link.href = href; });
  }

  async function traceRoute() {
    if (!routeOriginState || !mapReady) return;
    routeController?.abort();
    const controller = new AbortController();
    routeController = controller;
    setPlannerBusy(true, 'Calculando a melhor rota de carro…');
    try {
      const url = ROUTE_MODEL.buildRoutingUrl({
        origin: routeOriginState,
        destination: DESTINATION,
        apiKey: GEOAPIFY_API_KEY
      });
      const payload = await fetchWithTimeout(url, controller);
      if (routeController !== controller) return;
      const route = ROUTE_MODEL.parseRoute(payload);
      routeOrigin.textContent = routeOriginState.label;
      routeDistance.textContent = ROUTE_MODEL.formatDistance(route.distanceMeters);
      routeDuration.textContent = ROUTE_MODEL.formatDuration(route.durationSeconds);
      routeSummary.hidden = false;
      drawRoute(route);
      updateGoogleRouteLinks();
      setRouteMessage('');
    } catch (error) {
      if (error?.name !== 'AbortError') {
        setPlannerExpanded(true);
        setRouteMessage(error?.message || 'Não foi possível traçar a rota. Tente novamente.', true);
      }
    } finally {
      if (routeController === controller && !controller.signal.aborted) setPlannerBusy(false);
    }
  }

  function clearRoute() {
    searchController?.abort();
    routeController?.abort();
    window.clearTimeout(searchTimer);
    removeRouteFromMap();
    activeRoute = null;
    routeOriginState = null;
    originInput.value = '';
    setPlannerBusy(false);
    routeSummary.hidden = true;
    closeSuggestions();
    closePlanner();
    updateGoogleRouteLinks();
    setRouteMessage('');
    if (mapReady) map.jumpTo({ center: CENTER, zoom: getInitialZoom() });
  }

  function setupRoutePlanner() {
    if (!planner || !ROUTE_MODEL?.hasApiKey(GEOAPIFY_API_KEY)) {
      if (planner) planner.hidden = true;
      return;
    }
    planner.hidden = false;
    originInput.addEventListener('input', handleOriginInput);
    originInput.addEventListener('keydown', handleOriginKeydown);
    originInput.addEventListener('focus', () => {
      settleOverlayAfterKeyboard();
      if (suggestions.length) {
        setPlannerExpanded(true);
        suggestionsList.hidden = false;
        originInput.setAttribute('aria-expanded', 'true');
      }
    });
    originInput.addEventListener('blur', settleOverlayAfterKeyboard);
    clearRouteButton.addEventListener('click', clearRoute);
    document.addEventListener('pointerdown', (event) => {
      if (!planner.contains(event.target)) closePlanner();
    });
  }

  async function initializeMap() {
    try {
      await loadMapLibreAssets();
      const maplibregl = window.maplibregl;
      if (!hasMapLibreAPI() || (typeof maplibregl.supported === 'function' && !maplibregl.supported())) {
        showFallback('MapLibre ou WebGL indisponível');
        return;
      }
      let ready = false;
      map = new maplibregl.Map({
        container: mapContainer,
        style: MAP_STYLE,
        center: [CONFIG.local.lng, CONFIG.local.lat],
        zoom: getInitialZoom(),
        minZoom: CONFIG.minZoom,
        maxZoom: CONFIG.maxZoom,
        cooperativeGestures: false,
        scrollZoom: true,
        pitchWithRotate: false,
        dragRotate: false,
        touchPitch: false,
        attributionControl: { compact: true }
      });
      if (map.touchZoomRotate?.disableRotation) map.touchZoomRotate.disableRotation();
      if (map.keyboard?.disableRotation) map.keyboard.disableRotation();
      map.addControl(new maplibregl.ScaleControl({ maxWidth: 90, unit: 'metric' }), 'bottom-right');
      createMarker(maplibregl);
      createMapControls();
      setMobileMapInteraction(false);
      const syncMobileMapInteraction = () => setMobileMapInteraction(overlayMode);
      if (mobileMapViewport.addEventListener) mobileMapViewport.addEventListener('change', syncMobileMapInteraction);
      else mobileMapViewport.addListener(syncMobileMapInteraction);
      watchSize();
      map.once('style.load', () => {
        aplicarEstilo(map);
      });
      const markReady = () => {
        if (ready) return;
        ready = true;
        mapReady = true;
        window.clearTimeout(initialLoadTimer);
        mapShell.classList.add('loc-map-is-ready');
        clearLoading();
        map.resize();
        map.jumpTo({ center: CENTER, zoom: getInitialZoom() });
        setupCompactAttribution();
      };
      map.once('load', markReady);
      map.on('error', (event) => {
        const message = String(event?.error?.message || 'Erro de renderização do mapa');
        if (!ready && /webgl|failed to initialize|context creation/i.test(message)) {
          showFallback(message);
          return;
        }
        console.warn('Aviso do mapa:', message);
      });
      initialLoadTimer = window.setTimeout(() => {
        if (!ready) showFallback('O mapa não concluiu o carregamento inicial');
      }, 12000);
    } catch (error) {
      showFallback(error?.message || 'Falha ao carregar o mapa');
    }
  }

  function activate() {
    if (activated) return;
    activated = true;
    loadWeather();
    initializeMap();
  }

  setupDirectionsModal();
  setupRoutePlanner();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      activate();
    }, { rootMargin: '200px 0px' });
    observer.observe(section);
  } else {
    activate();
  }
})();
