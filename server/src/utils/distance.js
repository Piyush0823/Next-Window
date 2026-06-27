/**
 * Calculates the distance in kilometers between two lat/lng points using
 * the Haversine formula. This replaces the PostGIS ST_DWithin queries from
 * the original Postgres version — simpler, no special DB extension needed,
 * and plenty accurate for "is this neighborhood nearby" checks.
 */
function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

module.exports = { distanceKm };
