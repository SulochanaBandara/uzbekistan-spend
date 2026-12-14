// Delegation globe: shared by the delegate app and the impact dashboard.
import createGlobe from './vendor/cobe.js';

export const TASHKENT = [41.30, 69.24];
export const CITY_COORDS = {
  'Tashkent': [41.30, 69.24], 'Samarkand': [39.65, 66.96], 'Bukhara': [39.77, 64.42],
  'Khiva': [41.38, 60.36], 'Chimgan / Amirsoy': [41.55, 70.02],
};

// [English name stored in the database, ISO code, latitude, longitude]
export const COUNTRIES = [
  ['Sri Lanka','LK',7.9,80.7],['India','IN',21.0,78.0],['Pakistan','PK',30.0,70.0],['Bangladesh','BD',23.7,90.4],
  ['Nepal','NP',28.2,84.1],['Bhutan','BT',27.5,90.4],['Maldives','MV',3.2,73.2],['Malaysia','MY',4.2,102.0],
  ['Singapore','SG',1.35,103.8],['Indonesia','ID',-2.5,118.0],['Thailand','TH',15.9,100.9],['Vietnam','VN',14.1,108.3],
  ['Cambodia','KH',12.6,104.9],['Laos','LA',19.9,102.5],['Philippines','PH',12.9,121.8],['Myanmar','MM',21.9,95.9],
  ['Brunei','BN',4.5,114.7],['Timor-Leste','TL',-8.9,125.7],['China','CN',35.9,104.2],['Hong Kong','HK',22.3,114.2],
  ['Macau','MO',22.2,113.5],['Taiwan','TW',23.7,121.0],['Mongolia','MN',46.9,103.8],['Japan','JP',36.2,138.3],
  ['South Korea','KR',35.9,127.8],['Kazakhstan','KZ',48.0,66.9],['Kyrgyzstan','KG',41.2,74.8],['Tajikistan','TJ',38.9,71.3],
  ['Turkmenistan','TM',38.97,59.6],['Azerbaijan','AZ',40.1,47.6],['Georgia','GE',42.3,43.4],['Armenia','AM',40.1,45.0],
  ['Türkiye','TR',38.96,35.2],['United Arab Emirates','AE',23.4,53.8],['Saudi Arabia','SA',23.9,45.1],['Qatar','QA',25.4,51.2],
  ['Oman','OM',21.5,55.9],['Bahrain','BH',26.0,50.6],['Kuwait','KW',29.3,47.5],['Jordan','JO',30.6,36.2],
  ['Iran','IR',32.4,53.7],['Egypt','EG',26.8,30.8],['Morocco','MA',31.8,-7.1],['Nigeria','NG',9.1,8.7],
  ['Ghana','GH',7.9,-1.0],['Kenya','KE',-0.02,37.9],['Uganda','UG',1.4,32.3],['Tanzania','TZ',-6.4,34.9],
  ['Ethiopia','ET',9.1,40.5],['South Africa','ZA',-30.6,22.9],['Zimbabwe','ZW',-19.0,29.2],['Australia','AU',-25.3,133.8],
  ['New Zealand','NZ',-40.9,174.9],['United Kingdom','GB',55.4,-3.4],['Ireland','IE',53.4,-8.2],['Germany','DE',51.2,10.5],
  ['France','FR',46.2,2.2],['Netherlands','NL',52.1,5.3],['Italy','IT',41.9,12.6],['Spain','ES',40.5,-3.7],
  ['Poland','PL',51.9,19.1],['Romania','RO',45.9,24.97],['Bulgaria','BG',42.7,25.5],['Lithuania','LT',55.2,23.9],
  ['Ukraine','UA',48.4,31.2],['Russia','RU',61.5,105.3],['United States','US',37.1,-95.7],['Canada','CA',56.1,-106.3],
  ['Mexico','MX',23.6,-102.6],['Brazil','BR',-14.2,-51.9],['Argentina','AR',-38.4,-63.6],['Chile','CL',-35.7,-71.5],
  ['Colombia','CO',4.6,-74.3],['Peru','PE',-9.2,-75.0],
];
export const COUNTRY_BY_NAME = Object.fromEntries(COUNTRIES.map(c => [c[0], c]));

const toAngles = (lat, lon) => [Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2), (lat * Math.PI) / 180];
const TAU = Math.PI * 2;

export function supportsWebGL() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))) } catch (e) { return false }
}

export function mountGlobe(canvas, opts = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const small = Math.min(innerWidth, innerHeight) < 700;
  let width = canvas.offsetWidth || 400;
  let [phi, theta] = toAngles(opts.focus ? opts.focus[0] : 30, opts.focus ? opts.focus[1] : 69.24);
  theta = Math.max(-0.6, Math.min(0.9, theta * 0.8));
  let target = null, drag = null, dragVel = 0, t0 = performance.now();
  let pulse = 0, spinning = !reduce && opts.spin !== false;
  let markers = (opts.markers || []).slice();
  let highlight = null;

  const globe = createGlobe(canvas, {
    devicePixelRatio: dpr, width: width * dpr, height: width * dpr,
    phi, theta, dark: 1, diffuse: 1.25, scale: opts.scale || 1, offset: opts.offset || [0, 0],
    mapSamples: small ? 12000 : 20000, mapBrightness: 5.2, mapBaseBrightness: 0.02,
    baseColor: [0.09, 0.27, 0.30], markerColor: [0.85, 0.64, 0.25], glowColor: [0.08, 0.36, 0.38],
    markers: [], opacity: 0.92,
    onRender(state) {
      const now = performance.now();
      if (drag === null) {
        if (target) {
          let d = target[0] - phi; d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI;
          phi += d * 0.06; theta += (target[1] - theta) * 0.06;
          if (Math.abs(d) < 0.002 && Math.abs(target[1] - theta) < 0.002) { target = null; if (opts.resumeSpin !== false) setTimeout(() => { if (!target && !drag) spinning = !reduce }, 4000) }
        } else if (Math.abs(dragVel) > 0.0001) { phi += dragVel; dragVel *= 0.94 }
        else if (spinning) phi += 0.0022;
      }
      state.phi = phi; state.theta = theta;
      // Tashkent beats like a beacon; a fresh pulse makes it swell once.
      const beat = 0.5 + 0.5 * Math.sin((now - t0) / 380);
      pulse = Math.max(0, pulse - 0.012);
      const tk = { location: TASHKENT, size: 0.07 + beat * 0.035 + pulse * 0.12 };
      const hl = highlight ? [{ location: highlight, size: 0.09 + beat * 0.02 }] : [];
      state.markers = markers.concat(hl, [tk]);
      if (canvas.offsetWidth && canvas.offsetWidth !== width) { width = canvas.offsetWidth; state.width = width * dpr; state.height = width * dpr }
    },
  });
  requestAnimationFrame(() => { canvas.style.opacity = 1 });

  // Drag to spin, without blocking vertical page scroll on phones.
  let lastX = 0;
  canvas.addEventListener('pointerdown', e => { drag = e.clientX; lastX = e.clientX; target = null; spinning = false; canvas.setPointerCapture(e.pointerId) });
  canvas.addEventListener('pointermove', e => { if (drag === null) return; const dx = e.clientX - lastX; lastX = e.clientX; phi += dx / 180; dragVel = dx / 180 });
  const end = () => { drag = null; setTimeout(() => { if (!target && drag === null) spinning = !reduce }, 3500) };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  // Stop drawing while the globe is off screen, to save battery.
  if ('IntersectionObserver' in window && globe.toggle) new IntersectionObserver(es => es.forEach(en => globe.toggle(en.isIntersecting))).observe(canvas);

  return {
    focus(lat, lon) { const [p, t] = toAngles(lat, lon); target = [p, Math.max(-0.6, Math.min(0.9, t * 0.8))]; spinning = false },
    highlight(lat, lon) { highlight = lat == null ? null : [lat, lon] },
    setMarkers(list) { markers = list.slice() },
    pulse() { pulse = 1 },
    destroy() { globe.destroy() },
  };
}
