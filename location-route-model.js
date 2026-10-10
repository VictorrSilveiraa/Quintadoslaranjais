(function locationRouteModelFactory(globalScope, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (globalScope) globalScope.QuintaLocationRouteModel = model;
})(typeof window !== 'undefined' ? window : globalThis, function createLocationRouteModel() {
  const AUTOCOMPLETE_ENDPOINT = 'https://api.geoapify.com/v1/geocode/autocomplete';
  const ROUTING_ENDPOINT = 'https://api.geoapify.com/v1/routing';

  function hasApiKey(value) {
    const key = String(value || '').trim();
    return Boolean(key && !/YOUR_GEOAPIFY_API_KEY|\[PREENCHER\]/i.test(key));
  }

  function buildAutocompleteUrl({ query, apiKey, destination, limit = 5 }) {
    const url = new URL(AUTOCOMPLETE_ENDPOINT);
    url.searchParams.set('text', String(query || '').trim());
    url.searchParams.set('format', 'json');
    url.searchParams.set('lang', 'pt');
    url.searchParams.set('limit', String(limit));
    url.searchParams.set('filter', 'countrycode:br');
    url.searchParams.set('bias', `proximity:${destination.lng},${destination.lat}`);
    url.searchParams.set('apiKey', apiKey);
    return url.toString();
  }

  function buildRoutingUrl({ origin, destination, apiKey }) {
    const url = new URL(ROUTING_ENDPOINT);
    url.searchParams.set('waypoints', `${origin.lat},${origin.lng}|${destination.lat},${destination.lng}`);
    url.searchParams.set('mode', 'drive');
    url.searchParams.set('format', 'geojson');
    url.searchParams.set('apiKey', apiKey);
    return url.toString();
  }

  function parseSuggestions(payload) {
    return (Array.isArray(payload?.results) ? payload.results : [])
      .map((item, index) => {
        if (item?.lon == null || item?.lat == null) return null;
        const lng = Number(item?.lon);
        const lat = Number(item?.lat);
        if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;
        const label = item.formatted || [item.address_line1, item.address_line2].filter(Boolean).join(', ');
        if (!label) return null;
        return { id: String(item.place_id || `${lat}:${lng}:${index}`), label, lng, lat };
      })
      .filter(Boolean)
      .slice(0, 5);
  }

  function flattenCoordinates(geometry) {
    if (geometry?.type === 'LineString' && Array.isArray(geometry.coordinates)) return geometry.coordinates;
    if (geometry?.type === 'MultiLineString' && Array.isArray(geometry.coordinates)) return geometry.coordinates.flat();
    return [];
  }

  function parseRoute(payload) {
    const feature = payload?.features?.[0];
    const distanceMeters = Number(feature?.properties?.distance);
    const durationSeconds = Number(feature?.properties?.time);
    const coordinates = flattenCoordinates(feature?.geometry);
    if (!feature || !coordinates.length || !Number.isFinite(distanceMeters) || !Number.isFinite(durationSeconds)) {
      throw new Error('A rota retornada não pôde ser interpretada.');
    }
    return { feature, distanceMeters, durationSeconds, coordinates };
  }

  function formatDistance(distanceMeters) {
    if (distanceMeters < 1000) return `${Math.round(distanceMeters)} m`;
    return `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(distanceMeters / 1000)} km`;
  }

  function formatDuration(durationSeconds) {
    const totalMinutes = Math.max(1, Math.round(durationSeconds / 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (!hours) return `${minutes} min`;
    return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
  }

  function buildGoogleRouteUrl(origin, destination) {
    const url = new URL('https://www.google.com/maps/dir/');
    url.searchParams.set('api', '1');
    url.searchParams.set('origin', `${origin.lat},${origin.lng}`);
    url.searchParams.set('destination', `${destination.lat},${destination.lng}`);
    url.searchParams.set('travelmode', 'driving');
    return url.toString();
  }

  function segmentIntersectsRect(start, end, rect) {
    let startTime = 0;
    let endTime = 1;
    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    const boundaries = [
      [-deltaX, start.x - rect.left],
      [deltaX, rect.right - start.x],
      [-deltaY, start.y - rect.top],
      [deltaY, rect.bottom - start.y]
    ];

    for (const [direction, distance] of boundaries) {
      if (direction === 0) {
        if (distance < 0) return false;
        continue;
      }
      const ratio = distance / direction;
      if (direction < 0) startTime = Math.max(startTime, ratio);
      else endTime = Math.min(endTime, ratio);
      if (startTime > endTime) return false;
    }
    return true;
  }

  function polylineIntersectsRect(points, rect, padding = 0) {
    if (!Array.isArray(points) || points.length < 2 || !rect) return false;
    const protectedRect = {
      left: rect.left - padding,
      top: rect.top - padding,
      right: rect.right + padding,
      bottom: rect.bottom + padding
    };
    for (let index = 1; index < points.length; index += 1) {
      if (segmentIntersectsRect(points[index - 1], points[index], protectedRect)) return true;
    }
    return false;
  }

  return Object.freeze({
    hasApiKey,
    buildAutocompleteUrl,
    buildRoutingUrl,
    parseSuggestions,
    parseRoute,
    formatDistance,
    formatDuration,
    buildGoogleRouteUrl,
    flattenCoordinates,
    polylineIntersectsRect
  });
});
