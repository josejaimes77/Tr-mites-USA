import type { CapacitorConfig } from '@capacitor/cli';

// Trámites USA — configuración de Capacitor.
// IMPORTANTE (mitigación Apple 4.2): NO se define `server.url`.
// Todo el contenido de la app (catálogo, guías ES/EN) viaja DENTRO del paquete
// en la carpeta `www`. El servidor propio solo se usa, por fetch, para datos
// del usuario (progreso, casos, calificaciones) y para los buscadores /
// «Mi carta», igual que hacía el artefacto de Muse.
const config: CapacitorConfig = {
  appId: 'com.jaimes.tramitesusa',
  appName: 'Trámites USA',
  webDir: 'www',
  backgroundColor: '#f4f6fb',
  ios: {
    contentInset: 'always',
    limitsNavigationsToAppBoundDomains: false,
  },
  plugins: {
    LocalNotifications: {
      // Ícono y color de las notificaciones locales (recordatorios de fecha meta).
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#4f46e5',
    },
  },
};

export default config;
