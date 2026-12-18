(function attachAvailabilityCore(global) {
  const catalog = typeof module !== 'undefined' && module.exports ? require('../js/chalet-data.js') : global.ChaletCatalog;
  const dayMs = 86400000;
  const isoDay = value => Date.UTC(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)));
  const fromDay = day => new Date(day).toISOString().slice(0, 10);
  function validDate(value) {
    return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(isoDay(value)) && fromDay(isoDay(value)) === value;
  }
  function addDays(value, count) { return fromDay(isoDay(value) + count * dayMs); }
  function conflicts(periods, start, end) { return periods.some(period => start < period.end && period.start < end); }
  function nights(periods, from, to) {
    const occupied = new Set();
    for (const period of periods) for (let date = period.start < from ? from : period.start; date < period.end && date < to; date = addDays(date, 1)) occupied.add(date);
    return [...occupied].sort();
  }
  function allocate(chalets, state) {
    const slots = chalets.map(chalet => ({ id: chalet.key, nome: chalet.name, capacidade: chalet.capacity, adults: 0, children: 0, babies: 0, pets: 0, hospedesSugeridos: 0 }));
    const capable = state.adults >= slots.length;
    if (capable) slots.forEach(slot => { slot.adults = 1; slot.hospedesSugeridos = 1; });
    let adults = state.adults - (capable ? slots.length : 0);
    let children = state.children;
    for (let index = 0; index < slots.length; index++) {
      const room = slots[index].capacidade - slots[index].hospedesSugeridos;
      const adultCount = Math.min(room, adults); slots[index].adults += adultCount; adults -= adultCount;
      const childCount = Math.min(room - adultCount, children); slots[index].children += childCount; children -= childCount;
      slots[index].hospedesSugeridos += adultCount + childCount;
    }
    if (adults || children) return null;
    let babies = state.babies, pets = state.pets;
    for (let index = 0; index < slots.length; index++) {
      const petCount = Math.min(chalets[index].petCapacity, pets); slots[index].pets = petCount; pets -= petCount;
      const babyCount = index === 0 ? babies : 0; slots[index].babies = babyCount; babies -= babyCount;
    }
    return pets ? null : { slots, directBooking: capable };
  }
  function subsets(items, size, start = 0, prefix = [], result = []) {
    if (prefix.length === size) { result.push(prefix); return result; }
    for (let index = start; index < items.length; index++) subsets(items, size, index + 1, [...prefix, items[index]], result);
    return result;
  }
  function search(chalets, state, snapshots) {
    const guests = state.adults + state.children;
    const available = [], unknown = [], occupied = [];
    let stale = false, missing = false;
    for (const chalet of chalets) {
      const snapshot = snapshots[chalet.key];
      if (!snapshot || snapshot.status !== 'fresh' || !Array.isArray(snapshot.periods)) {
        if (snapshot?.status === 'stale') stale = true;
        else missing = true;
        unknown.push(chalet.key);
        continue;
      }
      if (conflicts(snapshot.periods, state.checkin, state.checkout)) occupied.push(chalet.key);
      else if (!chalet.minStay || (isoDay(state.checkout) - isoDay(state.checkin)) / dayMs >= chalet.minStay) available.push(chalet);
    }
    const freshness = missing ? 'unknown' : stale ? 'stale' : 'fresh';
    // Opções que acomodam o grupo: chalés sozinhos e combinações mínimas de 2 ou 3.
    const nightly = list => list.every(chalet => Number.isFinite(chalet.referenceNightly)) ? list.reduce((sum, chalet) => sum + chalet.referenceNightly, 0) : null;
    const link = rooms => catalog.buildBookingEngineUrl({ checkin: state.checkin, checkout: state.checkout, adults: state.adults, children: state.children, rooms });
    const options = available.filter(chalet => chalet.capacity >= guests && chalet.petCapacity >= state.pets).map(chalet => ({
      subset: [chalet], capacity: chalet.capacity, nightly: nightly([chalet]), allocation: allocate([chalet], state)
    }));
    const cheapestSingle = Math.min(...options.map(option => option.nightly ?? Infinity));
    const combos = [];
    for (const size of [2, 3]) for (const subset of subsets(available, size)) {
      const capacity = subset.reduce((sum, chalet) => sum + chalet.capacity, 0);
      const petCapacity = subset.reduce((sum, chalet) => sum + chalet.petCapacity, 0);
      if (capacity < guests || petCapacity < state.pets) continue;
      if (subset.some(chalet => capacity - chalet.capacity >= guests && petCapacity - chalet.petCapacity >= state.pets)) continue;
      const allocation = allocate(subset, state); if (!allocation) continue;
      const price = nightly(subset);
      // Com chalé único disponível, a combinação só entra se sair comprovadamente mais barata.
      if (options.length && !(price !== null && Number.isFinite(cheapestSingle) && price < cheapestSingle)) continue;
      combos.push({ subset, capacity, nightly: price, allocation });
    }
    // Por que a combinação aparece: grupo grande demais, animais demais ou preço menor.
    const largest = Math.max(0, ...available.map(chalet => chalet.capacity));
    const why = options.length ? 'price' : guests > largest ? 'capacity' : 'pets';
    const order = list => list.map(chalet => chalets.indexOf(chalet)).join(',');
    const byValue = (a, b) => (a.nightly ?? Infinity) - (b.nightly ?? Infinity) || a.subset.length - b.subset.length
      || a.capacity - b.capacity || order(a.subset).localeCompare(order(b.subset));
    combos.sort(byValue);
    const results = [...options, ...combos.slice(0, 3)].sort(byValue).map(option => {
      const single = option.subset.length === 1;
      const direct = option.allocation.directBooking;
      return {
        type: single ? 'single' : 'combo', totalCapacity: option.capacity, chalets: option.allocation.slots,
        nightlyFrom: option.nightly, bookingUrl: single || direct ? link(option.subset.length) : null,
        ...(single ? {} : { requiresAssistance: !direct, why })
      };
    });
    const totalCapacity = chalets.reduce((sum, chalet) => sum + chalet.capacity, 0);
    const reason = results.length ? undefined : unknown.length ? 'availability_unknown' : guests > totalCapacity ? 'capacity' : available.length ? 'insufficient_capacity' : 'no_availability';
    return { results, dataFreshness: freshness, unknownChalets: unknown, occupiedChalets: occupied, reason };
  }
  const api = { validDate, addDays, conflicts, nights, allocate, search };
  global.AvailabilityCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
