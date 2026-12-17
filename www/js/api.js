// Cliente del servidor propio de Trámites USA.
//
// - La URL del servidor se define en window.TRAMITES_API_BASE (la inyecta
//   index.html desde config.js) o en localStorage `tramites-usa-api`.
// - Cada instalación genera un ID de aparato (UUID) guardado en localStorage
//   `tramites-usa-device`: el servidor separa los datos por aparato, sin
//   cuentas ni datos personales (la app original tampoco pedía cuentas).
// - Sin conexión, el progreso y los casos se guardan en una copia local
//   (localStorage) y la app lo dice con honestidad; al volver la conexión se
//   puede reintentar. El catálogo y las guías NUNCA dependen del servidor:
//   viajan dentro del paquete (mitigación Apple 4.2).

const DEVICE_KEY = 'tramites-usa-device';
const MIRROR_KEY = 'tramites-usa-mirror-v1';

export function deviceId() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = (crypto.randomUUID ? crypto.randomUUID() : `dev-${Date.now()}-${Math.random()}`);
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export function apiBase() {
  return (
    window.TRAMITES_API_BASE ||
    localStorage.getItem('tramites-usa-api') ||
    'http://localhost:8787'
  ).replace(/\/$/, '');
}

async function call(path, { method = 'GET', body } = {}) {
  // Timeout corto y obligatorio: hoy el servidor aún no está hospedado
  // (config.js apunta a localhost) y ninguna llamada de red puede dejar la
  // interfaz esperando para siempre. Si la red cuelga la petición, a los
  // 4 segundos se cancela y las funciones de arriba caen a la copia local.
  const ctrl = new AbortController();
  const temporizador = setTimeout(() => ctrl.abort(), 4000);
  try {
    const res = await fetch(`${apiBase()}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': deviceId(),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return res.json();
  } finally {
    clearTimeout(temporizador);
  }
}

// ── Copia local (respaldo sin conexión) ─────────────────────────────────
function mirror() {
  try { return JSON.parse(localStorage.getItem(MIRROR_KEY)) || {}; }
  catch { return {}; }
}
function saveMirror(m) { localStorage.setItem(MIRROR_KEY, JSON.stringify(m)); }

// ── Progreso ────────────────────────────────────────────────────────────
export async function listProgress() {
  try {
    const data = await call('/api/progress');
    const m = mirror(); m.progress = data.progress; saveMirror(m);
    return data.progress;
  } catch {
    return mirror().progress || [];
  }
}

export async function saveProgress(payload) {
  const m = mirror();
  m.progress = (m.progress || []).filter((p) => p.slug !== payload.slug);
  m.progress.push({ ...payload, targetDate: payload.targetDate ?? null, notes: payload.notes ?? '' });
  saveMirror(m);
  try { return await call('/api/progress', { method: 'POST', body: payload }); }
  catch { return { ok: true, offline: true }; }
}

// ── Casos ───────────────────────────────────────────────────────────────
export async function listCases() {
  try {
    const data = await call('/api/cases');
    const m = mirror(); m.cases = data.cases; saveMirror(m);
    return data.cases;
  } catch {
    return mirror().cases || [];
  }
}

export async function saveCase(payload) {
  try { return await call('/api/cases', { method: 'POST', body: payload }); }
  catch { return { ok: false, offline: true }; }
}

export async function updateCase(id, patch) {
  try { return await call(`/api/cases/${id}`, { method: 'PATCH', body: patch }); }
  catch { return { ok: false, offline: true }; }
}

export async function deleteCase(id) {
  try { return await call(`/api/cases/${id}`, { method: 'DELETE' }); }
  catch { return { ok: false, offline: true }; }
}

export async function toggleStep(id, index, done) {
  try { return await call(`/api/cases/${id}/toggle-step`, { method: 'POST', body: { index, done } }); }
  catch { return { ok: false, offline: true }; }
}

// ── Calificaciones (estrellitas) ────────────────────────────────────────
export async function saveFeedback(payload) {
  try { return await call('/api/feedback', { method: 'POST', body: payload }); }
  catch { return { ok: false, offline: true }; }
}

// ── Mi carta y buscadores (requieren servidor e internet) ───────────────
export async function analyzeLetter(payload) {
  return call('/api/analyze-letter', { method: 'POST', body: payload });
}
export async function findConsulate(payload) {
  return call('/api/find-consulate', { method: 'POST', body: payload });
}
export async function findSnapOffice(payload) {
  return call('/api/find-snap-office', { method: 'POST', body: payload });
}
export async function findWicClinic(payload) {
  return call('/api/find-wic-clinic', { method: 'POST', body: payload });
}
export async function findHelp(payload) {
  return call('/api/find-help', { method: 'POST', body: payload });
}
