
// ── CONFIG ──
const API_KEY = '5b807da286b48453b063cc5872ef876e'; // Demo key
const BASE = 'https://api.openweathermap.org/data/2.5/weather';

let unit = 'C';
let currentData = null;
let history = JSON.parse(localStorage.getItem('nexus-history') || '[]');

// ── BACKGROUND CANVAS ──
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const particles = [];
const PARTICLE_COUNT = 120;

for (let i = 0; i < PARTICLE_COUNT; i++) {
  particles.push({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.8 + 0.3,
    vx: (Math.random() - 0.5) * 0.25,
    vy: (Math.random() - 0.5) * 0.25,
    alpha: Math.random() * 0.6 + 0.1,
    color: Math.random() > 0.5 ? '0,245,255' : '123,47,255',
  });
}

function animBg() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // deep space gradient
  const grd = ctx.createRadialGradient(canvas.width/2, canvas.height/2, 0, canvas.width/2, canvas.height/2, canvas.width);
  grd.addColorStop(0, 'rgba(2,12,40,1)');
  grd.addColorStop(1, 'rgba(2,5,18,1)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // connections
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
    ctx.fill();

    for (let j = i + 1; j < particles.length; j++) {
      const p2 = particles[j];
      const dx = p.x - p2.x;
      const dy = p.y - p2.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 120) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(0,245,255,${(1 - dist/120) * 0.06})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(animBg);
}

animBg();

// ── WEATHER EFFECTS ──
const wLayer = document.getElementById('weather-layer');

function clearWeatherEffects() {
  wLayer.innerHTML = '';
}

function makeRain() {
  clearWeatherEffects();
  for (let i = 0; i < 120; i++) {
    const d = document.createElement('div');
    d.className = 'rain-drop';
    const h = Math.random() * 80 + 30;
    d.style.cssText = `left:${Math.random()*100}%;height:${h}px;animation-duration:${Math.random()*0.5+0.4}s;animation-delay:${Math.random()*2}s;opacity:${Math.random()*0.5+0.3};`;
    wLayer.appendChild(d);
  }
}

function makeSnow() {
  clearWeatherEffects();
  for (let i = 0; i < 80; i++) {
    const d = document.createElement('div');
    d.className = 'snow-flake';
    const s = Math.random()*5+2;
    d.style.cssText = `left:${Math.random()*100}%;width:${s}px;height:${s}px;animation-duration:${Math.random()*4+4}s;animation-delay:${Math.random()*5}s;opacity:${Math.random()*0.6+0.3};`;
    wLayer.appendChild(d);
  }
}

function makeStorm() {
  makeRain();
  const l = document.createElement('div');
  l.className = 'lightning';
  wLayer.appendChild(l);
}

function makeSun() {
  clearWeatherEffects();
  for (let i = 0; i < 30; i++) {
    const d = document.createElement('div');
    d.className = 'sun-particle';
    const s = Math.random()*4+1;
    d.style.cssText = `left:${Math.random()*100}%;width:${s}px;height:${s}px;animation-duration:${Math.random()*8+6}s;animation-delay:${Math.random()*8}s;`;
    wLayer.appendChild(d);
  }
}

function makeFog() {
  clearWeatherEffects();
  for (let i = 0; i < 4; i++) {
    const d = document.createElement('div');
    d.className = 'fog-layer';
    d.style.animationDelay = `${i * 2}s`;
    wLayer.appendChild(d);
  }
}

function applyWeatherEffect(id, night) {
  if (id >= 200 && id < 300) makeStorm();
  else if (id >= 300 && id < 600) makeRain();
  else if (id >= 600 && id < 700) makeSnow();
  else if (id >= 700 && id < 800) makeFog();
  else if (id === 800 && !night) makeSun();
  else clearWeatherEffects();
}

// ── ICON MAP ──
// isNight: true se o timestamp UTC atual está fora do intervalo [sunrise, sunset] da localização
function isNightTime(data) {
  const nowUtc = Math.floor(Date.now() / 1000); // Unix UTC atual
  // sunrise e sunset da API já estão em UTC
  return nowUtc < data.sys.sunrise || nowUtc > data.sys.sunset;
}

function getIcon(id, night) {
  if (id >= 200 && id < 300) return '⛈';
  if (id >= 300 && id < 400) return night ? '🌧' : '🌦';
  if (id >= 500 && id < 600) return '🌧';
  if (id >= 600 && id < 700) return '❄';
  if (id >= 700 && id < 800) return '🌫';
  if (id === 800) return night ? '🌙' : '☀';
  if (id >= 801 && id <= 802) return night ? '🌙' : '⛅';
  return '☁';
}

// ── WIND DIRECTION ──
function windDir(deg) {
  const dirs = ['N','NE','L','SE','S','SO','O','NO'];
  return dirs[Math.round(deg/45) % 8];
}

// ── TIME FORMAT ──
function formatTime(unix, offset) {
  const d = new Date((unix + offset) * 1000);
  return d.toUTCString().slice(17,22);
}

function formatLocalTime(offset) {
  const d = new Date();
  const utc = d.getTime() + d.getTimezoneOffset()*60000;
  const local = new Date(utc + offset*1000);
  return local.toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit', second:'2-digit'});
}

// ── DEW POINT APPROX ──
function dewPoint(t, h) {
  return (t - ((100-h)/5)).toFixed(1);
}

// ── UNIT TOGGLE ──
function setUnit(u) {
  unit = u;
  document.getElementById('btn-c').classList.toggle('active', u==='C');
  document.getElementById('btn-f').classList.toggle('active', u==='F');
  if (currentData) displayWeather(currentData);
}

function toF(c) { return (c*9/5+32).toFixed(1); }
function displayTemp(c) { return unit==='C' ? Math.round(c) : Math.round(toF(c)); }
function unitLabel() { return unit==='C' ? '°C' : '°F'; }

// ── HISTORY ──
function renderHistory() {
  const container = document.getElementById('history-pills');
  container.innerHTML = '';
  history.slice(-6).reverse().forEach(city => {
    const pill = document.createElement('div');
    pill.className = 'history-pill';
    pill.textContent = city;
    pill.onclick = () => { document.getElementById('search-input').value = city; fetchWeather(); };
    container.appendChild(pill);
  });
}

function addHistory(city) {
  history = history.filter(c => c.toLowerCase() !== city.toLowerCase());
  history.push(city);
  if (history.length > 10) history.shift();
  localStorage.setItem('nexus-history', JSON.stringify(history));
  renderHistory();
}

renderHistory();

// ── NOTIFICATION ──
function showNotif(msg, duration=3000) {
  const n = document.getElementById('notif');
  n.textContent = msg;
  n.classList.add('show');
  setTimeout(() => n.classList.remove('show'), duration);
}

// ── GEO ──
function getGeoLocation() {
  if (!navigator.geolocation) return showNotif('⚠ Geolocalização não disponível');
  showNotif('⊕ Detectando coordenadas...');
  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude: lat, longitude: lon } = pos.coords;
    fetchWeatherByCoords(lat, lon);
  }, () => showNotif('⚠ Permissão negada'));
}

async function fetchWeatherByCoords(lat, lon) {
  showLoader();
  try {
    const url = `${BASE}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=pt`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Dados não encontrados');
    const data = await res.json();
    hideLoader();
    displayWeather(data);
    addHistory(data.name);
  } catch(e) {
    showError('⚠ FALHA NA VARREDURA: ' + e.message.toUpperCase());
  }
}

// ── MAIN FETCH ──
async function fetchWeather() {
  const q = document.getElementById('search-input').value.trim();
  if (!q) return showNotif('⚠ Insira uma localização');
  showLoader();

  try {
    const url = `${BASE}?q=${encodeURIComponent(q)}&appid=${API_KEY}&units=metric&lang=pt`;
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 404) throw new Error('Localização não encontrada no banco de dados');
      throw new Error('Erro de comunicação com servidor');
    }
    const data = await res.json();
    hideLoader();
    displayWeather(data);
    addHistory(data.name);
  } catch(e) {
    showError('⚠ FALHA NA VARREDURA: ' + e.message.toUpperCase());
  }
}

// ── DISPLAY ──
function displayWeather(data) {
  currentData = data;
  hideError();

  const temp = displayTemp(data.main.temp);
  const feels = displayTemp(data.main.feels_like);
  const ul = unitLabel();
  const dew = dewPoint(data.main.temp, data.main.humidity);
  const dewDisp = unit==='C' ? dew : toF(dew);
  const vis = data.visibility ? (data.visibility/1000).toFixed(1)+'km' : 'N/D';
  const windSpeed = (data.wind.speed * 3.6).toFixed(1); // km/h

  document.getElementById('r-city').textContent = data.name;
  document.getElementById('r-country').textContent = `${data.sys.country} · LAT ${data.coord.lat.toFixed(2)}° · LON ${data.coord.lon.toFixed(2)}°`;
  document.getElementById('r-time').textContent = `// HORA LOCAL: ${formatLocalTime(data.timezone)}`;
  document.getElementById('r-temp').textContent = temp;
  document.getElementById('r-unit-sup').textContent = ul;
  document.getElementById('r-condition').textContent = data.weather[0].description;
  document.getElementById('r-feels').textContent = `SENSAÇÃO TÉRMICA: ${feels}${ul}`;
  const night = isNightTime(data);
  document.getElementById('r-icon').textContent = getIcon(data.weather[0].id, night);
  document.getElementById('r-humidity').textContent = data.main.humidity + '%';
  document.getElementById('r-wind').textContent = windSpeed + ' km/h';
  document.getElementById('r-wind-dir').textContent = 'Direção: ' + windDir(data.wind.deg || 0);
  document.getElementById('r-pressure').textContent = data.main.pressure;
  document.getElementById('r-visibility').textContent = vis;
  document.getElementById('r-clouds').textContent = data.clouds.all + '%';
  document.getElementById('r-dew').textContent = Math.round(dewDisp) + ul;
  document.getElementById('r-sunrise').textContent = formatTime(data.sys.sunrise, data.timezone);
  document.getElementById('r-sunset').textContent = formatTime(data.sys.sunset, data.timezone);

  // Map
  const lat = data.coord.lat;
  const lon = data.coord.lon;
  document.getElementById('map-frame').src =
    `https://www.openstreetmap.org/export/embed.html?bbox=${lon-0.5},${lat-0.5},${lon+0.5},${lat+0.5}&layer=mapnik&marker=${lat},${lon}`;

  applyWeatherEffect(data.weather[0].id, night);

  document.getElementById('result').classList.add('active');
}

// ── LOADER/ERROR ──
function showLoader() {
  document.getElementById('loader').classList.add('active');
  document.getElementById('result').classList.remove('active');
  hideError();
}

function hideLoader() {
  document.getElementById('loader').classList.remove('active');
}

function showError(msg) {
  hideLoader();
  document.getElementById('result').classList.remove('active');
  const e = document.getElementById('error-msg');
  e.textContent = msg;
  e.classList.add('active');
}

function hideError() {
  document.getElementById('error-msg').classList.remove('active');
}

// ── LOCAL TIME TICK ──
setInterval(() => {
  if (currentData) {
    document.getElementById('r-time').textContent = `// HORA LOCAL: ${formatLocalTime(currentData.timezone)}`;
  }
}, 1000);

// ── ENTER KEY ──
document.getElementById('search-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') fetchWeather();
});
