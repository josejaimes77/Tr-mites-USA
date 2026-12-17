// Datos verificados embebidos (respaldo de los buscadores cuando no hay
// búsqueda web configurada) y el prompt de «Mi carta».
//
// ⚠️ PENDIENTE DE COPIA BYTE A BYTE (ver avance-reconstruccion.md):
// en la app original, server/src/actions.ts (1222 líneas) trae las tablas
// completas de oficinas DSS de los 46 condados de SC y de clínicas WIC/DPH
// de los 46 condados, más la tabla de circunscripciones consulares.
// Esas tablas NO estaban accesibles en esta etapa; aquí van solo los datos
// verificados en la inspección del 2026-12-16. No inventar el resto.

export const TELEFONOS = {
  miConsulado: '1-424-309-0009',
  citasSre: 'https://citas.sre.gob.mx',
  dssSc: '1-800-616-1309',
  wicScCitas: '1-855-472-3432',
  irsItin: '800-908-9982',
};

// Circunscripción verificada en la inspección: Carolina del Sur y Carolina
// del Norte las atiende el Consulado General de México en Raleigh.
export function consuladoEmbebido(place: string, lang: 'es' | 'en') {
  const p = place.toLowerCase();
  const esSC = /\b(sc|south carolina|carolina del sur)\b/.test(p) || /^29[0-9]{3}/.test(p.trim());
  const esNC = /\b(nc|north carolina|carolina del norte)\b/.test(p) || /^2[78][0-9]{3}/.test(p.trim());
  if (esSC || esNC) {
    return {
      answer:
        lang === 'es'
          ? `Por tu zona, te corresponde el Consulado General de México en Raleigh (atiende Carolina del Norte y Carolina del Sur).\n\nTu cita es GRATIS: sácala en ${TELEFONOS.citasSre} o llama a MiConsulado al ${TELEFONOS.miConsulado}. Nadie debe cobrarte por la cita.\n\nTambién existe el Consulado sobre Ruedas, que viaja a ciudades de ambas Carolinas: pregunta por las próximas fechas al llamar.\n\nConfirma la dirección y el horario del consulado en la página oficial antes de ir.`
          : `For your area, your consulate is the Consulate General of Mexico in Raleigh (it serves North Carolina and South Carolina).\n\nYour appointment is FREE: book it at ${TELEFONOS.citasSre} or call MiConsulado at ${TELEFONOS.miConsulado}. Nobody should charge you for the appointment.\n\nThere is also the Consulado sobre Ruedas (mobile consulate), which travels to cities in both Carolinas: ask about upcoming dates when you call.\n\nConfirm the consulate address and hours on the official page before going.`,
      sources: [{ title: 'Citas SRE', url: TELEFONOS.citasSre }],
    };
  }
  return null;
}

export function snapEmbebido(place: string, lang: 'es' | 'en') {
  const p = place.trim();
  const esSC = /^29[0-9]{3}/.test(p) || /\b(sc|south carolina|carolina del sur)\b/i.test(p);
  if (esSC) {
    return {
      answer:
        lang === 'es'
          ? `Tu oficina de estampillas es la del DSS de tu condado en Carolina del Sur.\n\nTeléfono estatal del DSS: ${TELEFONOS.dssSc}.\nTambién puedes aplicar en línea en el portal oficial: benefitsportal.dss.sc.gov.\n\nAplicar es GRATIS. Confirma la dirección y el horario de tu oficina de condado en la página oficial del DSS antes de ir.`
          : `Your food stamps office is your county DSS office in South Carolina.\n\nState DSS phone: ${TELEFONOS.dssSc}.\nYou can also apply online on the official portal: benefitsportal.dss.sc.gov.\n\nApplying is FREE. Confirm your county office address and hours on the official DSS page before going.`,
      sources: [{ title: 'DSS South Carolina', url: 'https://dss.sc.gov/assistance/food-assistance/' }],
    };
  }
  return {
    answer:
      lang === 'es'
        ? 'SNAP (estampillas) lo maneja el estado donde vives: busca la oficina SNAP de tu estado en su página oficial (.gov) o llama al 211 para que te conecten con ayuda local. Aplicar es gratis.'
        : 'SNAP (food stamps) is run by the state where you live: find your state SNAP office on its official (.gov) page or call 211 to be connected with local help. Applying is free.',
    sources: [],
  };
}

export function wicEmbebido(place: string, lang: 'es' | 'en') {
  const p = place.trim();
  const esSC = /^29[0-9]{3}/.test(p) || /\b(sc|south carolina|carolina del sur)\b/i.test(p);
  if (esSC) {
    return {
      answer:
        lang === 'es'
          ? `Tu clínica WIC es la de tu condado en Carolina del Sur (programa del DPH).\n\nCitas WIC en Carolina del Sur: ${TELEFONOS.wicScCitas}.\nHorario general de las clínicas: 8:30 a 5:00 (confírmalo al llamar; algunas clínicas abren solo ciertos días).\n\nInscribirse es GRATIS.`
          : `Your WIC clinic is your county clinic in South Carolina (DPH program).\n\nWIC appointments in South Carolina: ${TELEFONOS.wicScCitas}.\nGeneral clinic hours: 8:30 to 5:00 (confirm when you call; some clinics open only on certain days).\n\nEnrolling is FREE.`,
      sources: [{ title: 'USDA — WIC', url: 'https://www.fns.usda.gov/wic' }],
    };
  }
  return {
    answer:
      lang === 'es'
        ? 'WIC lo maneja el estado donde vives: busca tu clínica en el sitio oficial del USDA (fns.usda.gov/wic) o llama al departamento de salud de tu estado. Inscribirse es gratis.'
        : 'WIC is run by the state where you live: find your clinic on the official USDA site (fns.usda.gov/wic) or call your state health department. Enrolling is free.',
    sources: [{ title: 'USDA — WIC', url: 'https://www.fns.usda.gov/wic' }],
  };
}

// Prompt de «Mi carta», equivalente al de la acción original analyzeLetter:
// explicar en sencillo, NUNCA inventar fechas ni teléfonos; lo que la carta
// no dice se devuelve vacío y la app muestra «la carta no dice…».
export function promptCarta(lang: 'es' | 'en') {
  const idioma = lang === 'es' ? 'español sencillo' : 'simple English';
  return (
    `Eres un ayudante que explica cartas oficiales en ${idioma}, con frases cortas, ` +
    `para una persona que no conoce el sistema. Reglas estrictas: NUNCA inventes fechas, ` +
    `teléfonos, direcciones ni montos; copia SOLO lo que la carta dice de verdad. Si algo no ` +
    `está en la carta, déjalo vacío (""). Nunca pidas ni repitas números de Seguro Social ni ` +
    `números de caso: si aparecen, omítelos. Devuelve SOLO un JSON con estas claves: ` +
    `{"title": "nombre corto del caso", "summary": "resumen en palabras claras", ` +
    `"whatAsked": "qué te piden", "documents": ["papel que debes entregar"], ` +
    `"deadlineText": "la fecha límite tal como la carta la dice, o vacío", ` +
    `"deadlineDate": "la fecha en formato YYYY-MM-DD si se puede saber, o null", ` +
    `"whereTo": "a dónde llevarlo o enviarlo", "phone": "teléfono que trae la carta, o vacío", ` +
    `"steps": ["pasos en orden, máximo 8"], "questions": ["preguntas útiles para cuando llames, máximo 6"], ` +
    `"unreadable": "partes que no se pudieron leer o avisos importantes, o vacío", ` +
    `"urgency": "alta|media|baja"}`
  );
}
