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
