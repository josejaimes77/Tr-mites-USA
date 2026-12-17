// Proveedores externos del servidor: IA para «Mi carta» y búsqueda web para
// los buscadores. Se configuran SOLO por variables de entorno (ver
// server/README.md). Sin llaves configuradas, los buscadores responden con
// los datos verificados embebidos (datos.ts) y «Mi carta» responde con un
// aviso honesto de que el servicio aún no está conectado — nunca inventa.
//
// Variables:
//   LLM_PROVIDER=anthropic|openai   LLM_API_KEY=...   LLM_MODEL=...
//   SEARCH_PROVIDER=tavily|brave    SEARCH_API_KEY=...

const LLM_PROVIDER = process.env.LLM_PROVIDER || '';
const LLM_API_KEY = process.env.LLM_API_KEY || '';
const LLM_MODEL = process.env.LLM_MODEL || '';
const SEARCH_PROVIDER = process.env.SEARCH_PROVIDER || '';
const SEARCH_API_KEY = process.env.SEARCH_API_KEY || '';

export const llmConfigured = () => !!(LLM_PROVIDER && LLM_API_KEY);
export const searchConfigured = () => !!(SEARCH_PROVIDER && SEARCH_API_KEY);

// ── IA: llamada genérica que devuelve JSON ──────────────────────────────
export async function llmJson({ system, user, image }: {
  system: string;
  user: string;
  image?: { dataBase64: string; mimeType: string } | null;
}): Promise<any> {
  if (!llmConfigured()) throw new Error('LLM_NOT_CONFIGURED');
  if (LLM_PROVIDER === 'anthropic') {
    const content: any[] = [];
    if (image) content.push({ type: 'image', source: { type: 'base64', media_type: image.mimeType, data: image.dataBase64 } });
    content.push({ type: 'text', text: user });
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': LLM_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: LLM_MODEL || 'claude-sonnet-4-5',
        max_tokens: 2000,
        system,
        messages: [{ role: 'user', content }],
      }),
    });
    if (!res.ok) throw new Error(`LLM_HTTP_${res.status}`);
    const data: any = await res.json();
    const text = (data.content || []).filter((b: any) => b.type === 'text').map((b: any) => b.text).join('');
    return parseJson(text);
  }
  if (LLM_PROVIDER === 'openai') {
    const content: any[] = [{ type: 'text', text: user }];
    if (image) content.push({ type: 'image_url', image_url: { url: `data:${image.mimeType};base64,${image.dataBase64}` } });
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${LLM_API_KEY}` },
      body: JSON.stringify({
        model: LLM_MODEL || 'gpt-4o',
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: system }, { role: 'user', content }],
      }),
    });
    if (!res.ok) throw new Error(`LLM_HTTP_${res.status}`);
    const data: any = await res.json();
    return parseJson(data.choices?.[0]?.message?.content || '{}');
  }
  throw new Error('LLM_PROVIDER_UNKNOWN');
}

function parseJson(text: string) {
  const limpio = text.replace(/```json|```/g, '').trim();
  const ini = limpio.indexOf('{');
  const fin = limpio.lastIndexOf('}');
  if (ini < 0 || fin < 0) throw new Error('LLM_BAD_JSON');
  return JSON.parse(limpio.slice(ini, fin + 1));
}

// ── Búsqueda web ────────────────────────────────────────────────────────
export async function webSearch(query: string, max = 5): Promise<{ title: string; url: string; snippet: string }[]> {
  if (!searchConfigured()) return [];
  if (SEARCH_PROVIDER === 'tavily') {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: SEARCH_API_KEY, query, max_results: max }),
    });
    if (!res.ok) return [];
    const data: any = await res.json();
    return (data.results || []).map((r: any) => ({ title: r.title, url: r.url, snippet: r.content || '' }));
  }
  if (SEARCH_PROVIDER === 'brave') {
    const res = await fetch(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=${max}`, {
      headers: { 'X-Subscription-Token': SEARCH_API_KEY, Accept: 'application/json' },
    });
    if (!res.ok) return [];
    const data: any = await res.json();
    return (data.web?.results || []).map((r: any) => ({ title: r.title, url: r.url, snippet: r.description || '' }));
  }
  return [];
}

// Sintetiza una respuesta de buscador con IA usando los resultados web.
// Sin IA configurada, devuelve los resultados tal cual en texto simple.
export async function sintetizar({ pregunta, resultados, lang }: {
  pregunta: string;
  resultados: { title: string; url: string; snippet: string }[];
  lang: 'es' | 'en';
}) {
  if (!resultados.length) return null;
  if (!llmConfigured()) {
    const lista = resultados.map((r) => `• ${r.title}\n${r.snippet}\n${r.url}`).join('\n\n');
    return { answer: lista, sources: resultados.map((r) => ({ title: r.title, url: r.url })) };
  }
  const idioma = lang === 'es' ? 'español sencillo' : 'simple English';
  const out = await llmJson({
    system:
      `Respondes en ${idioma}, con frases cortas y claras, SOLO con la evidencia web dada. ` +
      `Nunca inventes direcciones, teléfonos ni horarios: si la evidencia no lo dice, escribe que hay que confirmarlo en la página oficial. ` +
      `Devuelve SOLO un JSON: {"answer": "texto con saltos de línea", "sources": [{"title": "...", "url": "..."}]}`,
    user: `Pregunta: ${pregunta}\n\nEvidencia:\n${resultados.map((r) => `- ${r.title}\n${r.snippet}\n${r.url}`).join('\n\n')}`,
  });
  return { answer: String(out.answer || ''), sources: Array.isArray(out.sources) ? out.sources : resultados.map((r) => ({ title: r.title, url: r.url })) };
}
