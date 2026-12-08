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

// Any al peu
document.getElementById('year').textContent = new Date().getFullYear();

// Formulari de contacte (Web3Forms) sense sortir de la pàgina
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
