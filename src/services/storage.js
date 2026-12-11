const TRIP_KEY = 'smart-trip-planner:trip';

export function loadTrip() {
  try {
    return JSON.parse(localStorage.getItem(TRIP_KEY));
  } catch {
    return null;
  }
}

export function saveTrip(data) {
  localStorage.setItem(TRIP_KEY, JSON.stringify(data));
}
