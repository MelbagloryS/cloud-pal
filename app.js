// Cloud Pal: city search -> coordinates (Geocoding API) -> current weather + 5-day forecast
const API_KEY = 'f468221dbbc86de340e21854834c63f3';
const BASE = 'https://api.openweathermap.org';
const $ = id => document.getElementById(id);

// ---- last 5 searches (saved in the browser) ----
function loadHistory() {
  try { return JSON.parse(localStorage.getItem('cloudpal-history')) || []; }
  catch { return []; }
}
function saveHistory(city) {
  const list = [city, ...loadHistory().filter(c => c.toLowerCase() !== city.toLowerCase())].slice(0, 5);
  try { localStorage.setItem('cloudpal-history', JSON.stringify(list)); } catch {}
  showHistory();
}
function showHistory() {
  const list = loadHistory();
  $('recent').hidden = list.length === 0;
  $('chips').replaceChildren(...list.map(city => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = city;
    b.addEventListener('click', () => { $('city').value = city; searchCity(city); });
    return b;
  }));
}

// ---- helpers ----
async function getJson(url) {
  const res = await fetch(url);
  if (res.status === 401) throw new Error('bad-key');
  if (!res.ok) throw new Error('http-' + res.status);
  return res.json();
}
function moodOf(id) {          // weather id -> mascot mood
  if (id >= 200 && id < 300) return 'storm';
  if (id >= 300 && id < 600) return 'rain';
  if (id >= 600 && id < 700) return 'snow';
  if (id === 800) return 'clear';
  return 'cloudy';
}
const EMOJI = { storm: '⛈️', rain: '🌧️', snow: '❄️', clear: '☀️', cloudy: '☁️' };

// ---- the main search ----
async function searchCity(name) {
  $('msg').textContent = '';
  try {
    const q = encodeURIComponent(name);
    const geo = await getJson(`${BASE}/geo/1.0/direct?q=${q}&limit=1&appid=${API_KEY}`);
    if (geo.length === 0) {                       // wrong city name
      $('result').hidden = true;
      $('msg').textContent = `Oops! I could not find a city called "${name}". Check the spelling and try again.`;
      return;
    }
    const { lat, lon, name: cityName, country } = geo[0];
    const common = `lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
    const [now, fc] = await Promise.all([
      getJson(`${BASE}/data/2.5/weather?${common}`),
      getJson(`${BASE}/data/2.5/forecast?${common}`)
    ]);
    showNow(now, cityName, country);
    showDays(fc.list);
    $('result').hidden = false;
    saveHistory(cityName);
  } catch (err) {
    $('msg').textContent = err.message === 'bad-key'
      ? 'My API key is not working yet. New keys can take a couple of hours to activate.'
      : 'Something went wrong. Check your internet and try again.';
  }
}

function showNow(w, cityName, country) {
  $('place').textContent = `${cityName}, ${country}`;
  $('temp').textContent = `${Math.round(w.main.temp)}°C`;
  $('desc').textContent = w.weather[0].description;
  $('hum-val').textContent = `${w.main.humidity}%`;
  $('hum-fill').style.width = `${w.main.humidity}%`;
  $('mascot').dataset.mood = moodOf(w.weather[0].id);
}

// The forecast API gives one entry every 3 hours, so group them by day
function showDays(list) {
  const byDay = {};
  list.forEach(item => {
    const day = item.dt_txt.slice(0, 10);
    (byDay[day] = byDay[day] || []).push(item);
  });
  const html = Object.entries(byDay).slice(0, 5).map(([day, items]) => {
    const hi = Math.round(Math.max(...items.map(i => i.main.temp_max)));
    const lo = Math.round(Math.min(...items.map(i => i.main.temp_min)));
    const mid = items[Math.floor(items.length / 2)];
    const label = new Date(day + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' });
    return `<li><div class="d">${label}</div><div class="e">${EMOJI[moodOf(mid.weather[0].id)]}</div><div class="t">${hi}° / ${lo}°</div></li>`;
  }).join('');
  $('days').innerHTML = html;
}

$('search').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('city').value.trim();
  if (name) searchCity(name);
});
showHistory();