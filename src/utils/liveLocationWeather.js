const LIVE_LOCATION_STORAGE_KEY = 'plant_doctor_live_location';
const GEO_TIMEOUT_MS = 10000;
const API_TIMEOUT_MS = 8000;

/**
 * Formats decimal latitude and longitude as clean GPS coordinates
 * e.g. "16.7014° N, 76.8432° E".
 */
export function formatGpsCoords(lat, lon) {
  if (typeof lat !== 'number' || typeof lon !== 'number' || Number.isNaN(lat) || Number.isNaN(lon)) {
    return '';
  }
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lon).toFixed(4)}° ${lonDir}`;
}

/**
 * Reads cached GPS coordinates, localized place names, and weather from localStorage.
 */
export function getCachedLocationData() {
  try {
    const raw = localStorage.getItem(LIVE_LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.lat !== 'number' || typeof parsed?.lon !== 'number') {
      return null;
    }
    return {
      lat: parsed.lat,
      lon: parsed.lon,
      places: parsed.places && typeof parsed.places === 'object' ? parsed.places : {},
      weather: parsed.weather && typeof parsed.weather === 'object' ? parsed.weather : null,
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return null;
  }
}

/**
 * Persists live GPS coordinates, localized places, and weather to localStorage.
 */
export function saveCachedLocationData(data) {
  try {
    if (!data || typeof data.lat !== 'number' || typeof data.lon !== 'number') return;
    localStorage.setItem(
      LIVE_LOCATION_STORAGE_KEY,
      JSON.stringify({
        lat: data.lat,
        lon: data.lon,
        places: data.places || {},
        weather: data.weather || null,
        updatedAt: data.updatedAt || Date.now(),
      })
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/**
 * Wraps browser/Capacitor Geolocation API with a promise and 10s high-accuracy timeout.
 */
export function detectCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation unavailable'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      (error) => {
        reject(error || new Error('Location permission denied'));
      },
      {
        enableHighAccuracy: true,
        timeout: GEO_TIMEOUT_MS,
        maximumAge: 60000,
      }
    );
  });
}

async function fetchJsonWithTimeout(url, timeoutMs = API_TIMEOUT_MS) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timerId);
  }
}

/**
 * Reverse-geocodes coordinates using BigDataCloud's free client endpoint in the requested language.
 */
export async function fetchReverseGeocode(lat, lon, lang = 'en') {
  const normalizedLang = lang === 'kn' || lang === 'hi' ? lang : 'en';
  const url =
    `https://api.bigdatacloud.net/data/reverse-geocode-client` +
    `?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&localityLanguage=${encodeURIComponent(normalizedLang)}`;

  const data = await fetchJsonWithTimeout(url);
  const locality = (data.city || data.locality || data.principalSubdivision || '').trim();
  const subdivision = (data.principalSubdivision || data.countryName || '').trim();

  let fullLocation = locality;
  if (subdivision && subdivision.toLowerCase() !== locality.toLowerCase()) {
    fullLocation = locality ? `${locality}, ${subdivision}` : subdivision;
  }

  return {
    locality,
    subdivision,
    fullLocation,
  };
}

/**
 * Fetches live temperature, relative humidity, and wind speed from Open-Meteo (free, no key).
 */
export async function fetchOpenMeteoWeather(lat, lon) {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;

  const data = await fetchJsonWithTimeout(url);
  const current = data?.current || {};

  const tempC = typeof current.temperature_2m === 'number' ? Math.round(current.temperature_2m) : null;
  const humidity =
    typeof current.relative_humidity_2m === 'number' ? Math.round(current.relative_humidity_2m) : null;
  const windKmh = typeof current.wind_speed_10m === 'number' ? Math.round(current.wind_speed_10m) : null;

  return {
    tempC,
    humidity,
    windKmh,
    updatedAt: Date.now(),
  };
}
