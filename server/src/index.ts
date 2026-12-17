// Servidor propio de Trámites USA (Bun, sin dependencias).
// Reemplaza las 13 acciones del artefacto de Muse:
//   analyzeLetter → POST /api/analyze-letter
//   findConsulate → POST /api/find-consulate
//   findSnapOffice → POST /api/find-snap-office
//   findWicClinic → POST /api/find-wic-clinic
//   findHelp → POST /api/find-help
//   listProgress → GET /api/progress        saveProgress → POST /api/progress
//   listCases → GET /api/cases              saveCase → POST /api/cases
//   updateCase → PATCH /api/cases/:id       deleteCase → DELETE /api/cases/:id
//   toggleStep → POST /api/cases/:id/toggle-step
//   saveFeedback → POST /api/feedback
//
// Los datos se separan por aparato con el header X-Device-Id (UUID anónimo
// que genera la app). No hay cuentas ni datos personales.
import { db, rowToCase, rowToProgress } from './db.ts';
import { llmJson, webSearch, sintetizar, llmConfigured } from './providers.ts';
import { consuladoEmbebido, snapEmbebido, wicEmbebido, promptCarta } from './datos.ts';

const PORT = Number(process.env.PORT || 8787);
const str = (v: any, max: number, def = '') =>
  typeof v === 'string' ? v.slice(0, max) : def;
const fecha = (v: any) =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
const arrStr = (v: any, maxItems: number, maxLen: number) =>
  Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, maxItems).map((x) => x.slice(0, maxLen)) : [];

function json(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, X-Device-Id',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    },
  });
}

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;
    if (req.method === 'OPTIONS') return json({}, 204);
    const device = req.headers.get('x-device-id') || 'sin-aparato';
    const body = req.method === 'GET' || req.method === 'DELETE' ? {} : await req.json().catch(() => ({}));

    try {
      // ── Progreso ──────────────────────────────────────────────────────
      if (path === '/api/progress' && req.method === 'GET') {
        const rows = db.query('SELECT * FROM tramite_progress WHERE device_id = ?').all(device);
        return json({ progress: rows.map(rowToProgress) });
      }
      if (path === '/api/progress' && req.method === 'POST') {
        const slug = str(body.slug, 60);
        const estados = ['no_empezado', 'preparando', 'cita_o_envio', 'en_espera', 'terminado'];
        if (!slug || !estados.includes(body.status) || typeof body.checklist !== 'object' || !body.checklist)
          return json({ error: 'Datos de avance incompletos.' }, 400);
        db.query(
          `INSERT INTO tramite_progress (device_id, slug, checklist, status, target_date, notes, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
           ON CONFLICT(device_id, slug) DO UPDATE SET checklist = excluded.checklist,
             status = excluded.status, target_date = excluded.target_date,
             notes = excluded.notes, updated_at = datetime('now')`,
        ).run(device, slug, JSON.stringify(body.checklist), body.status, fecha(body.targetDate), str(body.notes, 1500));
        const row = db.query('SELECT * FROM tramite_progress WHERE device_id = ? AND slug = ?').get(device, slug);
        return json({ ok: true, progress: rowToProgress(row) });
      }

      // ── Casos ─────────────────────────────────────────────────────────
      if (path === '/api/cases' && req.method === 'GET') {
        const rows = db.query(
          `SELECT * FROM cases WHERE device_id = ?
           ORDER BY (status = 'hecho'), (deadline_date IS NULL), deadline_date, created_at DESC`,
        ).all(device);
        return json({ cases: rows.map(rowToCase) });
      }
      if (path === '/api/cases' && req.method === 'POST') {
        const steps = arrStr(body.steps, 8, 300);
        if (!str(body.title, 140) || !str(body.summary, 1200) || !steps.length)
          return json({ error: 'El caso necesita título, resumen y al menos un paso.' }, 400);
        const stepsDone = steps.map(() => false);
        const info = db.query(
          `INSERT INTO cases (device_id, title, summary, urgency, what_asked, documents,
             deadline_text, deadline_date, where_to, phone, steps, steps_done, questions,
             unreadable, reminder_date, source)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          device, str(body.title, 140), str(body.summary, 1200),
          ['alta', 'media', 'baja'].includes(body.urgency) ? body.urgency : 'media',
          str(body.whatAsked, 600), JSON.stringify(arrStr(body.documents, 8, 200)),
          str(body.deadlineText, 200), fecha(body.deadlineDate),
          str(body.whereTo, 400), str(body.phone, 60),
          JSON.stringify(steps), JSON.stringify(stepsDone),
          JSON.stringify(arrStr(body.questions, 6, 300)), str(body.unreadable, 600),
          fecha(body.reminderDate),
          ['foto', 'texto', 'manual'].includes(body.source) ? body.source : 'manual',
        );
        const row = db.query('SELECT * FROM cases WHERE id = ?').get(Number(info.lastInsertRowid));
        return json({ ok: true, case: rowToCase(row) });
      }
      const mCaso = path.match(/^\/api\/cases\/(\d+)$/);
      if (mCaso && req.method === 'PATCH') {
        const id = Number(mCaso[1]);
        const actual: any = db.query('SELECT * FROM cases WHERE id = ? AND device_id = ?').get(id, device);
        if (!actual) return json({ error: 'Caso no encontrado.' }, 404);
        db.query(
          `UPDATE cases SET status = ?, deadline_date = ?, reminder_date = ?, notes = ?, updated_at = datetime('now') WHERE id = ?`,
        ).run(
          ['pendiente', 'hecho'].includes(body.status) ? body.status : actual.status,
          body.deadlineDate !== undefined ? fecha(body.deadlineDate) : actual.deadline_date,
          body.reminderDate !== undefined ? fecha(body.reminderDate) : actual.reminder_date,
          body.notes !== undefined ? str(body.notes, 2000) : actual.notes,
          id,
        );
        const row = db.query('SELECT * FROM cases WHERE id = ?').get(id);
        return json({ ok: true, case: rowToCase(row) });
      }
      if (mCaso && req.method === 'DELETE') {
        db.query('DELETE FROM cases WHERE id = ? AND device_id = ?').run(Number(mCaso[1]), device);
        return json({ ok: true });
      }
      const mToggle = path.match(/^\/api\/cases\/(\d+)\/toggle-step$/);
      if (mToggle && req.method === 'POST') {
        const id = Number(mToggle[1]);
        const actual: any = db.query('SELECT * FROM cases WHERE id = ? AND device_id = ?').get(id, device);
        if (!actual) return json({ error: 'Caso no encontrado.' }, 404);
        const done = JSON.parse(actual.steps_done || '[]');
        const idx = Number(body.index);
        if (Number.isInteger(idx) && idx >= 0 && idx <= 20) done[idx] = !!body.done;
        db.query("UPDATE cases SET steps_done = ?, updated_at = datetime('now') WHERE id = ?")
          .run(JSON.stringify(done), id);
        const row = db.query('SELECT * FROM cases WHERE id = ?').get(id);
        return json({ ok: true, case: rowToCase(row) });
      }

      // ── Calificaciones (estrellitas) ──────────────────────────────────
      if (path === '/api/feedback' && req.method === 'POST') {
        const rating = Number.isInteger(body.rating) && body.rating >= 1 && body.rating <= 5 ? body.rating : null;
        db.query('INSERT INTO tip_feedback (device_id, tramite_slug, logro, rating, message) VALUES (?, ?, ?, ?, ?)')
          .run(device, str(body.tramiteSlug, 60), body.logro === true ? 1 : body.logro === false ? 0 : null, rating, str(body.message, 600));
        return json({ ok: true });
      }

      // ── Mi carta ──────────────────────────────────────────────────────
      if (path === '/api/analyze-letter' && req.method === 'POST') {
        const lang = body.lang === 'en' ? 'en' : 'es';
        if (!llmConfigured())
          return json({ error: lang === 'es'
            ? 'El lector de cartas aún no está conectado en este servidor. Tu foto no se guardó.'
            : 'The letter reader is not connected on this server yet. Your photo was not stored.' }, 503);
        const image = body.image && typeof body.image.dataBase64 === 'string'
          ? { dataBase64: body.image.dataBase64, mimeType: String(body.image.mimeType || 'image/jpeg') } : null;
        const texto = str(body.text, 12000);
        if (!image && !texto)
          return json({ error: lang === 'es' ? 'Falta la foto o el texto de la carta.' : 'The letter photo or text is missing.' }, 400);
        const out = await llmJson({
          system: promptCarta(lang),
          user: image ? 'Explica esta carta.' : `Explica esta carta:\n\n${texto}`,
          image,
        });
        // La foto NUNCA se guarda: solo regresa la explicación.
        return json({
          explanation: {
            title: str(out.title, 140, lang === 'es' ? 'Mi carta' : 'My letter'),
            summary: str(out.summary, 1200),
            whatAsked: str(out.whatAsked, 600),
            documents: arrStr(out.documents, 8, 200),
            deadlineText: str(out.deadlineText, 200),
            deadlineDate: fecha(out.deadlineDate),
            whereTo: str(out.whereTo, 400),
            phone: str(out.phone, 60),
            steps: arrStr(out.steps, 8, 300),
            questions: arrStr(out.questions, 6, 300),
            unreadable: str(out.unreadable, 600),
            urgency: ['alta', 'media', 'baja'].includes(out.urgency) ? out.urgency : 'media',
          },
        });
      }

      // ── Buscadores ────────────────────────────────────────────────────
      if (path === '/api/find-consulate' && req.method === 'POST') {
        const lang = body.lang === 'en' ? 'en' : 'es';
        const place = str(body.place, 120);
        const emb = consuladoEmbebido(place || '', lang);
        if (emb) return json(emb);
        const q = lang === 'es'
          ? `consulado de México que corresponde a ${place} circunscripción dirección teléfono`
          : `Mexican consulate serving ${place} jurisdiction address phone`;
        const resultados = await webSearch(q);
        const sint = await sintetizar({ pregunta: q, resultados, lang });
        if (sint) return json(sint);
        return json({ error: lang === 'es'
          ? 'No pude buscar en este momento. Tu cita es gratis en citas.sre.gob.mx o al 1-424-309-0009.'
          : 'I could not search right now. Your appointment is free at citas.sre.gob.mx or 1-424-309-0009.' }, 503);
      }
      if (path === '/api/find-snap-office' && req.method === 'POST') {
        const lang = body.lang === 'en' ? 'en' : 'es';
        const place = str(body.place, 120);
        const emb = snapEmbebido(place || '', lang);
        // Para SC el dato embebido es el verificado; fuera de SC, el embebido
        // ya explica que SNAP es por estado. La tabla de los 46 condados de
        // la app original queda pendiente de copia (ver datos.ts).
        if (emb) return json(emb);
        return json({ error: 'Sin resultados.' }, 503);
      }
      if (path === '/api/find-wic-clinic' && req.method === 'POST') {
        const lang = body.lang === 'en' ? 'en' : 'es';
        const place = str(body.place, 120);
        return json(wicEmbebido(place || '', lang));
      }
      if (path === '/api/find-help' && req.method === 'POST') {
        const lang = body.lang === 'en' ? 'en' : 'es';
        const place = str(body.place, 120);
        const topic = str(body.topic, 160);
        if (place.length < 2 || topic.length < 2)
          return json({ error: lang === 'es' ? 'Escribe el lugar y el tema de ayuda.' : 'Type the place and the help topic.' }, 400);
        const q = lang === 'es'
          ? `ayuda en español ${topic} en ${place} oficinas organizaciones teléfono`
          : `help in Spanish ${topic} in ${place} offices organizations phone`;
        const resultados = await webSearch(q);
        const sint = await sintetizar({ pregunta: q, resultados, lang });
        if (sint) return json(sint);
        return json({ error: lang === 'es'
          ? 'No pude buscar en este momento. Llama al 211 para ayuda local gratis.'
          : 'I could not search right now. Call 211 for free local help.' }, 503);
      }

      if (path === '/api/health') return json({ ok: true, llm: llmConfigured() });
      return json({ error: 'Ruta no encontrada.' }, 404);
    } catch (e: any) {
      return json({ error: String(e && e.message ? e.message : e) }, 500);
    }
  },
});

console.log(`Trámites USA — servidor escuchando en http://localhost:${server.port}`);
