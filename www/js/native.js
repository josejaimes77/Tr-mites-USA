// Puente nativo — mitigaciones Apple 4.2: funciones de app de verdad,
// visibles y útiles, que usan los plugins de Capacitor cuando la app corre
// empaquetada y caen a APIs web cuando corre en un navegador.
//
// Funciones:
//  - compartir nativo (plugin Share / navigator.share / copiar + WhatsApp)
//  - recordatorios locales de fechas meta y de casos (LocalNotifications)
//  - vibración en toques clave (Haptics / navigator.vibrate)
//  - estado de red (Network / eventos online-offline) para la pantalla
//    «sin conexión» con el catálogo disponible sin internet.

function cap() {
  return typeof window !== 'undefined' ? window.Capacitor : undefined;
}
function plugin(name) {
  const c = cap();
  return c && c.Plugins ? c.Plugins[name] : undefined;
}
export function esNativo() {
  const c = cap();
  return !!(c && c.isNativePlatform && c.isNativePlatform());
}

// ── Compartir nativo ────────────────────────────────────────────────────
export async function compartirNativo({ titulo, texto }) {
  const Share = plugin('Share');
  if (Share) {
    await Share.share({ title: titulo, text: texto, dialogTitle: titulo });
    return 'nativo';
  }
  if (navigator.share) {
    await navigator.share({ title: titulo, text: texto });
    return 'web';
  }
  return 'no-disponible';
}

export async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}

// ── Vibración / háptica ─────────────────────────────────────────────────
export async function vibrar() {
  const Haptics = plugin('Haptics');
  if (Haptics) {
    try { await Haptics.impact({ style: 'light' }); return; } catch { /* sigue al respaldo */ }
  }
  if (navigator.vibrate) navigator.vibrate(15);
}

// ── Recordatorios locales ───────────────────────────────────────────────
// Programa una notificación local para una fecha (YYYY-MM-DD) a las 9:00.
// `id` debe ser estable por caso/trámite para poder cancelarla.
export async function programarRecordatorio({ id, titulo, cuerpo, fecha }) {
  const LN = plugin('LocalNotifications');
  if (!LN) return 'sin-plugin';
  const perm = await LN.requestPermissions();
  if (perm.display !== 'granted') return 'sin-permiso';
  const cuando = new Date(`${fecha}T09:00:00`);
  if (isNaN(cuando.getTime()) || cuando.getTime() < Date.now()) return 'fecha-pasada';
  await LN.schedule({
    notifications: [{ id: hashId(id), title: titulo, body: cuerpo, at: cuando }],
  });
  return 'programado';
}

export async function cancelarRecordatorio(id) {
  const LN = plugin('LocalNotifications');
  if (!LN) return;
  try { await LN.cancel({ notifications: [{ id: hashId(id) }] }); } catch { /* nada */ }
}

function hashId(s) {
  let h = 0;
  const str = String(s);
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 2000000000;
  return h + 1;
}

// ── Red ─────────────────────────────────────────────────────────────────
export function alCambiarRed(cb) {
  const Network = plugin('Network');
  if (Network && Network.addListener) {
    Network.addListener('networkStatusChange', (st) => cb(!!st.connected));
    Network.getStatus().then((st) => cb(!!st.connected)).catch(() => {});
    return;
  }
  const avisar = () => cb(navigator.onLine);
  window.addEventListener('online', avisar);
  window.addEventListener('offline', avisar);
  avisar();
}
