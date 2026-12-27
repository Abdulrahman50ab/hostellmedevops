export function monthlyTotal(rent: number, electricity: number, meals: number) {
  return rent + electricity + meals;
}

export function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earth = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(earth * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function travelMinutes(meters: number, mode: "walk" | "drive") {
  const speed = mode === "walk" ? 80 : 400;
  return Math.max(1, Math.round(meters / speed));
}

export function complianceScore(passed: number, total: number) {
  if (total === 0) return 0;
  return Math.round((passed / total) * 100);
}

export function cnicValid(value: string) {
  return /^\d{5}-\d{7}-\d$/.test(value);
}
