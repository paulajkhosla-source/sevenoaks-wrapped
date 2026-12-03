// Shared by the site and scripts/prepare-data.mjs so login matching is identical.
/** Surname: strip accents, lower-case, drop spaces/hyphens/apostrophes ("O'Test-Brown" == "otestbrown"). */
export function normSurname(s) {
  return String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
/** Member number: upper-case, drop separators ("fake 1001" == "FAKE-1001"). Leading zeros are kept. */
export function normNumber(s) {
  return String(s ?? '').normalize('NFKD').toUpperCase().replace(/[^A-Z0-9]/g, '');
}
