# Trámites USA — proyecto propio (reconstrucción fuera de Muse)

Reconstrucción de la app «Trámites USA» (artefacto Muse `ayuda-clara`) como
proyecto propio, según la ruta aprobada: **proyecto propio + servidor pequeño
+ Capacitor + Codemagic**. Bundle ID: `com.jaimes.tramitesusa`. Ficha de App
Store Connect existente: app `6847919674`.

## Estructura

```
build/
├── www/                  La app web (viaja DENTRO del paquete; sin URL remota)
│   ├── index.html        Cascarón: encabezado, selector ES/EN, ventanita de compartir
│   ├── config.js         URL del servidor propio (editar antes de compilar)
│   ├── css/app.css       Tema de la app original (colores y letra grande)
│   └── js/
│       ├── app.js        SPA: inicio (3 pestañas), visas, detalle, revisar, manual, detalle de caso
│       ├── content-es.js Catálogo y guías en español (12 trámites)
│       ├── content-en.js Catálogo y guías en inglés (12 trámites)
│       ├── strings.js    Textos de interfaz ES/EN y estados de avance
│       ├── specials.js   Secciones SNAP / WIC / Trump (quién aplica, montos)
│       ├── api.js        Cliente del servidor + copia local sin conexión
│       └── native.js     Puente Capacitor: compartir nativo, recordatorios
│                         locales, vibración y estado de red (con respaldo web)
├── server/               Servidor pequeño (Bun + SQLite, sin dependencias)
│   └── README.md         Cómo correrlo, variables y opciones de hosting con costos
├── capacitor.config.ts   appId com.jaimes.tramitesusa, webDir www, SIN server.url
├── codemagic.yaml        BORRADOR: compila iOS y sube a TestFlight/App Store Connect
└── package.json
```

## Probar en local

```bash
cd server && bun run start          # servidor en http://localhost:8787
# en otra terminal:
cd .. && bunx serve www -l 4173     # la app en http://localhost:4173
```

## Reglas que esta reconstrucción respeta (de la app original)

- 100% gratis: **sin propina ni enlaces de pago** (decisión de Joseph, 2026-12-15).
- Los 12 slugs y los ids de documentos no cambian (el progreso depende de ellos).
- Claves locales iguales: `tramites-usa-lang`, `ayuda-clara-zona`.
- La foto de «Mi carta» se analiza y **no se guarda**; nunca se piden SSN,
  contraseñas ni biometría.
- Avisos legales de visas en cada guía: solo información general.
- La ventanita de compartir aparece en cada apertura, sin candado.
