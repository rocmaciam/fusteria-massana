// Menú mòbil
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Tancar el menú' : 'Obrir el menú');
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

// Capçalera amb fons quan es fa scroll
const header = document.querySelector('.site-header');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Any al peu
document.getElementById('year').textContent = new Date().getFullYear();

// Aparició suau dels blocs
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const siblings = [...e.target.parentElement.children].filter(el => el.classList.contains('reveal'));
    e.target.style.transitionDelay = `${Math.min(siblings.indexOf(e.target), 5) * 80}ms`;
    e.target.classList.add('in');
    io.unobserve(e.target);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ---------- Finestra interactiva ----------
const win = document.getElementById('win');
const hero = document.querySelector('.hero');
const winToggle = document.getElementById('win-toggle');
const nowType = document.getElementById('now-type');
const nowWood = document.getElementById('now-wood');
const typeButtons = document.querySelectorAll('.seg button');
const woodButtons = document.querySelectorAll('.swatches button');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CLOSE_MS = reduced ? 0 : 650;

function setOpen(open) {
  win.classList.toggle('is-open', open);
  hero.classList.toggle('is-open', open);
  win.setAttribute('aria-pressed', open);
  winToggle.textContent = open ? 'Tanca la finestra' : 'Obre la finestra';
}
const isOpen = () => win.classList.contains('is-open');

function setType(type, thenOpen = false) {
  const btn = [...typeButtons].find(b => b.dataset.type === type);
  if (!btn) return;
  typeButtons.forEach(b => b.setAttribute('aria-checked', b === btn));
  nowType.textContent = btn.textContent;
  const apply = () => {
    win.dataset.type = type;
    if (thenOpen) requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
  };
  if (isOpen() && win.dataset.type !== type) {
    setOpen(false);
    setTimeout(apply, CLOSE_MS);
  } else {
    apply();
  }
}

win.addEventListener('click', () => setOpen(!isOpen()));
winToggle.addEventListener('click', () => setOpen(!isOpen()));
typeButtons.forEach(b => b.addEventListener('click', () => setType(b.dataset.type, isOpen())));
woodButtons.forEach(b => b.addEventListener('click', () => {
  woodButtons.forEach(x => x.setAttribute('aria-checked', x === b));
  win.style.setProperty('--wood', b.dataset.wood);
  nowWood.textContent = b.dataset.name;
}));

// Fletxes del teclat dins dels grups d'opcions
document.querySelectorAll('[role="radiogroup"]').forEach(group => {
  group.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const items = [...group.querySelectorAll('[role="radio"]')];
    const i = items.indexOf(document.activeElement);
    if (i < 0) return;
    const next = items[(i + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length];
    next.focus();
    next.click();
    e.preventDefault();
  });
});

// "Prova-la a dalt" des de les fitxes de finestres
document.querySelectorAll('[data-try]').forEach(b => b.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  setTimeout(() => {
    if (isOpen()) {
      setOpen(false);
      setTimeout(() => setType(b.dataset.try, true), CLOSE_MS);
    } else {
      setType(b.dataset.try, true);
    }
  }, reduced ? 0 : 600);
}));

// Obre la finestra sola un cop, poc després de carregar, perquè es vegi que és interactiva
if (!reduced) setTimeout(() => { if (!isOpen() && window.scrollY < 100) setOpen(true); }, 1400);

// ---------- Formulari de contacte (Web3Forms) sense sortir de la pàgina ----------
const form = document.getElementById('contact-form');
const status = form.querySelector('.form-status');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  status.className = 'form-status';
  status.textContent = 'Enviant…';
  try {
    const res = await fetch(form.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message);
    form.reset();
    status.classList.add('ok');
    status.textContent = 'Gràcies! Hem rebut el teu missatge i et respondrem aviat.';
  } catch {
    status.classList.add('error');
    status.textContent = "No s'ha pogut enviar. Torna-ho a provar o escriu-nos a info@fusteriamassana.com.";
  } finally {
    button.disabled = false;
  }
});
