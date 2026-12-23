// Le Bugue (Dordogne)
export const LAT = 44.9167;
export const LON = 0.925;

const pad = (n) => String(n).padStart(2, '0');

// Clé d'heure locale : "2026-12-09T14:00"
export const hourKey = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;

export const dateKey = (d) => hourKey(d).slice(0, 10);

// Prévisions + 3 jours passés (modèle) heure par heure, heure de Paris
export async function fetchMeteo() {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
    `&hourly=temperature_2m,relative_humidity_2m,precipitation,precipitation_probability,wind_speed_10m,wind_gusts_10m,weather_code` +
    `&past_days=21&forecast_days=3&timezone=Europe%2FParis&wind_speed_unit=kmh`;
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error('Météo indisponible (' + r.status + ')');
  const j = await r.json();
  const h = j.hourly;
  return h.time.map((t, i) => ({
    key: t,
    temp: h.temperature_2m[i],
    hum: h.relative_humidity_2m[i],
    rain: h.precipitation[i] ?? 0,
    prob: h.precipitation_probability[i],
    wind: h.wind_speed_10m[i],
    gust: h.wind_gusts_10m[i] ?? h.wind_speed_10m[i],
    code: h.weather_code[i],
    corrected: false,
  }));
}

// Les corrections de Rebecca écrasent les valeurs de l'API, heure par heure
export function applyCorrections(hours, corrections) {
  const map = new Map((corrections || []).map((c) => [c.hour_key, c]));
  return hours.map((h) => {
    const c = map.get(h.key);
    if (!c) return h;
    return {
      ...h,
      temp: c.temp != null ? Number(c.temp) : h.temp,
      rain: c.rain_mm != null ? Number(c.rain_mm) : h.rain,
      wind: c.wind != null ? Number(c.wind) : h.wind,
      gust: c.wind != null ? Math.max(Number(c.wind), 0) : h.gust,
      prob: c.rain_mm != null ? (Number(c.rain_mm) > 0 ? 100 : 0) : h.prob,
      corrected: true,
    };
  });
}

export function emojiMeteo(code) {
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code === 3) return '☁️';
  if (code === 45 || code === 48) return '🌫️';
  if (code >= 51 && code <= 57) return '🌦️';
  if (code >= 61 && code <= 67) return '🌧️';
  if (code >= 71 && code <= 77) return '🌨️';
  if (code >= 80 && code <= 82) return '🌦️';
  if (code === 85 || code === 86) return '🌨️';
  if (code >= 95) return '⛈️';
  return '·';
}

// "cette nuit vers 3h", "demain matin vers 6h", "après-demain soir vers 22h"…
export function quand(key, now) {
  const jour = key.slice(0, 10);
  const h = Number(key.slice(11, 13));
  const decale = (n) => dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + n));
  const moment = (hh) => (hh < 9 ? 'matin ' : hh >= 19 ? 'soir ' : '');
  if (jour === decale(0)) {
    if (now.getHours() < 7 && h < 9) return `cette nuit vers ${h}h`;
    return `${h >= 19 ? 'ce soir' : 'aujourd’hui'} vers ${h}h`;
  }
  if (jour === decale(1)) {
    if (h < 7 && now.getHours() >= 18) return `cette nuit vers ${h}h`;
    return `demain ${moment(h)}vers ${h}h`;
  }
  if (jour === decale(2)) return `après-demain ${moment(h)}vers ${h}h`;
  return `le ${key.slice(8, 10)}/${key.slice(5, 7)} vers ${h}h`;
}
