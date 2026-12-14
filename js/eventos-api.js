const API_BASE = 'http://127.0.0.1:8000/api/events';
let eventosCache = [];

function formatearFecha(isoString) {
  if (!isoString) return 'Por confirmar';
  const fecha = new Date(isoString);
  if (Number.isNaN(fecha.getTime())) return isoString;
  return fecha.toLocaleString('es-BO', {
    dateStyle: 'long',
    timeStyle: 'short',
  });
}

function renderizarTarjetas(eventos) {
  const contenedor = document.getElementById('lista-eventos');
  if (!contenedor) return;

  if (!eventos.length) {
    contenedor.innerHTML = '<p>No hay eventos disponibles con ese filtro.</p>';
    return;
  }

  contenedor.innerHTML = eventos.map((ev) => `
    <article>
      <h3>${ev.title}</h3>
      <p>Fecha: ${formatearFecha(ev.starts_at)}</p>
      <p>Lugar: ${ev.venue}</p>
      <p>${ev.description}</p>
      <a href="evento.html?id=${ev.id}">Ver más sobre ${ev.title}</a>
    </article>
  `).join('');
}

async function initCatalogo() {
  const contenedor = document.getElementById('lista-eventos');
  if (!contenedor) return;

  try {
    const resp = await fetch(API_BASE, {
      headers: { 'Accept': 'application/json' },
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

    const json = await resp.json();
    eventosCache = Array.isArray(json.data) ? json.data : [];
    renderizarTarjetas(eventosCache);
  } catch (err) {
    console.warn('No se pudo cargar desde la API, se mantiene el contenido base:', err);
  }

  const formBusqueda = document.getElementById('form-busqueda');
  const inputBusqueda = document.getElementById('busqueda');

  if (formBusqueda && inputBusqueda) {
    formBusqueda.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = inputBusqueda.value.trim().toLowerCase();
      if (!q) {
        renderizarTarjetas(eventosCache);
        return;
      }
      const filtrados = eventosCache.filter((ev) =>
        (ev.title && ev.title.toLowerCase().includes(q)) ||
        (ev.venue && ev.venue.toLowerCase().includes(q)) ||
        (ev.description && ev.description.toLowerCase().includes(q))
      );
      renderizarTarjetas(filtrados);
    });

    inputBusqueda.addEventListener('input', () => {
      if (inputBusqueda.value.trim() === '' && eventosCache.length) {
        renderizarTarjetas(eventosCache);
      }
    });
  }
}

async function initDetalleEvento() {
  const article = document.getElementById('detalle-evento');
  if (!article) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) return;

  try {
    const resp = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
      headers: { 'Accept': 'application/json' },
    });

    if (resp.status === 404) {
      article.innerHTML = `
        <h2>Evento no encontrado</h2>
        <p>No existe un evento con el identificador solicitado.</p>
        <p><a href="index.html">Volver al catálogo</a></p>
      `;
      return;
    }

    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

    const json = await resp.json();
    const ev = json.data;
    if (!ev) return;

    document.title = `${ev.title} - Detalle del evento`;
    article.innerHTML = `
      <h2>${ev.title}</h2>
      <p><strong>Fecha y hora:</strong> ${formatearFecha(ev.starts_at)}</p>
      <p><strong>Lugar:</strong> ${ev.venue}</p>
      <p><strong>Capacidad:</strong> ${ev.capacity}</p>
      <p><strong>Estado:</strong> ${ev.status}</p>
      <p>${ev.description}</p>
    `;
  } catch (err) {
    console.warn('No se pudo cargar el detalle desde la API:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initCatalogo();
  initDetalleEvento();
});