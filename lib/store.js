// localStorage 기반 간단 영속 (백엔드 DB 대체)
const KEY = 'tripblocks_trips';

export function loadTrips() {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
  catch { return []; }
}
export function saveTrips(trips) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY, JSON.stringify(trips));
}
export function upsertTrip(trip) {
  const trips = loadTrips();
  const i = trips.findIndex(t => t.id === trip.id);
  if (i >= 0) trips[i] = trip; else trips.push(trip);
  saveTrips(trips);
}
export function getTrip(id) {
  return loadTrips().find(t => t.id === id);
}
export function uid(prefix='id') {
  return prefix + '_' + Math.random().toString(36).slice(2, 9);
}
