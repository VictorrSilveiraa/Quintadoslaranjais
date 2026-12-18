// UH (place_id) de cada chalé no Hospedin. Não são segredos; só o servidor usa.
// Confira com `node scripts/hospedin-check.cjs` antes de preencher ou trocar.
// Um chalé sem UH fica com a disponibilidade "não confirmada" no site.
// Conferido em 2026-12-17 pelas categorias das UHs no Hospedin.
const placeIds = Object.freeze({
  lima: 736909,         // Chalé 05 — categoria "Laranja Lima"
  terra: 736905,        // Chalé 01 — categoria "Laranja da Terra"
  tangerina: 736908,    // Chalé 04 — categoria "Tangerina"
  'beija-flor': 736907, // Chalé 03 — categoria "Beija-Flor"
  bromelia: 736906      // Chalé 02 — categoria "Bromélia"
});

module.exports = { placeIds };
