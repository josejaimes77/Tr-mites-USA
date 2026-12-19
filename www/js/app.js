// Trámites USA — aplicación (SPA) reconstruida fuera de Muse.
// Vistas equivalentes a la app original: inicio (3 pestañas), carpeta de
// visas, detalle de trámite, revisar carta, caso manual y detalle de caso.
// El catálogo y las guías viven en js/content-es.js / content-en.js, DENTRO
// del paquete (sin URL remota — mitigación Apple 4.2).
import { STRINGS, ESTADOS } from './strings.js';
import { TRAMITES_ES, VISA_SLUGS as VISAS_ES, AVISO_VISAS as AVISO_ES } from './content-es.js';
import { TRAMITES_EN, VISA_SLUGS as VISAS_EN, AVISO_VISAS as AVISO_EN } from './content-en.js';
import { SNAP_QA, WIC_QA, TRUMP_QA, W7_DEPENDIENTES, LICENCIA_QA, LICENCIA_ESTADOS_SI, ESTADOS_USA, ZIP_ESTADO } from './specials.js';
import * as api from './api.js';
import * as nativo from './native.js';

const LANG_KEY = 'tramites-usa-lang';
const ZONA_KEY = 'ayuda-clara-zona';

let lang = localStorage.getItem(LANG_KEY) || 'es';
let view = 'inicio'; // inicio | visas | tramite | revisar | manual | detalle
let tab = 'tramites'; // tramites | carta | casos
let currentSlug = null;
let progress = []; // filas del servidor / copia local
let cases = [];
let letterResult = null;
let letterSource = 'foto';

const $ = (sel) => document.querySelector(sel);
const S = () => STRINGS[lang];
const CATALOGO = () => (lang === 'es' ? TRAMITES_ES : TRAMITES_EN);
const tramite = (slug) => CATALOGO().find((t) => t.slug === slug);
const esVisa = (slug) => (lang === 'es' ? VISAS_ES : VISAS_EN).includes(slug);
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ── Voz alta (bocinita) ─────────────────────────────────────────────────
export function speak(texto) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = lang === 'es' ? 'es-US' : 'en-US';
    u.rate = 0.95;
    const voces = speechSynthesis.getVoices();
    const v = voces.find((x) => x.lang && x.lang.toLowerCase().startsWith(lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch { /* sin voz disponible */ }
}
const btnEscuchar = (texto, etiqueta) =>
  `<button class="btn secundario escuchar" data-speak="${esc(texto)}">🔊 ${esc(etiqueta || S().escuchar)}</button>`;

// ── Encabezado, pestañas y ventanita de compartir ───────────────────────
function renderHead() {
  $('#lang-es').setAttribute('aria-pressed', String(lang === 'es'));
  $('#lang-en').setAttribute('aria-pressed', String(lang === 'en'));
  const dlg = $('#compartir');
  // OJO: los botones de la ventanita se buscan por su ID real en index.html
  // (#compartir-wa / #compartir-msg). Antes se buscaban las clases
  // .btn-whats / .btn-msg, que NO existen en el HTML: querySelector daba
  // null y el error tumbaba TODO el arranque (botones de idioma muertos y
  // vista vacía, síntoma del 2026-12-17 en TestFlight). Por eso también se
  // asigna con guarda: un desajuste aquí nunca debe matar la app entera.
  const ponTexto = (sel, txt) => { const el = dlg.querySelector(sel); if (el) el.textContent = txt; };
  ponTexto('h2', S().compartirTitulo);
  ponTexto('.compartir-texto', S().compartirTexto);
  ponTexto('.btn-ahora-no', S().compartirAhoraNo);
  ponTexto('#compartir-wa', S().compartirWhats);
  ponTexto('#compartir-msg', S().compartirMessenger);
  ponTexto('.nota-msg', S().compartirNotaMessenger);
  const btnEscucharDlg = dlg.querySelector('.btn-escuchar-compartir');
  if (btnEscucharDlg) btnEscucharDlg.innerHTML = `🔊 ${esc(S().escuchar)}`;
}

function abrirCompartir() {
  const dlg = $('#compartir');
  if (!dlg.open) dlg.showModal();
}

// ── Vista: inicio ───────────────────────────────────────────────────────
async function renderInicio() {
  view = 'inicio';
  progress = await api.listProgress();
  cases = await api.listCases();
  const main = CATALOGO().filter((t) => !esVisa(t.slug));
  const progDe = (slug) => progress.find((p) => p.slug === slug);
  let html = `<h2>${esc(S().homeTitle)}</h2><p>${esc(S().homeSub)}</p>`;
  html += `<div class="tabs" role="tablist">
    ${['tramites', 'carta', 'casos'].map((t) => `<button role="tab" data-tab="${t}" aria-pressed="${String(tab === t)}">${esc(t === 'tramites' ? S().tabTramites : t === 'carta' ? S().tabCarta : S().tabCasos)}</button>`).join('')}
  </div><div class="sin-conexion">${esc(S().sinConexion)}</div>`;

  if (tab === 'tramites') {
    for (const t of main) {
      const p = progDe(t.slug);
      const marcados = p ? Object.values(p.checklist || {}).filter(Boolean).length : 0;
      html += `<button class="card" data-tramite="${t.slug}">
        <h3>${esc(t.nombre)}</h3><p>${esc(t.corto)}</p>
        <p class="costo">${esc(S().costoOficial)}: ${t.costoNumero === 0 ? `<span class="gratis">${esc(t.costoOficial)}</span>` : esc(t.costoOficial)}${p ? ` <span class="avance">· ${esc(S().papeles)} ${marcados}/${t.documentos.length}</span>` : ''}</p>
      </button>`;
    }
    html += `<button class="card" data-ir="visas"><h3>${lang === 'es' ? 'Visas y naturalización' : 'Visas and naturalization'}</h3>
      <p>${lang === 'es' ? 'Visa de turista, Visa U, visas de trabajo, naturalización, petición por matrimonio y si entraste sin permiso.' : 'Tourist visa, U Visa, work visas, naturalization, petition through marriage, and if you entered without permission.'}</p>
      <p class="costo">${esc(S().costoOficial)}: ${lang === 'es' ? 'Varía según el trámite' : 'Varies by process'}</p></button>`;
    html += `<div class="panel"><h2>${esc(S().identidadTitulo)}</h2><p>${esc(S().identidadTexto)}</p></div>`;
  } else if (tab === 'carta') {
    html += renderCarta();
  } else {
    html += renderCasos();
  }
  $('#view').innerHTML = html;
  bindInicio();
}

function renderCarta() {
  return `<div class="panel">
    <h2>${esc(S().cartaTitle)}</h2>
    <p>${lang === 'es'
      ? 'Tómale una foto a la carta o pega su texto, y te la explicamos en palabras claras: qué te piden, qué papel entregar, para cuándo y a dónde. Abajo dice «documento que necesitas llenar».'
      : 'Take a photo of the letter or paste its text, and we explain it in clear words: what they ask, what paper to turn in, by when, and where.'}</p>
    <div class="aviso">${lang === 'es'
      ? 'Antes de la foto, tapa con un dedo o un papel tu número de Seguro Social y tu número de caso. La foto no se guarda: solo se guarda la explicación.'
      : 'Before the photo, cover your Social Security number and case number with a finger or a paper. The photo is not stored: only the explanation is saved.'}</div>
    <p><strong>${lang === 'es' ? '¿Cómo quieres darme la carta?' : 'How do you want to give me the letter?'}</strong></p>
    <button class="btn" id="modo-foto">${lang === 'es' ? 'Foto' : 'Photo'}</button>
    <button class="btn secundario" id="modo-texto">${lang === 'es' ? 'Pegar texto' : 'Paste text'}</button>
    <div id="carta-foto">
      <label class="campo">${lang === 'es' ? 'Foto de la carta' : 'Photo of the letter'}
        <input type="file" id="carta-file" accept="image/*"></label>
    </div>
    <div id="carta-texto" hidden>
      <label class="campo">${lang === 'es' ? 'Pega aquí el texto de la carta' : 'Paste the letter text here'}
        <textarea id="carta-text" rows="7"></textarea></label>
    </div>
    <p><button class="btn verde" id="analizar">${lang === 'es' ? 'Explicarme esta carta' : 'Explain this letter to me'}</button></p>
    <p id="carta-estado" class="fuente"></p>
    <p><button class="btn secundario" id="ir-manual">${lang === 'es' ? 'Agregar un caso a mano, sin carta' : 'Add a case by hand, without a letter'}</button></p>
  </div>
  <div class="panel">
    <h2>${lang === 'es' ? 'Ayuda en español cerca de ti' : 'Help in Spanish near you'}</h2>
    <label class="campo">${lang === 'es' ? 'Ciudad y estado, o código postal' : 'City and state, or ZIP code'}
      <input type="text" id="help-place" value="${esc(localStorage.getItem(ZONA_KEY) || '')}"></label>
    <label class="campo">${lang === 'es' ? '¿Qué ayuda buscas? (estampillas, escuela, salud…)' : 'What help are you looking for? (food stamps, school, health…)'}
      <input type="text" id="help-topic"></label>
    <p><button class="btn" id="buscar-ayuda">${lang === 'es' ? 'Buscar ayuda' : 'Find help'}</button></p>
    <div id="help-result"></div>
  </div>`;
}

function diasTexto(fecha) {
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const f = new Date(`${fecha}T00:00:00`);
  const n = Math.round((f - hoy) / 86400000);
  if (lang === 'es') {
    if (n === 0) return '¡Es hoy!';
    if (n === 1) return 'Es mañana';
    if (n > 1) return `Faltan ${n} días`;
    if (n === -1) return 'Venció ayer';
    return `Venció hace ${-n} días`;
  }
  if (n === 0) return 'It is today!';
  if (n === 1) return 'It is tomorrow';
  if (n > 1) return `${n} days left`;
  if (n === -1) return 'Due yesterday';
  return `Overdue by ${-n} days`;
}

function renderCasos() {
  const pendientes = cases.filter((c) => c.status !== 'hecho');
  const hechos = cases.filter((c) => c.status === 'hecho');
  const conFecha = pendientes.filter((c) => c.deadlineDate).sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate)).slice(0, 3);
  let html = `<div class="panel"><h2>${esc(S().casosTitle)}</h2>`;
  if (conFecha.length) {
    html += `<h3>${lang === 'es' ? 'Fechas importantes' : 'Important dates'}</h3>` +
      conFecha.map((c) => `<button class="card" data-caso="${c.id}"><h3>${esc(c.title)}</h3><p>${esc(c.deadlineDate)} — <strong>${esc(diasTexto(c.deadlineDate))}</strong></p></button>`).join('');
  }
  if (!cases.length) {
    html += `<p>${lang === 'es' ? 'Todavía no tienes casos guardados.' : 'You have no saved cases yet.'}</p>
      <ol class="pasos"><li>${lang === 'es' ? 'Abre «Mi carta» y sube la foto de tu carta.' : 'Open "My letter" and upload a photo of your letter.'}</li>
      <li>${lang === 'es' ? 'Lee la explicación en palabras claras.' : 'Read the explanation in clear words.'}</li>
      <li>${lang === 'es' ? 'Guarda el caso para darle seguimiento aquí.' : 'Save the case to follow it here.'}</li></ol>`;
  }
  const urgTxt = { alta: lang === 'es' ? 'Urgente' : 'Urgent', media: lang === 'es' ? 'Importante' : 'Important', baja: lang === 'es' ? 'Sin prisa' : 'No rush' };
  html += pendientes.map((c) => `<button class="card" data-caso="${c.id}"><h3>${esc(c.title)}</h3>
    <p class="urg-${c.urgency}">${esc(urgTxt[c.urgency] || '')}</p><p>${esc(c.summary || '')}</p></button>`).join('');
  if (hechos.length) {
    html += `<h3>${lang === 'es' ? 'Ya terminados' : 'Finished'}</h3>` +
      hechos.map((c) => `<button class="card" data-caso="${c.id}"><h3>${esc(c.title)}</h3><p class="ok">✓ ${lang === 'es' ? 'Hecho' : 'Done'}</p></button>`).join('');
  }
  return html + '</div>';
}

// ── Vista: carpeta de visas ─────────────────────────────────────────────
function renderVisas() {
  view = 'visas';
  const aviso = lang === 'es' ? AVISO_ES : AVISO_EN;
  $('#view').innerHTML = backbar('inicio') + `<div class="panel"><h2>${lang === 'es' ? 'Visas y naturalización' : 'Visas and naturalization'}</h2>
    <div class="aviso">${esc(aviso)}</div></div>` +
    CATALOGO().filter((t) => esVisa(t.slug)).map((t) => `<button class="card" data-tramite="${t.slug}"><h3>${esc(t.nombre)}</h3><p>${esc(t.corto)}</p>
      <p class="costo">${esc(S().costoOficial)}: ${esc(t.costoOficial)}</p></button>`).join('');
  bindComun();
}

// ── Sección extra opcional de una guía (ej. permiso temporal en la guía de carros) ──
// Se pinta después de las secciones principales, con su propio encabezado.
// Sus documentos son una lista simple (sin checkbox): no se mezclan con el
// checklist principal de la guía ni con el avance guardado.
const seccionTemporalHtml = (st) => `
    <h3>${esc(st.titulo)}</h3>
    <p>${esc(st.paraQue)}</p>
    <h3>${esc(S().requisitos)}</h3><ul>${st.requisitos.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>${esc(S().documentosJuntar)}</h3><ul>${st.documentos.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>${esc(S().pasosGuiados)}</h3>${btnEscuchar(st.pasos.join(' '), `${S().escuchar}: ${st.titulo}`)}
    <ol class="pasos">${st.pasos.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    ${st.enlaces ? `<h3>${lang === 'es' ? 'Páginas oficiales' : 'Official pages'}</h3>${st.enlaces.map((d) => `<p><a class="btn secundario" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.nombre)}</a></p>`).join('')}` : ''}
    <h3>${esc(S().avisosTitulo)}</h3>${st.avisos.map((a) => `<div class="alerta">${esc(a)}</div>`).join('')}`;

// ── Vista: detalle de trámite ───────────────────────────────────────────
function renderTramite(slug) {
  view = 'tramite'; currentSlug = slug;
  const t = tramite(slug);
  const p = progress.find((x) => x.slug === slug) || { checklist: {}, status: 'no_empezado', targetDate: null, notes: '' };
  const marcados = t.documentos.filter((d) => p.checklist[d.id]).length;
  let html = backbar(esVisa(slug) ? 'visas' : 'inicio');
  html += `<div class="panel"><h2>${esc(t.nombre)}</h2>
    <p class="hero-costo">${esc(S().costoOficial)}: ${esc(t.costoOficial)}</p>
    <p class="fuente">${esc(t.costoNota)} ${esc(S().confirmaPrecio)}</p>
    ${t.costoNumero == null ? '' : `<h3>${esc(S().comparadorTitulo)}</h3><p>${esc(S().comparadorTexto)}</p>
    <label class="campo">${esc(S().comparadorMonto)}<input type="number" id="comp-monto" min="0" step="1"></label>
    <button class="btn secundario" id="comp-btn">${esc(S().comparadorBoton)}</button>
    <p id="comp-result"></p>`}
    <h3>${esc(S().paraQue)}</h3><p>${esc(t.paraQue)}</p>
    ${t.buscador === 'snap' || t.buscadorArriba ? buscadorHtml(t.buscador) : ''}
    ${t.especial === 'visa' ? `<div class="aviso">${esc(lang === 'es' ? AVISO_ES : AVISO_EN)}</div>` : ''}
    ${especialHtml(t)}
    <h3>${esc(S().desdeCasa)}</h3><ul>${t.enCasa.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>${esc(S().presencial)}</h3><ul>${t.presencial.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>${esc(S().requisitos)}</h3><ul>${t.requisitos.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>${esc(S().documentosJuntar)} (${marcados} / ${t.documentos.length})</h3>
    ${t.documentos.map((d) => `<label class="check"><input type="checkbox" data-doc="${esc(d.id)}" ${p.checklist[d.id] ? 'checked' : ''}> ${esc(d.texto)}</label>`).join('')}
    ${t.descargas ? `<h3>${lang === 'es' ? 'Descarga tus documentos aquí' : 'Download your documents here'}</h3>${t.descargas.map((d) => `<p><a class="btn secundario" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.nombre)}</a></p>`).join('')}` : ''}
    <h3>${esc(S().pasosGuiados)}</h3>${btnEscuchar(t.pasos.join(' '), `${S().escuchar}: ${t.nombre}`)}
    <ol class="pasos">${t.pasos.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    <h3>${esc(S().despuesTitulo)}</h3>${btnEscuchar(t.despues.join(' '))}
    <ol class="pasos">${t.despues.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    ${t.buscador && t.buscador !== 'snap' && !t.buscadorArriba ? buscadorHtml(t.buscador) : ''}
    <h3>${esc(S().avisosTitulo)}</h3>${t.avisos.map((a) => `<div class="alerta">${esc(a)}</div>`).join('')}
    ${t.seccionTemporal ? seccionTemporalHtml(t.seccionTemporal) : ''}
    <h3>${esc(S().seguimientoTitulo)}</h3>
    <label class="campo">${esc(S().estadoLabel)}
      <select id="seg-estado">${Object.entries(ESTADOS[lang]).map(([k, v]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>
    <label class="campo">${esc(S().fechaMetaLabel)}<input type="date" id="seg-fecha" value="${esc(p.targetDate || '')}"></label>
    <label class="campo">${esc(S().notasLabel)}<textarea id="seg-notas" rows="3">${esc(p.notes || '')}</textarea></label>
    <p class="fuente">${esc(S().notasAviso)}</p>
    <button class="btn" id="seg-guardar">${esc(S().guardarAvance)}</button>
    <p id="seg-estado-msg" class="ok"></p>
    <h3>${esc(S().fuenteOficial)}</h3>
    <p><a href="${esc(t.fuenteUrl)}" target="_blank" rel="noopener">${esc(t.fuenteNombre)}</a></p>
    <p class="fuente">${esc(S().revisadoEn)}.</p>
  </div>`;
  html += cierreHtml(t);
  $('#view').innerHTML = html;
  bindComun();
  bindTramite(t, p);
}

function especialHtml(t) {
  if (t.especial === 'snap') {
    const q = SNAP_QA[lang];
    const tabla = (titulo, filas) => `<h4>${esc(titulo)}</h4><ul>${filas.map((f) => `<li>${esc(f[0])}: <strong>${esc(f[1])}</strong></li>`).join('')}</ul>`;
    return `<h3>${esc(q.titulo)}</h3>${btnEscuchar([...q.si, ...q.no].join(' '))}
      <p><strong>${lang === 'es' ? 'Sí pueden:' : 'Who can:'}</strong></p><ul>${q.si.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <p><strong>${lang === 'es' ? 'No pueden:' : 'Who cannot:'}</strong></p><ul>${q.no.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      ${tabla(q.limitesTitulo, q.limites)}${tabla(q.maximosTitulo, q.maximos)}
      <p class="fuente">${esc(q.nota)}</p>
      <h3>${esc(q.enLineaTitulo)}</h3><p>${esc(q.enLineaTexto)}</p>`;
  }
  if (t.especial === 'wic') {
    const q = WIC_QA[lang];
    return `<h3>${esc(q.titulo)}</h3>${btnEscuchar([...q.si, ...q.no].join(' '))}
      <p><strong>${lang === 'es' ? 'Sí pueden:' : 'Who can:'}</strong></p><ul>${q.si.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <p><strong>${lang === 'es' ? 'No pueden:' : 'Who cannot:'}</strong></p><ul>${q.no.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <h3>${esc(q.queDaTitulo)}</h3><p>${esc(q.queDa)}</p>`;
  }
  if (t.especial === 'w7') {
    const q = W7_DEPENDIENTES[lang];
    return `<h3>${esc(q.titulo)}</h3>${btnEscuchar([q.intro, ...q.puntos].join(' '))}
      <p>${esc(q.intro)}</p><ul>${q.puntos.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  }
  if (t.especial === 'trump') {
    const q = TRUMP_QA[lang];
    return `<div class="aviso"><strong>${esc(q.titulo)}</strong><p>${esc(q.texto)}</p></div>`;
  }
  if (t.especial === 'licencia') {
    const q = LICENCIA_QA[lang];
    return `<h3>${esc(q.titulo)}</h3>${btnEscuchar([q.intro, q.si, q.no, q.nota].join(' '))}
      <p>${esc(q.intro)}</p>
      <p><strong>${esc(q.siTitulo)}</strong></p><p>${esc(q.si)}</p>
      <p><strong>${esc(q.noTitulo)}</strong></p><p>${esc(q.no)}</p>
      <p class="fuente">${esc(q.nota)}</p>`;
  }
  return '';
}

function buscadorHtml(tipo) {
  const titulos = {
    consulado: lang === 'es' ? '¿Qué consulado me toca?' : 'Which consulate is mine?',
    snap: lang === 'es' ? 'Oficina de estampillas (DSS) cerca de ti' : 'SNAP office (DSS) near you',
    wic: lang === 'es' ? 'Clínica WIC cerca de ti' : 'WIC clinic near you',
    licencia: lang === 'es' ? '¿Tu estado da licencia sin importar tu estatus?' : 'Does your state issue a license regardless of status?',
  };
  return `<h3>${esc(titulos[tipo])}</h3>
    <p class="fuente">${lang === 'es' ? 'Escribe solo tu ciudad y estado, o tu código postal. Nunca te pedimos tu dirección exacta.' : 'Type only your city and state, or your ZIP code. We never ask for your exact address.'}</p>
    <label class="campo">${lang === 'es' ? 'Tu ciudad y estado, o código postal' : 'Your city and state, or ZIP code'}
      <input type="text" id="busca-place" value="${esc(localStorage.getItem(ZONA_KEY) || '')}" placeholder="Columbia, SC"></label>
    ${tipo === 'consulado' ? `<p><button class="btn secundario" id="busca-ubicacion">${lang === 'es' ? 'Usar ubicación de mi teléfono' : 'Use my phone location'}</button></p>` : ''}
    <p><button class="btn" id="busca-btn" data-tipo="${tipo}">${lang === 'es' ? 'Buscar' : 'Search'}</button></p>
    <div id="busca-result"></div>`;
}

// ── Buscador de licencia: se resuelve EN el aparato, sin servidor ──────
// La persona escribe su ciudad y estado, o su código postal, y la app le
// dice si su estado da licencia sin importar el estatus migratorio,
// según la lista de la NCSL guardada en specials.js.
const sinAcentos = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function estadoDesdeTexto(texto) {
  const limpio = sinAcentos(texto).trim();
  if (!limpio) return null;
  const zip = limpio.match(/\b(\d{5})\b/);
  if (zip) {
    const pref = Number(zip[1].slice(0, 3));
    const fila = ZIP_ESTADO.find(([a, b]) => pref >= a && pref <= b);
    if (fila) return ESTADOS_USA.find((e) => e.codigo === fila[2]) || null;
  }
  const exacto = ESTADOS_USA.find((e) =>
    limpio === e.codigo.toLowerCase() || limpio === sinAcentos(e.es) || limpio === sinAcentos(e.en));
  if (exacto) return exacto;
  // «Ciudad, SC»: la abreviatura suele ir al final, tras la coma.
  const ultimoTramo = limpio.split(',').pop().trim().split(/\s+/).filter(Boolean);
  const ultimo = ultimoTramo[ultimoTramo.length - 1];
  if (ultimo && ultimo.length === 2) {
    const porCodigo = ESTADOS_USA.find((e) => e.codigo.toLowerCase() === ultimo);
    if (porCodigo) return porCodigo;
  }
  return ESTADOS_USA.find((e) =>
    limpio.includes(sinAcentos(e.es)) || limpio.includes(sinAcentos(e.en))) || null;
}

function resultadoLicencia(texto) {
  const e = estadoDesdeTexto(texto);
  if (!e) {
    return `<div class="aviso">${lang === 'es'
      ? 'No reconocí tu estado. Escribe el nombre de tu estado (por ejemplo «Carolina del Sur») o tu código postal de 5 números.'
      : 'I did not recognize your state. Type your state name (for example "South Carolina") or your 5-digit ZIP code.'}</div>`;
  }
  const nombre = lang === 'es' ? e.es : e.en;
  if (LICENCIA_ESTADOS_SI.includes(e.codigo)) {
    return `<div class="aviso"><strong>${esc(nombre)}: ${lang === 'es' ? 'SÍ da licencia sin importar tu estatus migratorio.' : 'YES — it issues a driver license regardless of immigration status.'}</strong>
      <p>${lang === 'es'
        ? 'Te van a pedir prueba de identidad (pasaporte de tu país, acta de nacimiento o matrícula consular) y prueba de que vives en el estado. Debes pasar los exámenes de la vista, escrito y de manejo, y pagar la cuota de tu estado. La licencia es solo para manejar: no es REAL ID ni sirve como identificación federal.'
        : 'You will be asked for proof of identity (a passport from your country, a birth certificate or a consular ID card) and proof that you live in the state. You must pass the vision, written and road tests, and pay your state fee. The license is for driving only: it is not a REAL ID and does not work as federal identification.'}</p></div>`;
  }
  return `<div class="alerta"><strong>${esc(nombre)}: ${lang === 'es' ? 'NO da licencia sin prueba de presencia legal.' : 'does NOT issue a license without proof of lawful presence.'}</strong>
    <p>${lang === 'es'
      ? 'En este estado la oficina de licencias pide documentos que prueben un estatus migratorio en regla. Carolina del Sur es uno de estos estados. Abajo está la lista de los estados que sí la dan.'
      : 'In this state the licensing office requires documents proving lawful immigration status. South Carolina is one of these states. Below is the list of states that do issue it.'}</p></div>`;
}

function cierreHtml(t) {
  return `<div class="panel" id="cierre">
    <h3>${esc(S().cierrePregunta)}</h3>
    <button class="btn verde" id="cierre-si">${esc(S().cierreSi)}</button>
    <button class="btn secundario" id="cierre-no">${esc(S().cierreNo)}</button>
    <p id="cierre-resp" class="ok"></p>
    <h3>${esc(S().cierreCalifica)}</h3>
    <div class="estrellas" role="radiogroup" aria-label="${esc(S().cierreCalifica)}">
      ${[1, 2, 3, 4, 5].map((n) => `<button data-estrella="${n}" aria-label="${n} / 5">★</button>`).join('')}
    </div>
    <p id="estrella-msg"></p>
    <label class="campo">${esc(S().cierreMensaje)}<textarea id="cierre-msg" rows="3"></textarea></label>
    <p class="fuente">${esc(S().cierreNoSensibles)}</p>
    <button class="btn" id="cierre-enviar">${esc(S().cierreEnviar)}</button>
    <p id="cierre-gracias" class="ok"></p>
  </div>`;
}

// ── Vista: carta explicada (revisar) ────────────────────────────────────
function renderRevisar() {
  view = 'revisar';
  const r = letterResult || {};
  const sinFecha = lang === 'es' ? 'La carta no dice una fecha. Pregunta al llamar.' : 'The letter does not say a date. Ask when you call.';
  const seccion = (titulo, texto) => (texto ? `<h3>${esc(titulo)}</h3><p>${esc(texto)}</p>` : '');
  const lista = (titulo, items) => (items && items.length ? `<h3>${esc(titulo)}</h3><ol class="pasos">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : '');
  const todo = [r.summary, r.whatAsked, r.documents, r.deadlineText, r.whereTo, r.steps, r.questions].flat().filter(Boolean).join(' ');
  $('#view').innerHTML = backbar('inicio') + `<div class="panel">
    <h2>${lang === 'es' ? 'Tu carta, en palabras claras' : 'Your letter, in clear words'}</h2>
    ${btnEscuchar(todo, lang === 'es' ? 'Escuchar la explicación' : 'Listen to the explanation')}
    ${seccion(lang === 'es' ? 'Resumen' : 'Summary', r.summary)}
    ${seccion(lang === 'es' ? 'Qué te piden' : 'What they are asking', r.whatAsked)}
    ${lista(lang === 'es' ? 'Papel que debes entregar' : 'Paper you must turn in', r.documents)}
    ${seccion(lang === 'es' ? 'Para cuándo' : 'By when', r.deadlineText || sinFecha)}
    ${seccion(lang === 'es' ? 'A dónde llevarlo' : 'Where to take it', r.whereTo)}
    ${seccion(lang === 'es' ? 'Teléfono de la carta' : 'Phone on the letter', r.phone)}
    ${r.phone ? `<p class="fuente">${lang === 'es' ? 'Al llamar puedes pedir intérprete gratis.' : 'When you call, you can ask for a free interpreter.'}</p>` : ''}
    ${lista(lang === 'es' ? 'Pasos en orden' : 'Steps in order', r.steps)}
    ${lista(lang === 'es' ? 'Preguntas para cuando llames' : 'Questions for when you call', r.questions)}
    ${seccion(lang === 'es' ? 'Ojo con esto' : 'Watch out', r.unreadable)}
    <h3>${lang === 'es' ? 'Guardar este caso' : 'Save this case'}</h3>
    <label class="campo">${lang === 'es' ? 'Nombre del caso' : 'Case name'}<input type="text" id="caso-titulo" value="${esc(r.title || '')}"></label>
    <label class="campo">${lang === 'es' ? 'Fecha límite' : 'Deadline'}<input type="date" id="caso-fecha" value="${esc(r.deadlineDate || '')}"></label>
    <label class="check"><input type="checkbox" id="caso-recordar"> ${lang === 'es' ? 'Recordarme el día' : 'Remind me that day'}</label>
    <p><button class="btn verde" id="caso-guardar">${lang === 'es' ? 'Guardar este caso' : 'Save this case'}</button>
    <button class="btn secundario" id="caso-noguardar">${lang === 'es' ? 'No guardar, solo quería entenderla' : "Don't save, I just wanted to understand it"}</button></p>
    <p id="caso-msg" class="ok"></p>
  </div>`;
  bindComun();
  $('#caso-guardar').addEventListener('click', async () => {
    const payload = {
      title: $('#caso-titulo').value || r.title || (lang === 'es' ? 'Mi carta' : 'My letter'),
      summary: r.summary || '', whatAsked: r.whatAsked || '',
      documents: r.documents || [], deadlineText: r.deadlineText || '',
      deadlineDate: $('#caso-fecha').value || null,
      reminderDate: $('#caso-recordar').checked ? ($('#caso-fecha').value || null) : null,
      whereTo: r.whereTo || '', phone: r.phone || '',
      steps: r.steps && r.steps.length ? r.steps : ['—'],
      questions: r.questions || [], unreadable: r.unreadable || '',
      urgency: r.urgency || 'media', source: letterSource,
    };
    const res = await api.saveCase(payload);
    if (res && res.case) {
      if (payload.reminderDate) {
        await nativo.programarRecordatorio({
          id: `caso-${res.case.id}`, fecha: payload.reminderDate,
          titulo: payload.title,
          cuerpo: lang === 'es' ? 'Hoy vence este caso. Ábrelo en Trámites USA.' : 'This case is due today. Open it in Trámites USA.',
        });
      }
      $('#caso-msg').textContent = lang === 'es' ? 'Caso guardado en «Mis casos».' : 'Case saved in "My cases".';
      nativo.vibrar();
    } else {
      $('#caso-msg').textContent = lang === 'es' ? 'Sin conexión: no se pudo guardar. Inténtalo de nuevo.' : 'Offline: could not save. Try again.';
    }
  });
  $('#caso-noguardar').addEventListener('click', () => { tab = 'carta'; renderInicio(); });
}

// ── Vista: caso manual ──────────────────────────────────────────────────
function renderManual() {
  view = 'manual';
  $('#view').innerHTML = backbar('inicio') + `<div class="panel">
    <h2>${lang === 'es' ? 'Agregar un caso a mano, sin carta' : 'Add a case by hand, without a letter'}</h2>
    <label class="campo">${lang === 'es' ? 'Nombre corto' : 'Short name'}<input type="text" id="m-titulo"></label>
    <label class="campo">${lang === 'es' ? '¿Qué necesitas hacer?' : 'What do you need to do?'}<textarea id="m-resumen" rows="3"></textarea></label>
    <label class="campo">${lang === 'es' ? 'Pasos (uno por línea)' : 'Steps (one per line)'}<textarea id="m-pasos" rows="5"></textarea></label>
    <label class="campo">${lang === 'es' ? 'Fecha límite (opcional)' : 'Deadline (optional)'}<input type="date" id="m-fecha"></label>
    <p><button class="btn verde" id="m-guardar">${lang === 'es' ? 'Guardar caso' : 'Save case'}</button></p>
    <p id="m-msg" class="ok"></p></div>`;
  bindComun();
  $('#m-guardar').addEventListener('click', async () => {
    const pasos = $('#m-pasos').value.split('\n').map((x) => x.trim()).filter(Boolean);
    const res = await api.saveCase({
      title: $('#m-titulo').value || (lang === 'es' ? 'Mi caso' : 'My case'),
      summary: $('#m-resumen').value || '',
      steps: pasos.length ? pasos : ['—'],
      deadlineDate: $('#m-fecha').value || null,
      source: 'manual', urgency: 'media',
    });
    $('#m-msg').textContent = res && res.case
      ? (lang === 'es' ? 'Caso guardado en «Mis casos».' : 'Case saved in "My cases".')
      : (lang === 'es' ? 'Sin conexión: no se pudo guardar.' : 'Offline: could not save.');
  });
}

// ── Vista: detalle de caso ──────────────────────────────────────────────
function renderDetalle(id) {
  view = 'detalle';
  const c = cases.find((x) => x.id === id);
  if (!c) { tab = 'casos'; renderInicio(); return; }
  const hechos = (c.stepsDone || []).filter(Boolean).length;
  const texto = [c.title, c.summary, ...(c.steps || [])].join(' ');
  $('#view').innerHTML = backbar('inicio') + `<div class="panel">
    <h2>${esc(c.title)}</h2>
    ${btnEscuchar(texto, lang === 'es' ? 'Escuchar el caso' : 'Listen to the case')}
    <p>${esc(c.summary || '')}</p>
    ${c.whatAsked ? `<h3>${lang === 'es' ? 'Qué te piden' : 'What they ask'}</h3><p>${esc(c.whatAsked)}</p>` : ''}
    ${c.deadlineDate ? `<p><strong>${lang === 'es' ? 'Fecha límite' : 'Deadline'}:</strong> ${esc(c.deadlineDate)} — ${esc(diasTexto(c.deadlineDate))}</p>
      <p><button class="btn secundario" id="ics">📅 ${lang === 'es' ? 'Agregar al calendario de mi teléfono' : 'Add to my phone calendar'}</button></p>` : ''}
    <h3>${lang === 'es' ? `Mis pasos (${hechos} de ${(c.steps || []).length})` : `My steps (${hechos} of ${(c.steps || []).length})`}</h3>
    ${(c.steps || []).map((s, i) => `<label class="check"><input type="checkbox" data-paso="${i}" ${c.stepsDone && c.stepsDone[i] ? 'checked' : ''}> ${esc(s)}</label>`).join('')}
    <label class="campo">${lang === 'es' ? 'Mis notas' : 'My notes'}<textarea id="d-notas" rows="3">${esc(c.notes || '')}</textarea></label>
    <p><button class="btn" id="d-guardar-notas">${lang === 'es' ? 'Guardar notas' : 'Save notes'}</button></p>
    <p>${c.status === 'hecho'
      ? `<button class="btn secundario" id="d-reabrir">${lang === 'es' ? 'Volver a abrir' : 'Reopen'}</button>`
      : `<button class="btn verde" id="d-hecho">${lang === 'es' ? 'Ya terminé este caso' : 'I finished this case'}</button>`}
    <button class="btn secundario" id="d-borrar">${lang === 'es' ? 'Borrar caso' : 'Delete case'}</button></p>
    <p id="d-msg" class="ok"></p>
  </div>`;
  bindComun();
  document.querySelectorAll('[data-paso]').forEach((el) =>
    el.addEventListener('change', async () => {
      await api.toggleStep(c.id, Number(el.dataset.paso), el.checked);
      const local = cases.find((x) => x.id === c.id);
      if (local) { local.stepsDone = local.stepsDone || []; local.stepsDone[Number(el.dataset.paso)] = el.checked; }
      renderDetalle(id);
    }));
  const icsBtn = $('#ics');
  if (icsBtn) icsBtn.addEventListener('click', () => descargarIcs(c));
  $('#d-guardar-notas').addEventListener('click', async () => {
    await api.updateCase(c.id, { notes: $('#d-notas').value });
    $('#d-msg').textContent = lang === 'es' ? 'Notas guardadas.' : 'Notes saved.';
  });
  const hechoBtn = $('#d-hecho');
  if (hechoBtn) hechoBtn.addEventListener('click', async () => {
    await api.updateCase(c.id, { status: 'hecho' });
    cases = await api.listCases(); tab = 'casos'; renderInicio();
  });
  const reabrirBtn = $('#d-reabrir');
  if (reabrirBtn) reabrirBtn.addEventListener('click', async () => {
    await api.updateCase(c.id, { status: 'pendiente' });
    cases = await api.listCases(); renderDetalle(id);
  });
  $('#d-borrar').addEventListener('click', async () => {
    if (!confirm(lang === 'es' ? '¿Seguro que quieres borrar este caso?' : 'Are you sure you want to delete this case?')) return;
    await api.deleteCase(c.id);
    await nativo.cancelarRecordatorio(`caso-${c.id}`);
    cases = await api.listCases(); tab = 'casos'; renderInicio();
  });
}

function descargarIcs(c) {
  const fecha = (c.reminderDate || c.deadlineDate || '').replace(/-/g, '');
  if (!fecha) return;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT',
    `UID:caso-${c.id}@tramitesusa`, `DTSTART;VALUE=DATE:${fecha}`,
    `SUMMARY:${(c.title || 'Caso').replace(/[\n,;]/g, ' ')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'caso-tramites-usa.ics';
  a.click();
  URL.revokeObjectURL(a.href);
}

// ── Enlaces de eventos ──────────────────────────────────────────────────
function backbar(destino) {
  return `<div class="backbar"><button class="backbtn" data-volver="${destino}"><span class="flecha">←</span>${esc(S().regresar)}</button></div>`;
}

function bindComun() {
  document.querySelectorAll('[data-volver]').forEach((b) =>
    b.addEventListener('click', () => (b.dataset.volver === 'visas' ? renderVisas() : renderInicio())));
  document.querySelectorAll('[data-speak]').forEach((b) =>
    b.addEventListener('click', () => speak(b.dataset.speak)));
  document.querySelectorAll('[data-tramite]').forEach((b) =>
    b.addEventListener('click', async () => { progress = await api.listProgress(); renderTramite(b.dataset.tramite); }));
}

function bindInicio() {
  bindComun();
  document.querySelectorAll('[data-tab]').forEach((b) =>
    b.addEventListener('click', () => { tab = b.dataset.tab; renderInicio(); }));
  document.querySelectorAll('[data-ir="visas"]').forEach((b) =>
    b.addEventListener('click', renderVisas));
  document.querySelectorAll('[data-caso]').forEach((b) =>
    b.addEventListener('click', async () => { cases = await api.listCases(); renderDetalle(Number(b.dataset.caso)); }));

  const modoFoto = $('#modo-foto'), modoTexto = $('#modo-texto');
  if (modoFoto) {
    let modo = 'foto';
    modoFoto.addEventListener('click', () => { modo = 'foto'; letterSource = 'foto'; $('#carta-foto').hidden = false; $('#carta-texto').hidden = true; });
    modoTexto.addEventListener('click', () => { modo = 'texto'; letterSource = 'texto'; $('#carta-foto').hidden = true; $('#carta-texto').hidden = false; });
    $('#ir-manual').addEventListener('click', renderManual);
    $('#analizar').addEventListener('click', async () => {
      const estado = $('#carta-estado');
      estado.textContent = lang === 'es' ? 'Leyendo tu carta… Un momento, estoy leyendo con calma.' : 'Reading your letter… One moment, reading carefully.';
      try {
        let payload = { lang };
        if (modo === 'foto') {
          const file = $('#carta-file').files[0];
          if (!file) throw new Error(lang === 'es' ? 'Primero elige la foto de la carta.' : 'First choose the photo of the letter.');
          payload.image = await fotoABase64(file);
        } else {
          payload.text = $('#carta-text').value || '';
          if (!payload.text.trim()) throw new Error(lang === 'es' ? 'Primero pega el texto de la carta.' : 'First paste the letter text.');
        }
        const res = await api.analyzeLetter(payload);
        letterResult = res.explanation || res;
        renderRevisar();
      } catch (e) {
        estado.textContent = (e.message && /^(Primero|First)/.test(e.message)) ? e.message : mensajeSimple('Por ahora no pude leer tu carta desde la app. Revisa tu conexión e inténtalo de nuevo en un rato. Tu foto no se guardó.', 'I could not read your letter from the app right now. Check your connection and try again in a bit. Your photo was not saved.');
      }
    });
    $('#buscar-ayuda').addEventListener('click', async () => {
      const place = $('#help-place').value.trim();
      const topic = $('#help-topic').value.trim();
      const out = $('#help-result');
      if (place) localStorage.setItem(ZONA_KEY, place);
      out.innerHTML = `<p class="fuente">${lang === 'es' ? 'Buscando…' : 'Searching…'}</p>`;
      try {
        const res = await api.findHelp({ place, topic, lang });
        out.innerHTML = resultadoBuscador(res);
      } catch (e) {
        out.innerHTML = `<div class="aviso">${esc(mensajeSimple('Por ahora no pude buscar ayuda desde la app. Revisa tu conexión e inténtalo de nuevo en un rato.', 'I could not search for help from the app right now. Check your connection and try again in a bit.'))}</div>`;
      }
    });
  }
}


// Nunca mostrar errores técnicos (ej. «Load failed») a la persona.
// Si el servidor no responde, decirlo en palabras simples y dar la
// ruta oficial que sí funciona sin esta app.
function mensajeBuscador(tipo) {
  const rutas = {
    snap: {
      es: ['Por ahora no pude buscar tu oficina desde la app. No es tu culpa y tu información no se perdió.', 'Puedes encontrar la oficina y la aplicación oficial de tu estado en la página del USDA:', 'Buscar mi oficina de estampillas (USDA)'],
      en: ['I could not look up your office from the app right now. It is not your fault and nothing was lost.', 'You can find your state office and official application on the USDA page:', 'Find my SNAP office (USDA)'],
      url: 'https://www.fna.usda.gov/snap/applicant-participant',
    },
    wic: {
      es: ['Por ahora no pude buscar tu clínica WIC desde la app. No es tu culpa y tu información no se perdió.', 'Puedes encontrar la agencia WIC de tu zona en la página oficial del USDA:', 'Buscar WIC cerca de mí (USDA)'],
      en: ['I could not look up your WIC clinic from the app right now. It is not your fault and nothing was lost.', 'You can find the WIC agency in your area on the official USDA page:', 'Find WIC near me (USDA)'],
      url: 'https://www.fna.usda.gov/wic/apply',
    },
    consulado: {
      es: ['Por ahora no pude buscar tu consulado desde la app. No es tu culpa y tu información no se perdió.', 'Tu cita es gratis en MiConsulado, en citas.sre.gob.mx o al 1-424-309-0009. Ahí te dicen qué consulado te toca según tu código postal:', 'Sacar mi cita gratis (MiConsulado)'],
      en: ['I could not look up your consulate from the app right now. It is not your fault and nothing was lost.', 'Your appointment is free through MiConsulado, at citas.sre.gob.mx or 1-424-309-0009. They will tell you which consulate is yours by ZIP code:', 'Book my free appointment (MiConsulado)'],
      url: 'https://citas.sre.gob.mx',
    },
  };
  const r = rutas[tipo] || rutas.snap;
  const [a, b, c] = r[lang];
  return `<div class="aviso"><p>${esc(a)}</p><p>${esc(b)}</p><p><a class="btn secundario" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(c)}</a></p></div>`;
}
function mensajeSimple(es, en) {
  return lang === 'es' ? es : en;
}

function resultadoBuscador(res) {
  const texto = res.answer || res.text || '';
  const fuentes = res.sources || res.fuentes || [];
  return `<div>${esc(texto).replace(/\n/g, '<br>')}</div>` +
    (fuentes.length ? `<p class="fuente">${lang === 'es' ? 'Fuentes que revisé' : 'Sources I checked'}: ${fuentes.map((f) => `<a href="${esc(f.url || f)}" target="_blank" rel="noopener">${esc(f.title || f.url || f)}</a>`).join(' · ')}</p>` : '');
}

async function fotoABase64(file) {
  const bmp = await createImageBitmap(file);
  const escala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * escala);
  canvas.height = Math.round(bmp.height * escala);
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
  return { dataBase64: dataUrl.split(',')[1], mimeType: 'image/jpeg' };
}

function bindTramite(t, p) {
  const guardar = async (extra = {}) => {
    const checklist = {};
    document.querySelectorAll('[data-doc]').forEach((el) => { checklist[el.dataset.doc] = el.checked; });
    const payload = {
      slug: t.slug, checklist,
      status: $('#seg-estado') ? $('#seg-estado').value : p.status,
      targetDate: $('#seg-fecha') && $('#seg-fecha').value ? $('#seg-fecha').value : null,
      notes: $('#seg-notas') ? $('#seg-notas').value : '',
      ...extra,
    };
    await api.saveProgress(payload);
    progress = await api.listProgress();
    return payload;
  };
  document.querySelectorAll('[data-doc]').forEach((el) =>
    el.addEventListener('change', async () => { await guardar(); renderTramite(t.slug); }));
  $('#seg-guardar').addEventListener('click', async () => {
    const payload = await guardar();
    if (payload.targetDate) {
      await nativo.programarRecordatorio({
        id: `tramite-${t.slug}`, fecha: payload.targetDate, titulo: t.nombre,
        cuerpo: lang === 'es' ? 'Hoy es la fecha meta de este trámite.' : 'Today is the target date for this process.',
      });
    }
    $('#seg-estado-msg').textContent = S().avanceGuardado;
    nativo.vibrar();
  });
  const compBtn = $('#comp-btn');
  if (compBtn) compBtn.addEventListener('click', () => {
    const monto = Number($('#comp-monto').value || 0);
    const dif = monto - t.costoNumero;
    $('#comp-result').innerHTML = dif > 0
      ? `<span class="urg-alta">${lang === 'es' ? `Te quieren cobrar $${dif} de más sobre el costo oficial.` : `They want to charge you $${dif} over the official cost.`}</span>`
      : `<span class="ok">${lang === 'es' ? 'Ese cobro no pasa del costo oficial.' : 'That charge does not exceed the official cost.'}</span>`;
  });
  const buscaBtn = $('#busca-btn');
  if (buscaBtn) {
    buscaBtn.addEventListener('click', async () => {
      const place = $('#busca-place').value.trim();
      if (place) localStorage.setItem(ZONA_KEY, place);
      const out = $('#busca-result');
      const tipo = buscaBtn.dataset.tipo;
      if (tipo === 'licencia') {
        // Se resuelve en el aparato con la lista guardada: no ocupa servidor.
        out.innerHTML = resultadoLicencia(place);
        return;
      }
      out.innerHTML = `<p class="fuente">${lang === 'es' ? 'Buscando…' : 'Searching…'}</p>`;
      try {
        const fn = tipo === 'consulado' ? api.findConsulate : tipo === 'snap' ? api.findSnapOffice : api.findWicClinic;
        const res = await fn({ place, lang });
        out.innerHTML = resultadoBuscador(res);
      } catch (e) {
        out.innerHTML = mensajeBuscador(tipo);
      }
    });
    const ubi = $('#busca-ubicacion');
    if (ubi) ubi.addEventListener('click', () => {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const out = $('#busca-result');
        out.innerHTML = `<p class="fuente">${lang === 'es' ? 'Buscando…' : 'Searching…'}</p>`;
        try {
          const res = await api.findConsulate({
            lat: Math.round(pos.coords.latitude * 100) / 100,
            lon: Math.round(pos.coords.longitude * 100) / 100, lang,
          });
          out.innerHTML = resultadoBuscador(res);
        } catch (e) { out.innerHTML = mensajeBuscador('consulado'); }
      });
    });
  }
  // Cierre: estrellitas siempre visibles
  let logro = null, rating = null;
  const pintarEstrellas = () =>
    document.querySelectorAll('[data-estrella]').forEach((b) =>
      b.classList.toggle('on', rating !== null && Number(b.dataset.estrella) <= rating));
  document.querySelectorAll('[data-estrella]').forEach((b) =>
    b.addEventListener('click', () => {
      const n = Number(b.dataset.estrella);
      rating = rating === n ? null : n;
      pintarEstrellas();
      $('#estrella-msg').textContent = rating
        ? `${S().cierreTuCalificacion}: ${rating} ${S().cierreDe5}` : '';
    }));
  $('#cierre-si').addEventListener('click', () => { logro = true; $('#cierre-resp').textContent = S().cierreSiResp; });
  $('#cierre-no').addEventListener('click', () => { logro = false; $('#cierre-resp').textContent = S().cierreNoResp; });
  $('#cierre-enviar').addEventListener('click', async () => {
    await api.saveFeedback({ tramiteSlug: t.slug, logro, rating, message: $('#cierre-msg').value || '' });
    $('#cierre-gracias').textContent = S().cierreGracias;
    nativo.vibrar();
  });
}

// ── Arranque ────────────────────────────────────────────────────────────
function init() {
  renderHead();
  $('#lang-es').addEventListener('click', () => { lang = 'es'; localStorage.setItem(LANG_KEY, 'es'); renderHead(); view === 'inicio' ? renderInicio() : view === 'visas' ? renderVisas() : renderTramite(currentSlug); });
  $('#lang-en').addEventListener('click', () => { lang = 'en'; localStorage.setItem(LANG_KEY, 'en'); renderHead(); view === 'inicio' ? renderInicio() : view === 'visas' ? renderVisas() : renderTramite(currentSlug); });
  $('#compartir-wa').addEventListener('click', () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(S().compartirMensaje)}`, '_blank');
  });
  $('#compartir-msg').addEventListener('click', async () => {
    await nativo.copiarTexto(S().compartirMensaje);
    window.open('https://www.messenger.com/new', '_blank');
  });
  $('#compartir-nativo').addEventListener('click', async () => {
    try { await nativo.compartirNativo({ titulo: 'Trámites USA', texto: S().compartirMensaje }); } catch { /* cancelado */ }
  });
  const btnEscucharDlg = document.querySelector('#compartir .btn-escuchar-compartir');
  if (btnEscucharDlg)
    btnEscucharDlg.addEventListener('click', () => speak(`${S().compartirTitulo} ${S().compartirTexto}`));
  nativo.alCambiarRed((enLinea) => document.body.classList.toggle('offline', !enLinea));
  renderInicio();
  abrirCompartir(); // la ventanita se muestra en CADA apertura, sin candado
}

document.addEventListener('DOMContentLoaded', init);
