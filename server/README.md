# Servidor de Trámites USA

Reemplaza las 13 acciones del artefacto de Muse con endpoints propios
(mapa completo en `src/index.ts`). Bun + SQLite, **sin dependencias**.

## Correrlo en local

```bash
cd server
bun install        # no hay dependencias; solo prepara el proyecto
bun run start      # http://localhost:8787
curl http://localhost:8787/api/health
```

La base de datos se crea sola en `server/data/tramites.db`.

## Variables de entorno

| Variable | Para qué |
|---|---|
| `PORT` | Puerto (default 8787) |
| `TRAMITES_DB` | Ruta del archivo SQLite (opcional) |
| `LLM_PROVIDER` | `anthropic` u `openai` — activa «Mi carta» y la síntesis de buscadores |
| `LLM_API_KEY` | Llave del proveedor de IA (la pone Joseph en el hosting; nunca en el repo) |
| `LLM_MODEL` | Modelo (opcional; defaults en `src/providers.ts`) |
| `SEARCH_PROVIDER` | `tavily` o `brave` — activa la búsqueda web de los buscadores |
| `SEARCH_API_KEY` | Llave del buscador |

Sin llaves: progreso, casos y estrellitas funcionan completos; los
buscadores responden con los datos verificados embebidos (consulado de
Raleigh para NC/SC, DSS/WIC de SC) y «Mi carta» avisa que aún no está
conectado. Nada se inventa.

## Hosting que hace falta (NO contratado — decisión y pago de Joseph)

El servidor es una app Bun pequeña con un archivo SQLite; cualquiera de
estas opciones sirve. Precios de referencia (verificar al contratar):

| Opción | Costo aprox. | Notas |
|---|---|---|
| **Fly.io** | ~$3–6 USD/mes (máquina pequeña + volumen) | Recomendada: despliegue simple con `fly deploy`, HTTPS automático. |
| **Render** (Web Service + disco) | $7 USD/mes + ~$0.25/GB de disco | Muy simple; el plan gratis duerme el servicio (no sirve para producción). |
| **Railway** | ~$5 USD/mes por uso | Simple; volumen persistente para el SQLite. |
| **Hetzner VPS** | ~$4–5 USD/mes | Lo más barato; hay que administrar el servidor (actualizaciones, HTTPS con Caddy). |
| **Cloudflare Workers + D1** | $0 en el plan gratis (con límites) | Requiere portar el servidor a Workers (no es Bun directo); queda como opción futura. |

Al contratar: poner la URL pública resultante en `www/config.js`
(`window.TRAMITES_API_BASE`) antes de compilar con Codemagic, y configurar
las variables de entorno de arriba en el panel del hosting.

## Seguridad y privacidad (igual que la app original)

- Sin cuentas: los datos se separan por `X-Device-Id` (UUID anónimo del
  teléfono). No se guardan nombres, correos ni contraseñas.
- La foto de «Mi carta» **nunca se guarda**: se envía al proveedor de IA y
  solo regresa la explicación.
- Nunca se piden ni guardan SSN, números de caso ni biometría.
