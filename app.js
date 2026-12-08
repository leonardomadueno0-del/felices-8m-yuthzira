const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- Pestañas ---------- */
$$('nav button[data-tab]').forEach(b => b.onclick = () => {
  $$('nav button[data-tab]').forEach(x => x.classList.toggle('active', x === b));
  $$('.tab').forEach(t => t.classList.toggle('active', t.id === b.dataset.tab));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (b.dataset.tab === 'carta') revelarCarta();
});

/* ---------- Lightbox ---------- */
const lb = $('#lb'), lbc = $('#lbc');
const abrir = html => { lbc.innerHTML = html; lb.classList.add('open'); };
const cerrar = () => { lb.classList.remove('open'); lbc.innerHTML = ''; };
lb.onclick = e => { if (e.target === lb || e.target.classList.contains('x')) cerrar(); };
document.onkeydown = e => { if (e.key === 'Escape') cerrar(); };

/* ---------- Videos (Cuadrícula 2 en 2) ---------- */
$('#videos').innerHTML = videos.map((v, i) => {
  const pie = [
    v.titulo ? `<strong>${v.titulo}</strong>` : '',
    v.desc ? `<small>${v.desc}</small>` : ''
  ].filter(Boolean).join('');
  return `
  <article class="card media" data-i="${i}" tabindex="0">
    <div class="thumb">
      <video src="${v.src}#t=0.5" preload="metadata" muted playsinline webkit-playsinline="true" onerror="this.remove()"></video>
    </div>
    ${pie ? `<div class="info">${pie}</div>` : ''}
  </article>`;
}).join('');
$$('#videos .media').forEach(c => {
  const abrirV = () => {
    const v = videos[c.dataset.i];
    const textoLb = [v.titulo, v.desc].filter(Boolean).join(' · ');
    abrir(`<video src="${v.src}" controls autoplay playsinline webkit-playsinline="true"></video>${textoLb ? `<p>${textoLb}</p>` : ''}`);
  };
  c.onclick = abrirV; c.onkeydown = e => e.key === 'Enter' && abrirV();
});

/* ---------- Galería ---------- */
$('#fotos').innerHTML = galeria.map((f, i) => `
  <article class="card media" data-i="${i}" tabindex="0">
    <div class="thumb">
      <img src="${f.src}" alt="${f.desc}" loading="lazy" onerror="this.remove()">
    </div>
    <div class="info"><small>${f.fecha}</small></div>
  </article>`).join('');
$$('#fotos .media').forEach(c => {
  const abrirF = () => { const f = galeria[c.dataset.i]; abrir(`<img src="${f.src}" alt="${f.desc}" onerror="this.alt='Agrega tu foto en ${f.src}'">${f.fecha ? `<p>${f.fecha}</p>` : ''}`); };
  c.onclick = abrirF; c.onkeydown = e => e.key === 'Enter' && abrirF();
});

/* ---------- 100 Razones (Modal 3D) ---------- */
const CORAZON = '<svg class="corazon" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15 1 11.5 1 7a5.5 5.5 0 0 1 11-1.5A5.5 5.5 0 0 1 23 7c0 4.5-4 8-11 14z"/></svg>';
$('#lista').innerHTML = razones.map((r, i) => `
  <div class="sobre" tabindex="0" role="button" aria-label="Abrir razón ${i + 1}" data-i="${i}">${CORAZON}<span>Razón ${i + 1}</span></div>`).join('');

const sm = $('#sm'), env = $('#env');
let activo = null, ocupado = false;

function posicionar(card) {
  const r = card.getBoundingClientRect();
  const w = Math.min(innerWidth * .88, 420);
  env.style.setProperty('--dx', (r.left + r.width / 2 - innerWidth / 2) + 'px');
  env.style.setProperty('--dy', (r.top + r.height / 2 - innerHeight / 2) + 'px');
  env.style.setProperty('--s', r.width / w);
}

function abrirSobre(card) {
  if (ocupado) return;
  ocupado = true; activo = card;
  const i = +card.dataset.i;
  $('#smN').textContent = 'Razón ' + (i + 1);
  $('#smT').textContent = razones[i];
  posicionar(card);
  env.classList.remove('in', 'open');
  document.body.classList.add('abierto');
  document.body.style.overflow = 'hidden';
  sm.classList.add('on'); sm.setAttribute('aria-hidden', 'false');
  card.classList.add('fuera');
  requestAnimationFrame(() => requestAnimationFrame(() => env.classList.add('in')));
  setTimeout(() => env.classList.add('open'), 600);
  setTimeout(() => burst(innerWidth / 2, innerHeight * .38, 10), 1700);
  setTimeout(() => ocupado = false, 1400);
}

function cerrarSobre() {
  if (!activo || ocupado) return;
  ocupado = true;
  const card = activo;
  env.classList.remove('open');
  setTimeout(() => { posicionar(card); env.classList.remove('in'); }, 1100);
  setTimeout(() => {
    sm.classList.remove('on'); sm.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('abierto');
    document.body.style.overflow = '';
    card.classList.remove('fuera'); card.classList.add('vista');
    $('#cnt').textContent = $$('.sobre.vista').length;
    activo = null; ocupado = false;
  }, 1800);
}

$('#lista').addEventListener('click', e => { const c = e.target.closest('.sobre'); if (c) abrirSobre(c); });
$('#lista').addEventListener('keydown', e => {
  const c = e.target.closest('.sobre');
  if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirSobre(c); }
});
sm.addEventListener('click', e => { if (!e.target.closest('.env')) cerrarSobre(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && sm.classList.contains('on')) cerrarSobre(); });

/* Botón Aleatorio */
$('#btnAleatorio').onclick = () => {
  if (ocupado || sm.classList.contains('on')) return;
  const card = $$('.sobre')[Math.floor(Math.random() * razones.length)];
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  card.classList.add('highlight');
  let ult = -1, intentos = 0;
  const t = setInterval(() => {
    const y = card.getBoundingClientRect().top;
    if (Math.abs(y - ult) < 1 || ++intentos > 25) {
      clearInterval(t);
      card.classList.remove('highlight');
      abrirSobre(card);
    }
    ult = y;
  }, 150);
};

/* ---------- Carta ---------- */
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('show')), { threshold: .3 });
function revelarCarta() { $$('.carta p').forEach(p => io.observe(p)); }

/* ---------- Reproductor ---------- */
const aud = $('#aud'), play = $('#play'), bar = $('#bar');
play.onclick = () => aud.paused ? aud.play().catch(e => {
  console.error('No se pudo reproducir el audio:', e, aud.error);
  alert('No se pudo reproducir la canción. Revisa que el archivo esté exactamente en assets/musica/cancion.mp3 (mismo nombre, todo en minúsculas) y que sí sea un .mp3 válido (no un .wav o .m4a solo renombrado).');
}) : aud.pause();
aud.onplay = () => { play.textContent = '❚❚'; $('#player').classList.add('sonando'); };
aud.onpause = () => { play.textContent = '▶'; $('#player').classList.remove('sonando'); };
aud.ontimeupdate = () => bar.value = aud.duration ? aud.currentTime / aud.duration * 100 : 0;
bar.oninput = () => aud.duration && (aud.currentTime = bar.value / 100 * aud.duration);

/* ---------- Canvas Interactivo Vectorial ---------- */
const cv = $('#bg'), cx = cv.getContext('2d');
const paleta = [[255,198,217], [255,241,168], [185,229,232]];
let W, H, ps = [];
const medir = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
addEventListener('resize', medir); medir();

function dibujarHuellaGato(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  const e = (dx, dy, rx, ry, rot = 0) => {
    ctx.beginPath();
    ctx.ellipse(x + dx * size, y + dy * size, rx * size, ry * size, rot, 0, Math.PI * 2);
    ctx.fill();
  };
  e(0, .25, .32, .26);
  e(-.4, -.1, .12, .17, -.4);
  e(-.15, -.4, .12, .17, -.1);
  e(.15, -.4, .12, .17, .1);
  e(.4, -.1, .12, .17, .4);
}

const nueva = (abajo = false) => ({
  x: Math.random() * W, y: abajo ? H + 20 : Math.random() * H,
  s: 10 + Math.random() * 18, v: .25 + Math.random() * .6, d: Math.random() * 6.28,
  c: Math.floor(Math.random() * 3), t: Math.random(), g: ['♥', '♥', '✦', 'paw', 'paw'][Math.floor(Math.random() * 5)]
});
ps = Array.from({ length: innerWidth < 600 ? 28 : 55 }, () => nueva());
const mezcla = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
(function loop() {
  if (document.body.classList.contains('abierto')) return requestAnimationFrame(loop);
  if (document.getElementById('intro') || document.hidden) return requestAnimationFrame(loop);
  cx.clearRect(0, 0, W, H);
  for (const p of ps) {
    p.y -= p.v; p.d += .01; p.x += Math.sin(p.d) * .5; p.t += .004;
    if (p.t >= 1) { p.t = 0; p.c = (p.c + 1) % 3; }
    const [r, g, b] = mezcla(paleta[p.c], paleta[(p.c + 1) % 3], p.t);
    cx.fillStyle = `rgba(${r},${g},${b},.75)`;
    cx.font = `${p.s}px serif`;
    p.g === 'paw' ? dibujarHuellaGato(cx, p.x, p.y, p.s * 1.1, cx.fillStyle) : cx.fillText(p.g, p.x, p.y);
    if (p.y < -30) Object.assign(p, nueva(true));
  }
  requestAnimationFrame(loop);
})();

function burst(x, y, n = 14, k = 1) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'pop';
    s.textContent = ['♥','✦'][Math.floor(Math.random() * 2)];
    s.style.cssText = `left:${x}px;top:${y}px;color:rgb(${paleta[i % 3]});--dx:${(Math.random() - .5) * 260 * k}px;--dy:${(-60 - Math.random() * 200) * k}px;font-size:${12 + Math.random() * 16}px;text-shadow:0 0 6px #fff`;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1300);
  }
}

/* Pantalla de entrada */
$('#abrir').onclick = e => {
  $('#intro').classList.add('fuera');
  aud.play().catch(() => {});
  burst(e.clientX, e.clientY, 28);
  setTimeout(() => $('#intro').remove(), 950);
};

/* Estela con el cursor */
let ult = 0;
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || Date.now() - ult < 70 || document.body.classList.contains('abierto')) return;
  ult = Date.now(); burst(e.clientX, e.clientY, 1, .25);
});

/* Contador de tiempo juntos */
const cont = $('#cont');
function tick() {
  let d = Math.max(0, Date.now() - new Date(config.desde));
  cont.innerHTML = [['días', 864e5], ['horas', 36e5], ['min', 6e4], ['seg', 1e3]].map(([l, m]) => {
    const v = Math.floor(d / m); d -= v * m;
    return `<div><b>${v}</b><small>${l}</small></div>`;
  }).join('');
}
tick(); setInterval(tick, 1000);

/* Lightbox de fotos con navegación */
let cur = 0;
lb.insertAdjacentHTML('beforeend', '<button class="nv prev" aria-label="Anterior">‹</button><button class="nv next" aria-label="Siguiente">›</button>');
$$('#fotos .media').forEach(c => c.addEventListener('click', () => { cur = +c.dataset.i; lb.classList.add('foto'); }));
$$('#videos .media').forEach(c => c.addEventListener('click', () => lb.classList.remove('foto')));
function ir(d) {
  if (!lb.classList.contains('foto') || !lb.classList.contains('open')) return;
  let n = 0;
  do { cur = (cur + d + galeria.length) % galeria.length; n++; }
  while (document.body.classList.contains('limpio') && $$('#fotos .media')[cur].classList.contains('vacia') && n < galeria.length);
  const f = galeria[cur];
  lbc.innerHTML = `<img src="${f.src}" alt="${f.desc}" onerror="this.alt='Agrega tu foto en ${f.src}'">${f.fecha ? `<p>${f.fecha}</p>` : ''}`;
}
$('.nv.prev').onclick = () => ir(-1);
$('.nv.next').onclick = () => ir(1);
addEventListener('keydown', e => { if (e.key === 'ArrowLeft') ir(-1); if (e.key === 'ArrowRight') ir(1); });

/* Inclinación 3D en tarjetas */
$$('.media').forEach(c => {
  const reset = () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); };
  c.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 10 + 'deg');
    c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 10 + 'deg');
  });
  c.addEventListener('pointerleave', reset);
  c.addEventListener('pointerup', reset);
  c.addEventListener('pointercancel', reset);
});

/* Ocultar vacíos */
if (config.ocultarVacios) document.body.classList.add('limpio');
$$('#fotos .media').forEach(c => c.querySelector('img').addEventListener('error', () => c.classList.add('vacia')));
$$('#videos .media').forEach(c => c.querySelector('video').addEventListener('error', () => c.classList.add('vacia')));

/* Gatito Interactivo */
const gato = $('#gato'), bur = $('#burbuja');
const dichos = ['Miau 💕', 'Prrrrr…', '¡Más caricias, por favor!', 'Te quiero mucho Yuthzira 🐾', 'Eres mi humana favorita', 'Miau miau (significa te amo)'];
let car = 0;
const acariciar = () => {
  car++;
  bur.textContent = dichos[Math.floor(Math.random() * dichos.length)] + ' · ' + car + (car === 1 ? ' caricia' : ' caricias');
  bur.classList.add('on');
  clearTimeout(gato.t); gato.t = setTimeout(() => bur.classList.remove('on'), 2300);
  const r = gato.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 10);
};
gato.onclick = acariciar;
gato.onkeydown = e => e.key === 'Enter' && acariciar();

/* Línea de tiempo */
$('#linea').innerHTML = momentos.map(m => `<li><small>${m.fecha}</small><b>${m.titulo}</b><span>${m.txt}</span></li>`).join('');

/* Modo Noche */
const modo = $('#modo'), RT = document.documentElement;
const pintaModo = () => {
  const n = RT.dataset.theme === 'dark';
  modo.textContent = n ? '☀' : '☾';
  modo.setAttribute('aria-label', n ? 'Cambiar a modo día' : 'Cambiar a modo noche');
};
pintaModo();
modo.onclick = () => {
  RT.dataset.theme = RT.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('tema', RT.dataset.theme); } catch (e) {}
  pintaModo();
  const r = modo.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 7);
};

/* Precalienta el sobre: se pinta una vez, invisible, para que el primer clic no se trabe */
function precalentar() {
  if (sm.classList.contains('on')) return;
  sm.style.cssText = 'display:grid;opacity:.001;pointer-events:none';
  $('#smN').textContent = 'Razón 1'; $('#smT').textContent = razones[0];
  env.classList.add('in', 'open');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    env.classList.remove('in', 'open'); sm.style.cssText = '';
  }));
}
setTimeout(precalentar, 900);