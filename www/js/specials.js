// Secciones especiales de la app original (content.ts): quién aplica y quién
// no en SNAP, Trump Accounts y WIC, con los montos verificados de la app.
// Fuentes: USDA / DSS SC / DPH SC, según la app original (dic 2026).

export const SNAP_QA = {
  es: {
    titulo: '¿Quiénes pueden recibir estampillas?',
    si: [
      'Ciudadanos y nacionales de EE. UU.',
      'Residentes permanentes con 5 años o más, o con excepciones: menores de 18, ceguera o discapacidad, 40 trimestres trabajados, o servicio militar.',
      'Entrantes cubanos y haitianos y personas de países COFA, según las reglas del programa.',
      'Niños ciudadanos de hogares mixtos (los niños sí pueden recibir, aunque sus papás no).',
    ],
    no: [
      'Personas sin documentos, para sí mismas (pero sus hijos ciudadanos sí pueden).',
      'Personas con visas temporales, DACA o TPS, para sí mismas.',
      'Residentes con menos de 5 años sin una excepción.',
      'Hogares con ingresos sobre el límite.',
      'Estudiantes de 18 a 49 años que no cumplen las reglas de estudio/trabajo.',
      'Regla ABAWD: adultos de 18 a 64 años deben trabajar o entrenar 80 horas al mes; si no, solo 3 meses de beneficio en 3 años.',
    ],
    limitesTitulo: 'Límites de ingresos brutos (130% — oct 2026 a sep 2027)',
    limites: [
      ['1 persona', '$1,729 al mes'],
      ['2 personas', '$2,345 al mes'],
      ['3 personas', '$2,960 al mes'],
      ['4 personas', '$3,575 al mes'],
      ['5 personas', '$4,191 al mes'],
      ['Cada persona extra', '+ $616'],
    ],
    maximosTitulo: 'Beneficio máximo mensual (2026)',
    maximos: [
      ['1 persona', '$298'],
      ['2 personas', '$546'],
      ['3 personas', '$785'],
      ['4 personas', '$994'],
      ['5 personas', '$1,183'],
      ['Cada persona extra', '+ $218'],
    ],
    nota: 'El monto real es el máximo menos el 30% de tu ingreso neto: depende de tus ingresos y lo decide el DSS.',
    enLineaTitulo: 'Tramitar en línea',
    enLineaTexto:
      'Puedes aplicar en línea en el portal oficial de beneficios de tu estado (en Carolina del Sur, el portal del DSS: benefitsportal.dss.sc.gov), por correo o fax, o en la oficina de tu condado. Aplicar es gratis.',
  },
  en: {
    titulo: 'Who can receive food stamps?',
    si: [
      'U.S. citizens and nationals.',
      'Permanent residents with 5 years or more, or with exceptions: under 18, blindness or disability, 40 work quarters, or military service.',
      'Cuban and Haitian entrants and people from COFA countries, under program rules.',
      'Citizen children in mixed households (children can receive even if their parents cannot).',
    ],
    no: [
      'People without documents, for themselves (but their citizen children can).',
      'People with temporary visas, DACA or TPS, for themselves.',
      'Residents with less than 5 years and no exception.',
      'Households with income over the limit.',
      'Students aged 18 to 49 who do not meet the study/work rules.',
      'ABAWD rule: adults 18 to 64 must work or train 80 hours a month; otherwise only 3 months of benefits in 3 years.',
    ],
    limitesTitulo: 'Gross income limits (130% — Oct 2026 to Sep 2027)',
    limites: [
      ['1 person', '$1,729 a month'],
      ['2 people', '$2,345 a month'],
      ['3 people', '$2,960 a month'],
      ['4 people', '$3,575 a month'],
      ['5 people', '$4,191 a month'],
      ['Each extra person', '+ $616'],
    ],
    maximosTitulo: 'Maximum monthly benefit (2026)',
    maximos: [
      ['1 person', '$298'],
      ['2 people', '$546'],
      ['3 people', '$785'],
      ['4 people', '$994'],
      ['5 people', '$1,183'],
      ['Each extra person', '+ $218'],
    ],
    nota: 'The real amount is the maximum minus 30% of your net income: it depends on your income and the DSS decides.',
    enLineaTitulo: 'Apply online',
    enLineaTexto:
      'You can apply online on your state\'s official benefits portal (in South Carolina, the DSS portal: benefitsportal.dss.sc.gov), by mail or fax, or at your county office. Applying is free.',
  },
};

export const WIC_QA = {
  es: {
    titulo: '¿Quiénes pueden recibir WIC?',
    si: [
      'Mujeres embarazadas.',
      'Mamás en posparto (6 meses, o 1 año si están lactando).',
      'Bebés y niños menores de 5 años.',
      'Familias con ingresos hasta 185% del nivel de pobreza.',
      'Si tienes SNAP, Medicaid o TANF, el requisito de ingresos ya se cumple.',
    ],
    no: [
      'Niños de 5 años o más.',
      'Adultos sin embarazo y sin niños menores de 5 años.',
      'Ingresos sobre 185% del nivel de pobreza.',
      'Personas que viven fuera del estado donde piden WIC.',
    ],
    queDaTitulo: '¿Qué da WIC?',
    queDa:
      'Alimentos específicos del programa con la tarjeta eWIC (leche, huevos, cereales, frutas y verduras — unos $26 por niño y $48 a $52 para mamás en frutas y verduras), apoyo de lactancia y pláticas de nutrición. No es dinero en efectivo. WIC y SNAP se pueden tener al mismo tiempo.',
  },
  en: {
    titulo: 'Who can receive WIC?',
    si: [
      'Pregnant women.',
      'Postpartum mothers (6 months, or 1 year if breastfeeding).',
      'Babies and children under 5.',
      'Families with income up to 185% of the poverty level.',
      'If you have SNAP, Medicaid or TANF, the income rule is already met.',
    ],
    no: [
      'Children age 5 or older.',
      'Adults who are not pregnant and have no children under 5.',
      'Income over 185% of the poverty level.',
      'People living outside the state where they apply for WIC.',
    ],
    queDaTitulo: 'What does WIC give?',
    queDa:
      'Specific program foods with the eWIC card (milk, eggs, cereals, fruits and vegetables — about $26 per child and $48 to $52 for mothers in fruits and vegetables), breastfeeding support and nutrition talks. It is not cash. WIC and SNAP can be received at the same time.',
  },
};

export const TRUMP_QA = {
  es: {
    titulo: 'La cuenta y el depósito de $1,000 son dos cosas distintas',
    texto:
      'La CUENTA se puede abrir para el niño que califica con el Formulario 4547. El DEPÓSITO de $1,000 lo hace el gobierno solo para niños ciudadanos nacidos entre el 1 de enero de 2025 y el 31 de diciembre de 2028. La familia puede aportar hasta $5,000 al año, pero no es obligatorio aportar para recibir el depósito si el niño califica.',
  },
  en: {
    titulo: 'The account and the $1,000 deposit are two different things',
    texto:
      'The ACCOUNT can be opened for a qualifying child with Form 4547. The $1,000 DEPOSIT is made by the government only for citizen children born between January 1, 2025 and December 31, 2028. The family may contribute up to $5,000 a year, but contributing is not required to receive the deposit if the child qualifies.',
  },
};

export const W7_DEPENDIENTES = {
  es: {
    titulo: '¿Y si quiero agregar dependientes?',
    intro: 'Un dependiente es un familiar que reclamas en tu declaración de impuestos. No basta con ser familia: la persona tiene que cumplir las reglas del IRS, y la misma persona no se puede reclamar en dos declaraciones.',
    puntos: [
      'Cada persona sin número de Seguro Social que necesite un ITIN lleva su propio Formulario W-7. Los W-7 se mandan junto con la declaración, no por separado, y la persona debe aparecer en esa declaración para un beneficio permitido por el IRS.',
      'Cada dependiente necesita probar quién es: pasaporte vigente, o documentos de la lista del IRS (originales o copias certificadas por quien los emitió; las copias notariadas no sirven). Si el dependiente vive en EE. UU., también puede tener que probar que vive aquí, por ejemplo con expediente escolar o médico, según la edad.',
      'Un familiar que vive en México o Canadá sí puede contar en algunos casos: el IRS permite dependientes residentes de México o Canadá. Pueden ser, por ejemplo, padres, abuelos, hermanos o hermanas, sobrinos, tíos o suegros; no necesitan vivir contigo.',
      'Lo que casi siempre decide es la manutención: tú tienes que pagar más de la mitad de sus gastos del año. Las remesas cuentan; guarda los comprobantes de envío. Por eso un sobrino normalmente no cuenta si lo mantienen sus papás, aunque el parentesco sí esté en la lista.',
      'También importa cuánto gana esa persona: su ingreso del año debe quedar abajo del límite que pone el IRS para ese año, y nadie más debe reclamarla.',
      'Si califica, puede haber un crédito por otros dependientes de hasta $500 por persona, pero no es automático ni garantizado: depende de tu declaración completa.',
      'Antes de presentar, confirma tu caso con un preparador de impuestos o con ayuda legal de bajo costo, sobre todo si es la primera vez que declaras.',
    ],
  },
  en: {
    titulo: 'What if I want to add dependents?',
    intro: 'A dependent is a family member you claim on your tax return. Being family is not enough: the person must meet the IRS rules, and the same person cannot be claimed on two returns.',
    puntos: [
      'Each person without a Social Security number who needs an ITIN needs their own Form W-7. The W-7 forms are sent with the tax return, not separately, and the person must appear on that return for an IRS-allowed tax benefit.',
      'Each dependent must prove who they are: a valid passport, or documents from the IRS list (originals or copies certified by the issuer; notarized copies do not work). If the dependent lives in the U.S., they may also have to prove they live here, for example with school or medical records, depending on age.',
      'A relative who lives in Mexico or Canada can count in some cases: the IRS allows dependents who are residents of Mexico or Canada. They may be, for example, parents, grandparents, brothers or sisters, nieces or nephews, aunts or uncles, or in-laws; they do not need to live with you.',
      'Support is usually what decides it: you must pay more than half of their expenses for the year. Remittances count; keep the sending receipts. That is why a niece or nephew normally does not count if their parents support them, even though the relationship is on the list.',
      'How much that person earns also matters: their income for the year must stay below the IRS limit for that year, and nobody else may claim them.',
      'If they qualify, there may be a credit for other dependents of up to $500 per person, but it is not automatic or guaranteed: it depends on your full return.',
      'Before filing, confirm your case with a tax preparer or low-cost legal help, especially if this is your first time filing.',
    ],
  },
};

// ── Licencia de manejar según el estado ─────────────────────────────────
// Fuente: NCSL, «States Offering Driver's Licenses to Immigrants» (lista
// verificada 2026-12-18): 19 estados + Washington D.C. dan licencia sin
// importar el estatus migratorio; Puerto Rico también. Carolina del Sur
// NO está en la lista: el SCDMV pide presencia legal (documentos de
// identidad/ciudadanía y número de Seguro Social, según sus materiales
// oficiales). Los documentos exactos y las cuotas varían por estado.

export const LICENCIA_QA = {
  es: {
    titulo: '¿Qué estados dan licencia sin importar el estatus?',
    intro:
      'Según la NCSL (la conferencia nacional de legislaturas de los estados), 19 estados y Washington D.C. dan licencia de manejar a sus residentes sin importar el estatus migratorio. Puerto Rico también la da. En los demás estados, la oficina de licencias pide prueba de presencia legal.',
    siTitulo: 'Estados que SÍ la dan:',
    si: 'California, Colorado, Connecticut, Delaware, Hawái, Illinois, Maryland, Massachusetts, Minnesota, Nevada, Nueva Jersey, Nuevo México, Nueva York, Oregón, Rhode Island, Utah, Vermont, Virginia y Washington, además de Washington D.C. y Puerto Rico.',
    noTitulo: 'El caso de Carolina del Sur:',
    no: 'Carolina del Sur NO está en esa lista: el SCDMV pide prueba de identidad y de ciudadanía o presencia legal, y número de Seguro Social. Sin estatus legal, no dan la licencia.',
    nota: 'En los estados que sí la dan, la licencia es solo para manejar: trae una marca de límites federales («Federal Limits Apply») y no sirve como identificación federal (no es REAL ID). Los documentos exactos varían por estado; lo común es pedir pasaporte o acta de nacimiento de tu país, o la matrícula consular, más comprobantes de que vives en el estado.',
  },
  en: {
    titulo: 'Which states issue a license regardless of status?',
    intro:
      'According to NCSL (the National Conference of State Legislatures), 19 states and Washington D.C. issue driver licenses to their residents regardless of immigration status. Puerto Rico does too. In the other states, the licensing office requires proof of lawful presence.',
    siTitulo: 'States that DO issue it:',
    si: 'California, Colorado, Connecticut, Delaware, Hawaii, Illinois, Maryland, Massachusetts, Minnesota, Nevada, New Jersey, New Mexico, New York, Oregon, Rhode Island, Utah, Vermont, Virginia and Washington, plus Washington D.C. and Puerto Rico.',
    noTitulo: 'The South Carolina case:',
    no: 'South Carolina is NOT on that list: the SCDMV requires proof of identity and of citizenship or lawful presence, plus a Social Security number. Without legal status, they do not issue the license.',
    nota: 'In the states that do issue it, the license is for driving only: it carries a federal limits mark ("Federal Limits Apply") and does not work as federal identification (it is not a REAL ID). The exact documents vary by state; most commonly they ask for a passport or birth certificate from your country, or a consular ID card, plus proof that you live in the state.',
  },
};

// Códigos de los estados (y D.C. y Puerto Rico) que dan licencia sin
// importar el estatus migratorio, según la lista de la NCSL.
export const LICENCIA_ESTADOS_SI = [
  'CA', 'CO', 'CT', 'DE', 'HI', 'IL', 'MD', 'MA', 'MN', 'NV',
  'NJ', 'NM', 'NY', 'OR', 'RI', 'UT', 'VT', 'VA', 'WA', 'DC', 'PR',
];

// Los 50 estados + D.C. + Puerto Rico, para reconocer el estado que la
// persona escribe (nombre en español o inglés, o la abreviatura).
export const ESTADOS_USA = [
  { codigo: 'AL', es: 'Alabama', en: 'Alabama' },
  { codigo: 'AK', es: 'Alaska', en: 'Alaska' },
  { codigo: 'AZ', es: 'Arizona', en: 'Arizona' },
  { codigo: 'AR', es: 'Arkansas', en: 'Arkansas' },
  { codigo: 'CA', es: 'California', en: 'California' },
  { codigo: 'CO', es: 'Colorado', en: 'Colorado' },
  { codigo: 'CT', es: 'Connecticut', en: 'Connecticut' },
  { codigo: 'DE', es: 'Delaware', en: 'Delaware' },
  { codigo: 'FL', es: 'Florida', en: 'Florida' },
  { codigo: 'GA', es: 'Georgia', en: 'Georgia' },
  { codigo: 'HI', es: 'Hawái', en: 'Hawaii' },
  { codigo: 'ID', es: 'Idaho', en: 'Idaho' },
  { codigo: 'IL', es: 'Illinois', en: 'Illinois' },
  { codigo: 'IN', es: 'Indiana', en: 'Indiana' },
  { codigo: 'IA', es: 'Iowa', en: 'Iowa' },
  { codigo: 'KS', es: 'Kansas', en: 'Kansas' },
  { codigo: 'KY', es: 'Kentucky', en: 'Kentucky' },
  { codigo: 'LA', es: 'Luisiana', en: 'Louisiana' },
  { codigo: 'ME', es: 'Maine', en: 'Maine' },
  { codigo: 'MD', es: 'Maryland', en: 'Maryland' },
  { codigo: 'MA', es: 'Massachusetts', en: 'Massachusetts' },
  { codigo: 'MI', es: 'Míchigan', en: 'Michigan' },
  { codigo: 'MN', es: 'Minnesota', en: 'Minnesota' },
  { codigo: 'MS', es: 'Misisipi', en: 'Mississippi' },
  { codigo: 'MO', es: 'Misuri', en: 'Missouri' },
  { codigo: 'MT', es: 'Montana', en: 'Montana' },
  { codigo: 'NE', es: 'Nebraska', en: 'Nebraska' },
  { codigo: 'NV', es: 'Nevada', en: 'Nevada' },
  { codigo: 'NH', es: 'Nuevo Hampshire', en: 'New Hampshire' },
  { codigo: 'NJ', es: 'Nueva Jersey', en: 'New Jersey' },
  { codigo: 'NM', es: 'Nuevo México', en: 'New Mexico' },
  { codigo: 'NY', es: 'Nueva York', en: 'New York' },
  { codigo: 'NC', es: 'Carolina del Norte', en: 'North Carolina' },
  { codigo: 'ND', es: 'Dakota del Norte', en: 'North Dakota' },
  { codigo: 'OH', es: 'Ohio', en: 'Ohio' },
  { codigo: 'OK', es: 'Oklahoma', en: 'Oklahoma' },
  { codigo: 'OR', es: 'Oregón', en: 'Oregon' },
  { codigo: 'PA', es: 'Pensilvania', en: 'Pennsylvania' },
  { codigo: 'RI', es: 'Rhode Island', en: 'Rhode Island' },
  { codigo: 'SC', es: 'Carolina del Sur', en: 'South Carolina' },
  { codigo: 'SD', es: 'Dakota del Sur', en: 'South Dakota' },
  { codigo: 'TN', es: 'Tennessee', en: 'Tennessee' },
  { codigo: 'TX', es: 'Texas', en: 'Texas' },
  { codigo: 'UT', es: 'Utah', en: 'Utah' },
  { codigo: 'VT', es: 'Vermont', en: 'Vermont' },
  { codigo: 'VA', es: 'Virginia', en: 'Virginia' },
  { codigo: 'WA', es: 'Washington', en: 'Washington' },
  { codigo: 'WV', es: 'Virginia Occidental', en: 'West Virginia' },
  { codigo: 'WI', es: 'Wisconsin', en: 'Wisconsin' },
  { codigo: 'WY', es: 'Wyoming', en: 'Wyoming' },
  { codigo: 'DC', es: 'Washington D.C.', en: 'Washington D.C.' },
  { codigo: 'PR', es: 'Puerto Rico', en: 'Puerto Rico' },
];

// Rangos de los primeros 3 dígitos del código postal (ZIP) por estado,
// para adivinar el estado cuando la persona escribe solo su ZIP.
export const ZIP_ESTADO = [
  [5, 5, 'NY'], [6, 9, 'PR'], [10, 27, 'MA'], [28, 29, 'RI'],
  [30, 38, 'NH'], [39, 49, 'ME'], [50, 59, 'VT'], [60, 69, 'CT'],
  [70, 89, 'NJ'], [100, 149, 'NY'], [150, 196, 'PA'], [197, 199, 'DE'],
  [200, 200, 'DC'], [201, 201, 'VA'], [202, 205, 'DC'], [206, 219, 'MD'],
  [220, 246, 'VA'], [247, 268, 'WV'], [270, 289, 'NC'], [290, 299, 'SC'],
  [300, 319, 'GA'], [320, 349, 'FL'], [350, 369, 'AL'], [370, 385, 'TN'],
  [386, 397, 'MS'], [398, 399, 'GA'], [400, 427, 'KY'], [430, 459, 'OH'],
  [460, 479, 'IN'], [480, 499, 'MI'], [500, 528, 'IA'], [530, 549, 'WI'],
  [550, 567, 'MN'], [570, 577, 'SD'], [580, 588, 'ND'], [590, 599, 'MT'],
  [600, 629, 'IL'], [630, 658, 'MO'], [660, 679, 'KS'], [680, 699, 'NE'],
  [700, 714, 'LA'], [716, 729, 'AR'], [730, 749, 'OK'], [750, 799, 'TX'],
  [800, 816, 'CO'], [820, 831, 'WY'], [832, 838, 'ID'], [840, 847, 'UT'],
  [850, 865, 'AZ'], [870, 884, 'NM'], [885, 885, 'TX'], [889, 898, 'NV'],
  [900, 961, 'CA'], [967, 968, 'HI'], [970, 979, 'OR'], [980, 994, 'WA'],
  [995, 999, 'AK'],
];
