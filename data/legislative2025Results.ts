export type Legislative2025CategoryResult = {
  category: "Diputados nacionales" | "Senadores nacionales";
  emitted: number;
  affirmative: number;
  sourceReportedAffirmative?: number;
  blank: number;
  nullVotes: number;
  challengedValidIncludedInAffirmative: number;
  identityChallengedNullIncludedInNull: number;
  partyVotes: { name: string; votes: number }[];
};

export type Legislative2025DistrictResult = {
  jurisdiction: string;
  actaNumber: string;
  actaDate: string;
  sourceUrl: string;
  examinedPollingStations: number | null;
  registeredVoters: number | null;
  voters: number | null;
  participationPct: number | null;
  categories: Legislative2025CategoryResult[];
  validation: {
    deputyPartyVotesMatchAffirmative: boolean;
    senatePartyVotesMatchAffirmative: boolean;
    categoryTotalsMatchEmitted: boolean;
    sourceReportedAffirmativeMatchesPartySum?: boolean;
  };
  status: "transcribed-primary-source-validated" | "transcribed-primary-source-review-required";
  note: string;
};

const entreRiosSource =
  "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/ENTRE%20RIOS.pdf";

const entreRiosCategories: Legislative2025CategoryResult[] = [
  {
    category: "Senadores nacionales",
    emitted: 821063,
    affirmative: 766783,
    blank: 27826,
    nullVotes: 26454,
    challengedValidIncludedInAffirmative: 859,
    identityChallengedNullIncludedInNull: 26,
    partyVotes: [
      { name: "Movimiento al Socialismo", votes: 9970 },
      { name: "Nueva Izquierda", votes: 14603 },
      { name: "Unión Popular Federal", votes: 13964 },
      { name: "Ahora 503", votes: 27988 },
      { name: "Partido Socialista", votes: 24459 },
      { name: "Fuerza Entre Ríos", votes: 273753 },
      { name: "Alianza La Libertad Avanza", votes: 402046 },
    ],
  },
  {
    category: "Diputados nacionales",
    emitted: 821063,
    affirmative: 714079,
    blank: 85251,
    nullVotes: 21733,
    challengedValidIncludedInAffirmative: 862,
    identityChallengedNullIncludedInNull: 26,
    partyVotes: [
      { name: "Movimiento al Socialismo", votes: 8380 },
      { name: "Nueva Izquierda", votes: 18001 },
      { name: "Unión Popular Federal", votes: 12645 },
      { name: "Ahora 503", votes: 25473 },
      { name: "Partido Socialista", votes: 26148 },
      { name: "Fuerza Entre Ríos", votes: 245691 },
      { name: "Alianza La Libertad Avanza", votes: 377741 },
    ],
  },
  {
    jurisdiction: "Santa Fe",
    actaNumber: "10",
    actaDate: "2025-10-30",
    sourceUrl: santaFeSource,
    examinedPollingStations: 8425,
    registeredVoters: 2879963,
    voters: 1807816,
    participationPct: 62.77,
    categories: [santaFeCategory],
    validation: {
      deputyPartyVotesMatchAffirmative:
        sumPartyVotes(santaFeCategory) === santaFeCategory.affirmative,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted:
        santaFeCategory.affirmative +
          santaFeCategory.blank +
          santaFeCategory.nullVotes ===
        santaFeCategory.emitted,
      sourceReportedAffirmativeMatchesPartySum:
        santaFeCategory.sourceReportedAffirmative ===
        sumPartyVotes(santaFeCategory),
    },
    status: "transcribed-primary-source-review-required",
    note:
      "Transcripción del Acta N.º 10 de la Junta Electoral Nacional de Santa Fe (30/10/2025). El acta impresa informa 1.720.898 votos afirmativos, pero la suma de las 16 agrupaciones es 1.680.528 y coincide con el total emitido menos blancos y nulos. Se conserva el valor impreso como sourceReportedAffirmative y se muestra el total conciliado por suma de agrupaciones; la discrepancia de 40.370 votos (igual al voto en blanco) requiere aclaración documental antes de marcar este distrito como validado. El acta cubre Diputados nacionales; Santa Fe no renovó Senado nacional en 2025.",
  },
];

const sumPartyVotes = (category: Legislative2025CategoryResult) =>
  category.partyVotes.reduce((sum, party) => sum + party.votes, 0);

const senate = entreRiosCategories.find(
  (category) => category.category === "Senadores nacionales",
)!;
const deputies = entreRiosCategories.find(
  (category) => category.category === "Diputados nacionales",
)!;



const santaFeSource =
  "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SANTA%20FE.pdf";

const santaFePartyVotes = [
  { name: "La Libertad Avanza", votes: 684533 },
  { name: "Fuerza Patria", votes: 483403 },
  { name: "Provincias Unidas", votes: 308470 },
  { name: "Frente Amplio por la Soberanía", votes: 53564 },
  { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 30572 },
  { name: "Nuevas Ideas", votes: 20561 },
  { name: "Coalición Cívica - ARI", votes: 14579 },
  { name: "Igualdad y Participación", votes: 14323 },
  { name: "Defendamos Santa Fe", votes: 13766 },
  { name: "Partido Fe", votes: 10244 },
  { name: "Movimiento al Socialismo", votes: 10050 },
  { name: "Política Obrera", votes: 9653 },
  { name: "Republicanos Unidos", votes: 9369 },
  { name: "Compromiso Federal", votes: 7561 },
  { name: "Partido Autonomista", votes: 6011 },
  { name: "Movimiento Independiente Renovador", votes: 3869 },
];

const santaFePartyTotal = santaFePartyVotes.reduce(
  (sum, party) => sum + party.votes,
  0,
);

const santaFeCategory: Legislative2025CategoryResult = {
  category: "Diputados nacionales",
  emitted: 1807816,
  affirmative: santaFePartyTotal,
  sourceReportedAffirmative: 1720898,
  blank: 40370,
  nullVotes: 86918,
  challengedValidIncludedInAffirmative: 0,
  identityChallengedNullIncludedInNull: 0,
  partyVotes: santaFePartyVotes,
};

export const legislative2025DistrictResults: Legislative2025DistrictResult[] = [
  {
    jurisdiction: "Entre Ríos",
    actaNumber: "229",
    actaDate: "2025-11-11",
    sourceUrl: entreRiosSource,
    examinedPollingStations: 3469,
    registeredVoters: 1162608,
    voters: 821063,
    participationPct: 70.62,
    categories: entreRiosCategories,
    validation: {
      deputyPartyVotesMatchAffirmative:
        sumPartyVotes(deputies) === deputies.affirmative,
      senatePartyVotesMatchAffirmative:
        sumPartyVotes(senate) === senate.affirmative,
      sourceReportedAffirmativeMatchesPartySum: true,
      categoryTotalsMatchEmitted: entreRiosCategories.every(
        (category) =>
          category.affirmative + category.blank + category.nullVotes ===
          category.emitted,
      ),
    },
    status: "transcribed-primary-source-validated",
    note:
      "Transcripción del Acta N.º 229 de la Junta Electoral Nacional de Entre Ríos. Los votos recurridos declarados válidos están incluidos en los afirmativos; los votos de identidad impugnada declarados nulos están incluidos en los nulos. No deben sumarse nuevamente a los totales.",
  },

  {
    jurisdiction: "Córdoba",
    actaNumber: "21 (PDF rotulado 22)",
    actaDate: "2025-11-03",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/CORDOBA.pdf",
    examinedPollingStations: null,
    registeredVoters: 3153740,
    voters: 2036177,
    participationPct: 64.56,
    categories: [{
      category: "Diputados nacionales",
      emitted: 2036177,
      affirmative: 1953503,
      blank: 29904,
      nullVotes: 52770,
      challengedValidIncludedInAffirmative: 0,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Partido Libertario", votes: 93286 },
        { name: "Alianza Fuerza Patria", votes: 99323 },
        { name: "Alianza Ciudadanos", votes: 10444 },
        { name: "Unión Popular Federal", votes: 2605 },
        { name: "Alianza Encuentro por la República", votes: 31848 },
        { name: "Frente Federal de Acción Solidaria", votes: 3894 },
        { name: "Política Abierta para la Integridad Social", votes: 6531 },
        { name: "Alianza Córdoba te Quiero", votes: 4657 },
        { name: "Partido Demócrata", votes: 5049 },
        { name: "Acción para el Cambio", votes: 5041 },
        { name: "Defendamos Córdoba", votes: 170837 },
        { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 39545 },
        { name: "Alianza La Libertad Avanza", votes: 829022 },
        { name: "Unión Cívica Radical", votes: 62863 },
        { name: "Pro-Propuesta Republicana", votes: 11319 },
        { name: "Movimiento Avanzada Socialista", votes: 4509 },
        { name: "Fe", votes: 16885 },
        { name: "Alianza Provincias Unidas", votes: 555845 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta de la Junta Electoral Nacional de Córdoba, firmada el 03/11/2025. El cuerpo del PDF identifica el documento como Acta Número 21, mientras que el título del archivo publicado por la CNE lo rotula Acta 22; se conserva esta diferencia de identificación para trazabilidad. Los 18 subtotales por agrupación suman 1.953.503 afirmativos; afirmativos + blancos + nulos = 2.036.177 emitidos. El acta corresponde a Diputados nacionales.",
  },
  {
    jurisdiction: "Jujuy",
    actaNumber: "18",
    actaDate: "2025-10-30",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/JUJUY.pdf",
    examinedPollingStations: 1808,
    registeredVoters: 605535,
    voters: 426235,
    participationPct: 70.39,
    categories: [{
      category: "Diputados nacionales",
      emitted: 426235,
      affirmative: 408817,
      blank: 4415,
      nullVotes: 13003,
      challengedValidIncludedInAffirmative: 135,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 40300 },
        { name: "Frente Jujuy Crece", votes: 81825 },
        { name: "Frente Primero Jujuy Avanza", votes: 61777 },
        { name: "Frente Fuerza Patria", votes: 63443 },
        { name: "Frente Liberal", votes: 5701 },
        { name: "Alianza La Libertad Avanza", votes: 152438 },
        { name: "Transformación Libertaria", votes: 3333 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 18 de la Junta Electoral Nacional de Jujuy (30/10/2025). La suma de las siete agrupaciones coincide con 408.817 afirmativos y los totales de categoría cierran en 426.235 emitidos. El acta informa por separado 135 recurridos válidos, 408 recurridos declarados nulos y 14 recurridos declarados blancos; estas cantidades no se agregan otra vez a los totales de votos.",
  },
  {
    jurisdiction: "Neuquén",
    actaNumber: "6",
    actaDate: "2025-11-04",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/NEUQUEN.pdf",
    examinedPollingStations: 1749,
    registeredVoters: 584622,
    voters: 438793,
    participationPct: 75.06,
    categories: [
      {
        category: "Senadores nacionales",
        emitted: 438824,
        affirmative: 408339,
        blank: 16038,
        nullVotes: 14447,
        challengedValidIncludedInAffirmative: 377,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Fuerza Libertaria", votes: 23314 },
          { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 19358 },
          { name: "Fuerza Patria", votes: 56913 },
          { name: "Desarrollo Ciudadano", votes: 5866 },
          { name: "Más por Neuquén", votes: 32703 },
          { name: "La Libertad Avanza", votes: 145593 },
          { name: "La Neuquinidad", votes: 120553 },
          { name: "Movimiento al Socialismo", votes: 4039 },
        ],
      },
      {
        category: "Diputados nacionales",
        emitted: 438824,
        affirmative: 384993,
        blank: 42021,
        nullVotes: 11810,
        challengedValidIncludedInAffirmative: 336,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Fuerza Libertaria", votes: 27680 },
          { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 17316 },
          { name: "Fuerza Patria", votes: 50599 },
          { name: "Desarrollo Ciudadano", votes: 8247 },
          { name: "Más por Neuquén", votes: 23401 },
          { name: "La Libertad Avanza", votes: 128509 },
          { name: "La Neuquinidad", votes: 121504 },
          { name: "Movimiento al Socialismo", votes: 3295 },
          { name: "Instrumento Electoral por la Unidad Popular", votes: 4442 },
        ],
      },
    ],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-review-required",
    note: "Transcripción del Acta N.º 6 de la Junta Electoral Nacional de Neuquén (04/11/2025). Las sumas por agrupación coinciden con los afirmativos en ambas categorías y los totales de cada categoría cierran en 438.824. Sin embargo, el encabezado del acta informa 438.793 votantes, 31 menos que los votos emitidos consignados en el detalle de ambas categorías. Se conserva la cifra del encabezado y se marca el distrito para revisión documental.",
  },

  {
    jurisdiction: "San Luis",
    actaNumber: "20 (cómputo incorporado al Acta 19)",
    actaDate: "2025-10-30",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SAN%20LUIS.pdf",
    examinedPollingStations: null,
    registeredVoters: null,
    voters: null,
    participationPct: null,
    categories: [{
      category: "Diputados nacionales",
      emitted: 276942,
      affirmative: 260110,
      blank: 5954,
      nullVotes: 10878,
      challengedValidIncludedInAffirmative: 0,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Frente Pueblo", votes: 17699 },
        { name: "Frente Justicialista", votes: 86942 },
        { name: "Movimiento al Socialismo", votes: 2920 },
        { name: "Provincias Unidas", votes: 9591 },
        { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 9104 },
        { name: "Alianza La Libertad Avanza", votes: 133854 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 20 de la Junta Electoral Nacional de San Luis (30/10/2025). La Junta informa que incorporó los resultados definitivos de electores privados de libertad y residentes en el exterior. Las seis agrupaciones suman 260.110 afirmativos y afirmativos + blancos + nulos = 276.942 emitidos. El acta consultada no informa el padrón, cantidad de votantes ni número de mesas en su texto de cómputo; esos campos se dejan como dato no disponible y no se estiman.",
  },

  {
    jurisdiction: "Corrientes",
    actaNumber: "16",
    actaDate: "2025-10-03",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/CORRIENTES.pdf",
    examinedPollingStations: null,
    registeredVoters: 651679,
    voters: 570925,
    participationPct: 59.99,
    categories: [{
      category: "Diputados nacionales",
      emitted: 570925,
      affirmative: 548814,
      sourceReportedAffirmative: 556925,
      blank: 8111,
      nullVotes: 14000,
      challengedValidIncludedInAffirmative: 146,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Alianza La Libertad Avanza", votes: 179430 },
        { name: "Vamos Corrientes", votes: 185990 },
        { name: "Corrientes Nos Une", votes: 20259 },
        { name: "Fuerza Patria", votes: 155416 },
        { name: "Ahora", votes: 7719 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
      sourceReportedAffirmativeMatchesPartySum: false,
    },
    status: "transcribed-primary-source-review-required",
    note: "Transcripción del Acta N.º 16 de la Junta Electoral Nacional de Corrientes (03/10/2025). El acta informa 2.807 mesas ordinarias más una mesa de electores privados de libertad y otra de residentes en el exterior; 651.679 electores habilitados, 570.925 votantes y 59,99% de participación. El total afirmativo impreso (556.925) excede en 8.111 la suma de las cinco agrupaciones (548.814), diferencia idéntica a los votos en blanco. La suma de agrupaciones + blancos + nulos sí cierra en 570.925. Se conserva el valor impreso en sourceReportedAffirmative y el distrito queda pendiente de aclaración, sin corregir silenciosamente el acta.",
  },

  {
    jurisdiction: "Buenos Aires",
    actaNumber: "26",
    actaDate: "2025-11-06",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/BUENOS%20AIRES.pdf",
    examinedPollingStations: 38760,
    registeredVoters: 13506058,
    voters: 9127527,
    participationPct: 67.58,
    categories: [{
      category: "Diputados nacionales",
      emitted: 9127527,
      affirmative: 8809851,
      blank: 105964,
      nullVotes: 211712,
      challengedValidIncludedInAffirmative: 0,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Alianza La Libertad Avanza", votes: 3649988 },
        { name: "Partido Nuevo Buenos Aires", votes: 117149 },
        { name: "Liber.AR", votes: 16171 },
        { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 443254 },
        { name: "Frente Patriota Federal", votes: 105900 },
        { name: "Unión Liberal", votes: 38796 },
        { name: "Alianza Fuerza Patria", votes: 3620634 },
        { name: "Coalición Cívica A.R.I.", votes: 68195 },
        { name: "Movimiento Político Social y Cultural Proyecto Sur", votes: 52448 },
        { name: "Propuesta Federal para el Cambio", votes: 246246 },
        { name: "Alianza Provincias Unidas", votes: 215585 },
        { name: "Alianza Potencia", votes: 61488 },
        { name: "Alianza Unión Federal", votes: 79215 },
        { name: "Alianza Nuevos Aires", votes: 45634 },
        { name: "Movimiento Avanzada Socialista", votes: 49148 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 26 de la Junta Electoral Nacional del distrito Buenos Aires (06/11/2025). El acta informa 38.760 mesas de votación, 13.506.058 electores habilitados y 9.127.527 votantes (67,58%). Las 15 agrupaciones suman 8.809.851 votos afirmativos; afirmativos + blancos (105.964) + nulos (211.712) = 9.127.527 emitidos.",
  },
  {
    jurisdiction: "Chaco",
    actaNumber: "11",
    actaDate: "2025-10-31",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/CHACO.pdf",
    examinedPollingStations: 2979,
    registeredVoters: 1015299,
    voters: 662409,
    participationPct: 65.24,
    categories: [
      {
        category: "Senadores nacionales",
        emitted: 662409,
        affirmative: 636663,
        blank: 14580,
        nullVotes: 11166,
        challengedValidIncludedInAffirmative: 601,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Proyecto Sur", votes: 4724 },
          { name: "Partido del Obrero", votes: 10241 },
          { name: "NEPAR", votes: 6469 },
          { name: "La Libertad Avanza", votes: 292177 },
          { name: "Frente Integrador", votes: 8873 },
          { name: "Vamos Chaco", votes: 15776 },
          { name: "Partido Dignidad Popular", votes: 4132 },
          { name: "Fuerza Patria", votes: 288771 },
          { name: "Partido Polo Social - Movimiento de Bases", votes: 1624 },
          { name: "UNIR", votes: 3876 },
        ],
      },
      {
        category: "Diputados nacionales",
        emitted: 662409,
        affirmative: 584643,
        blank: 68353,
        nullVotes: 9413,
        challengedValidIncludedInAffirmative: 572,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Proyecto Sur", votes: 6370 },
          { name: "Partido del Obrero", votes: 7898 },
          { name: "NEPAR", votes: 6397 },
          { name: "La Libertad Avanza", votes: 266402 },
          { name: "Frente Integrador", votes: 13773 },
          { name: "Vamos Chaco", votes: 17800 },
          { name: "Partido Dignidad Popular", votes: 3684 },
          { name: "Fuerza Patria", votes: 256077 },
          { name: "Partido Polo Social - Movimiento de Bases", votes: 1950 },
          { name: "UNIR", votes: 4292 },
        ],
      },
    ],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 11 de la Junta Electoral Nacional del Chaco (31/10/2025). Informa 2.979 mesas, 1.015.299 electores habilitados, 662.409 votantes y 65,24% de participación. Las agrupaciones suman 636.663 afirmativos para Senado y 584.643 para Diputados; ambas categorías cierran en 662.409 votos emitidos. Los 572 votos recurridos y 29 votos impugnados declarados válidos se informan como subconjuntos de los afirmativos, no se suman nuevamente.",
  },

  {
    jurisdiction: "Catamarca",
    actaNumber: "17",
    actaDate: "2025-11-03",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/CATAMARCA.pdf",
    examinedPollingStations: 1470,
    registeredVoters: 348002,
    voters: 235296,
    participationPct: 67.61,
    categories: [{
      category: "Diputados nacionales",
      emitted: 235296,
      affirmative: 220737,
      blank: 7991,
      nullVotes: 6568,
      challengedValidIncludedInAffirmative: 0,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Movimiento de Integración y Desarrollo - MID", votes: 6516 },
        { name: "Fuerza Patria", votes: 100961 },
        { name: "Primero Catamarca", votes: 6883 },
        { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 4269 },
        { name: "Alianza La Libertad Avanza", votes: 74423 },
        { name: "Hacemos Renacer Catamarca", votes: 6801 },
        { name: "Somos Provincia Unidas Catamarca", votes: 14111 },
        { name: "Política Obrera", votes: 3777 },
        { name: "Frente Patriota Federal", votes: 2996 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 17 de la Junta Electoral Nacional de Catamarca (03/11/2025). Informa 1.470 mesas, 348.002 electores habilitados, 235.296 votantes y 67,61% de participación. Las nueve agrupaciones suman 220.737 afirmativos; con 7.991 blancos y 6.568 nulos se concilian los 235.296 emitidos.",
  },
  {
    jurisdiction: "Chubut",
    actaNumber: "05/2025",
    actaDate: "2025-11-04",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/CHUBUT.pdf",
    examinedPollingStations: 1452,
    registeredVoters: 487984,
    voters: 341614,
    participationPct: 70.01,
    categories: [{
      category: "Diputados nacionales",
      emitted: 341614,
      affirmative: 318660,
      blank: 8391,
      nullVotes: 14563,
      challengedValidIncludedInAffirmative: 152,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Partido Libertario", votes: 13891 },
        { name: "GEN", votes: 4498 },
        { name: "Frente Unidos Podemos", votes: 88904 },
        { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 16267 },
        { name: "Despierta Chubut", votes: 64008 },
        { name: "La Libertad Avanza", votes: 89982 },
        { name: "Partido Independiente del Chubut", votes: 6406 },
        { name: "La Fuerza del Trabajo Chubutense", votes: 34704 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 05/2025 de la Junta Electoral Nacional de Chubut (04/11/2025). Informa 1.452 mesas, 487.984 electores, 341.614 votantes y 70,01% de participación. Las ocho agrupaciones suman 318.660 afirmativos; con 8.391 blancos y 14.563 nulos se concilian los 341.614 emitidos. El acta registra 138 recurridos válidos y 14 impugnados válidos como subconjuntos de los afirmativos.",
  },

  {
    jurisdiction: "Formosa",
    actaNumber: "25",
    actaDate: "2025-11-18",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/FORMOSA.pdf",
    examinedPollingStations: 1512,
    registeredVoters: 495483,
    voters: 335282,
    participationPct: 67.67,
    categories: [{
      category: "Diputados nacionales",
      emitted: 335282,
      affirmative: 327855,
      blank: 3343,
      nullVotes: 4084,
      challengedValidIncludedInAffirmative: 0,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Principios y Convicción", votes: 3266 },
        { name: "Partido del Obrero", votes: 3640 },
        { name: "Frente de la Victoria", votes: 191267 },
        { name: "Alianza La Libertad Avanza", votes: 117638 },
        { name: "Juntos por la Libertad y la República", votes: 12044 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 25 de la Junta Electoral Nacional de Formosa (18/11/2025). El acta informa 1.512 mesas ordinarias, más una mesa de electores privados de libertad y otra de residentes en el exterior; 495.483 electores habilitados, 335.282 votantes y 67,67% de participación. Las cinco agrupaciones suman 327.855 afirmativos; con 3.343 blancos y 4.084 nulos cierran los 335.282 emitidos.",
  },
  {
    jurisdiction: "La Pampa",
    actaNumber: "Ocho (8)",
    actaDate: "2025-10-30",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/LA%20PAMPA.pdf",
    examinedPollingStations: 915,
    registeredVoters: 306139,
    voters: 209377,
    participationPct: 68.39,
    categories: [{
      category: "Diputados nacionales",
      emitted: 209377,
      affirmative: 202761,
      blank: 2595,
      nullVotes: 4021,
      challengedValidIncludedInAffirmative: 0,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Frente Defendemos La Pampa", votes: 90500 },
        { name: "Alianza La Libertad Avanza", votes: 88247 },
        { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 4170 },
        { name: "Cambia La Pampa", votes: 17428 },
        { name: "Movimiento al Socialismo", votes: 2416 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º Ocho de la Junta Electoral Nacional de La Pampa (30/10/2025). El acta informa 915 mesas ordinarias, más las mesas correspondientes a electores privados de libertad y residentes en el exterior; 306.139 electores habilitados, 209.377 votantes y 68,39% de participación. Las cinco agrupaciones suman 202.761 afirmativos; con 2.595 blancos y 4.021 nulos cierran los 209.377 emitidos.",
  },
  {
    jurisdiction: "La Rioja",
    actaNumber: "Catorce (14)",
    actaDate: "2025-10-30",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/LA%20RIOJA.pdf",
    examinedPollingStations: 1324,
    registeredVoters: 310504,
    voters: 216852,
    participationPct: 69.84,
    categories: [{
      category: "Diputados nacionales",
      emitted: 216852,
      affirmative: 208354,
      sourceReportedAffirmative: 208354,
      blank: 3832,
      nullVotes: 4666,
      challengedValidIncludedInAffirmative: 0,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Unión Cívica Radical", votes: 11709 },
        { name: "Federales Defendamos La Rioja", votes: 90892 },
        { name: "Provincias Unidas", votes: 6859 },
        { name: "Las Fuerzas del Centro", votes: 2965 },
        { name: "La Libertad Avanza", votes: 89960 },
        { name: "Republicanos Unidos", votes: 1910 },
        { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 4063 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: false,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
      sourceReportedAffirmativeMatchesPartySum: false,
    },
    status: "transcribed-primary-source-review-required",
    note: "Transcripción del Acta N.º Catorce de la Junta Electoral Nacional de La Rioja (30/10/2025). El acta informa 1.324 mesas, 310.504 electores habilitados, 216.852 votantes y 69,84% de participación. El total afirmativo impreso es 208.354; la suma de las siete agrupaciones transcritas da 208.358, una diferencia de cuatro votos. Afirmativos + 3.832 blancos + 4.666 nulos sí cierran en 216.852 emitidos. Se preserva el total del acta y queda pendiente revisión de la tabla de agrupaciones.",
  },
  {
    jurisdiction: "Mendoza",
    actaNumber: "22",
    actaDate: "2025-11-05",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/MENDOZA.pdf",
    examinedPollingStations: 4445,
    registeredVoters: 1555582,
    voters: 1067366,
    participationPct: 68.65,
    categories: [{
      category: "Diputados nacionales",
      emitted: 1067366,
      affirmative: 1009980,
      blank: 26099,
      nullVotes: 31287,
      challengedValidIncludedInAffirmative: 0,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Fuerza Justicialista Mendoza", votes: 254447 },
        { name: "Frente Verde", votes: 80597 },
        { name: "Protectora Fuerza Política", votes: 10186 },
        { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 34922 },
        { name: "Movimiento al Socialismo", votes: 3660 },
        { name: "Frente Libertario Demócrata", votes: 54455 },
        { name: "Alianza Defendamos Mendoza - Provincias Unidas", votes: 29120 },
        { name: "Alianza La Libertad Avanza", votes: 542593 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 22 de la Junta Electoral Nacional de Mendoza (05/11/2025). El acta informa 4.445 mesas ordinarias, más dos mesas correspondientes a electores privados de libertad y residentes en el exterior; 1.555.582 electores habilitados, 1.067.366 votantes y 68,65% de participación. Las ocho agrupaciones suman 1.009.980 afirmativos; con 26.099 blancos y 31.287 nulos cierran los 1.067.366 emitidos.",
  },
];