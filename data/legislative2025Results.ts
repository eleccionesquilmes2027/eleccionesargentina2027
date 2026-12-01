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

  {
    jurisdiction: "Misiones",
    actaNumber: "10",
    actaDate: "2025-10-31",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/MISIONES.pdf",
    examinedPollingStations: 2931,
    registeredVoters: 1013980,
    voters: 628801,
    participationPct: 62.01,
    categories: [{
      category: "Diputados nacionales",
      emitted: 628809,
      affirmative: 605513,
      blank: 8860,
      nullVotes: 14436,
      challengedValidIncludedInAffirmative: 146,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "Partido del Obrero", votes: 8596 },
        { name: "Partido Fe", votes: 25912 },
        { name: "Renovador de la Concordia Neo", votes: 182107 },
        { name: "Partido Libertario", votes: 13440 },
        { name: "Unión Cívica Radical", votes: 22936 },
        { name: "Partido de la Concertación Forja", votes: 3482 },
        { name: "Alianza La Libertad Avanza", votes: 224583 },
        { name: "Por la Vida y los Valores, por un Nuevo Octubre", votes: 7687 },
        { name: "Fuerza Patria", votes: 56940 },
        { name: "Activar", votes: 9247 },
        { name: "Frente Popular Agrario y Social", votes: 50583 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-review-required",
    note: "Transcripción del Acta N.º 10 de la Junta Electoral Nacional de Misiones (31/10/2025). El acta informa 2.931 mesas, 1.013.980 electores habilitados y 628.801 votantes (62,01%). En el apartado de resultados consigna 628.809 votos emitidos, 605.513 afirmativos, 8.860 blancos y 14.436 nulos; las once agrupaciones suman exactamente los 605.513 afirmativos y los totales de categoría cierran en 628.809. Se preserva la diferencia de ocho votos entre votantes del encabezado y votos emitidos del cómputo, por lo que queda pendiente aclaración.",
  },
  {
    jurisdiction: "Río Negro",
    actaNumber: "170",
    actaDate: "2025-11-01",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/RIO%20NEGRO.pdf",
    examinedPollingStations: 1846,
    registeredVoters: 616451,
    voters: 427896,
    participationPct: 69.41,
    categories: [
      {
        category: "Senadores nacionales",
        emitted: 427896,
        affirmative: 404581,
        blank: 10305,
        nullVotes: 13010,
        challengedValidIncludedInAffirmative: 0,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Movimiento al Socialismo - MAS", votes: 4963 },
          { name: "PRO - Propuesta Republicana", votes: 18759 },
          { name: "Primero Río Negro", votes: 11991 },
          { name: "Juntos Defendemos Río Negro", votes: 109339 },
          { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 13322 },
          { name: "Fuerza Patria", votes: 124233 },
          { name: "Alianza La Libertad Avanza", votes: 121974 },
        ],
      },
      {
        category: "Diputados nacionales",
        emitted: 427896,
        affirmative: 384305,
        blank: 32858,
        nullVotes: 10733,
        challengedValidIncludedInAffirmative: 0,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Movimiento al Socialismo - MAS", votes: 5061 },
          { name: "PRO - Propuesta Republicana", votes: 10538 },
          { name: "Primero Río Negro", votes: 11222 },
          { name: "Juntos Defendemos Río Negro", votes: 100694 },
          { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 11922 },
          { name: "Fuerza Patria", votes: 113311 },
          { name: "Alianza La Libertad Avanza", votes: 131557 },
        ],
      },
    ],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 170 de la Junta Electoral Nacional de Río Negro (01/11/2025). Informa 1.846 mesas nacionales, 616.451 electores y 427.896 votantes (69,41%). Senado: 404.581 afirmativos, 10.305 blancos y 13.010 nulos. Diputados: 384.305 afirmativos, 32.858 blancos y 10.733 nulos. Las siete agrupaciones de cada categoría concilian exactamente con sus afirmativos y ambas cierran en 427.896 emitidos.",
  },
  {
    jurisdiction: "Salta",
    actaNumber: "15",
    actaDate: "2025-11-05",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SALTA.pdf",
    examinedPollingStations: 3373,
    registeredVoters: 1122179,
    voters: 743821,
    participationPct: 66.28,
    categories: [
      {
        category: "Senadores nacionales",
        emitted: 743821,
        affirmative: 689899,
        blank: 29815,
        nullVotes: 24107,
        challengedValidIncludedInAffirmative: 700,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Primero los Salteños", votes: 194619 },
          { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 16940 },
          { name: "Fuerza Patria", votes: 94691 },
          { name: "Unión Cívica Radical", votes: 16143 },
          { name: "Movimiento al Socialismo", votes: 3653 },
          { name: "Partido de la Victoria", votes: 58373 },
          { name: "Política Obrera", votes: 12381 },
          { name: "La Libertad Avanza", votes: 284809 },
          { name: "Partido Renacer", votes: 8290 },
        ],
      },
      {
        category: "Diputados nacionales",
        emitted: 743821,
        affirmative: 640652,
        blank: 82812,
        nullVotes: 20357,
        challengedValidIncludedInAffirmative: 644,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Primero los Salteños", votes: 214854 },
          { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 20176 },
          { name: "Fuerza Patria", votes: 78783 },
          { name: "Unión Cívica Radical", votes: 14669 },
          { name: "Movimiento al Socialismo", votes: 4322 },
          { name: "Partido de la Victoria", votes: 41950 },
          { name: "Política Obrera", votes: 10432 },
          { name: "La Libertad Avanza", votes: 245050 },
          { name: "Partido Renacer", votes: 10416 },
        ],
      },
    ],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 15 de la Junta Electoral Nacional de Salta (05/11/2025). Informa 3.373 mesas, 1.122.179 electores, 743.821 votantes (66,28%). Senado: 689.899 afirmativos, 29.815 blancos, 24.107 nulos; Diputados: 640.652 afirmativos, 82.812 blancos y 20.357 nulos. Las nueve agrupaciones en cada categoría concilian con sus afirmativos. Los 673 votos recurridos y 27 impugnados válidos en Senado, y 617 recurridos y 27 impugnados válidos en Diputados, se registran como subconjuntos, no se suman nuevamente.",
  },
  {
    jurisdiction: "Santa Cruz",
    actaNumber: "7",
    actaDate: "2025-10-31",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SANTA%20CRUZ.pdf",
    examinedPollingStations: 881,
    registeredVoters: 273145,
    voters: 176216,
    participationPct: 64.51,
    categories: [{
      category: "Diputados nacionales",
      emitted: 176216,
      affirmative: 166277,
      blank: 2229,
      nullVotes: 7710,
      challengedValidIncludedInAffirmative: 0,
      identityChallengedNullIncludedInNull: 0,
      partyVotes: [
        { name: "La Libertad Avanza", votes: 52646 },
        { name: "PRO - Propuesta Republicana", votes: 12882 },
        { name: "Fuerza Santacruceña", votes: 53421 },
        { name: "Coalición Cívica - ARI", votes: 5905 },
        { name: "Proyecto Alternativo", votes: 5528 },
        { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 8102 },
        { name: "Por Santa Cruz", votes: 25810 },
        { name: "Movimiento al Socialismo", votes: 1983 },
      ],
    }],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 7 de la Junta Electoral Nacional de Santa Cruz (31/10/2025). Informa 881 mesas nacionales, 273.145 electores habilitados, 176.216 votantes (64,51%). Diputados: 166.277 afirmativos, 2.229 blancos y 7.710 nulos. Las ocho agrupaciones suman exactamente los afirmativos y los totales cierran en 176.216 emitidos. El documento también incluye resultados de una categoría local del circuito Cañadón Seco; esa sección no se incorpora al conjunto nacional.",
  },

  {
    jurisdiction: "Santiago del Estero",
    actaNumber: "14",
    actaDate: "2025-10-31",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SANTIAGO%20DEL%20ESTERO.pdf",
    examinedPollingStations: 4728,
    registeredVoters: 828479,
    voters: 606179,
    participationPct: 73.17,
    categories: [
      {
        category: "Senadores nacionales",
        emitted: 606179,
        affirmative: 585393,
        blank: 10475,
        nullVotes: 10311,
        challengedValidIncludedInAffirmative: 0,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Despierta Santiago", votes: 48079 },
          { name: "Unite por la Libertad y la Dignidad", votes: 3792 },
          { name: "Nueva Izquierda", votes: 4743 },
          { name: "Frente Cívico por Santiago", votes: 329634 },
          { name: "Frente Fuerza Patria Peronista", votes: 113630 },
          { name: "Hacemos por Santiago", votes: 5191 },
          { name: "La Libertad Avanza", votes: 80324 },
        ],
      },
      {
        category: "Diputados nacionales",
        emitted: 606179,
        affirmative: 564752,
        blank: 33390,
        nullVotes: 8037,
        challengedValidIncludedInAffirmative: 0,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Despierta Santiago", votes: 58520 },
          { name: "Unite por la Libertad y la Dignidad", votes: 4282 },
          { name: "Nueva Izquierda", votes: 5506 },
          { name: "Frente Cívico por Santiago", votes: 290968 },
          { name: "Frente Fuerza Patria Peronista", votes: 117748 },
          { name: "Hacemos por Santiago", votes: 6261 },
          { name: "La Libertad Avanza", votes: 81467 },
        ],
      },
    ],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 14 de la Junta Electoral Nacional de Santiago del Estero (31/10/2025). Informa 828.479 electores, 4.728 mesas constituidas y 606.179 votos emitidos (73,17%). Senado: 585.393 afirmativos, 10.475 blancos y 10.311 nulos. Diputados: 564.752 afirmativos, 33.390 blancos y 8.037 nulos. Las siete agrupaciones de ambas categorías concilian exactamente con los afirmativos; ambos totales cierran en 606.179. La consulta definitiva firmada incluida al final del acta confirma los valores de agrupaciones y totales.",
  },
  {
    jurisdiction: "Tierra del Fuego, Antártida e Islas del Atlántico Sur",
    actaNumber: "8",
    actaDate: "2025-10-30",
    sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/TIERRA%20DEL%20FUEGO.pdf",
    examinedPollingStations: 455,
    registeredVoters: 154189,
    voters: 108565,
    participationPct: 70.41,
    categories: [
      {
        category: "Senadores nacionales",
        emitted: 108565,
        affirmative: 101332,
        blank: 2707,
        nullVotes: 4526,
        challengedValidIncludedInAffirmative: 244,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Frente Patriota Federal", votes: 1562 },
          { name: "Provincias Unidas", votes: 3637 },
          { name: "Partido Frente Grande", votes: 930 },
          { name: "Defendamos Tierra del Fuego", votes: 20879 },
          { name: "Fuerza Patria", votes: 31129 },
          { name: "Alianza La Libertad Avanza", votes: 40118 },
          { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 3077 },
        ],
      },
      {
        category: "Diputados nacionales",
        emitted: 108565,
        affirmative: 96804,
        blank: 7648,
        nullVotes: 4113,
        challengedValidIncludedInAffirmative: 244,
        identityChallengedNullIncludedInNull: 0,
        partyVotes: [
          { name: "Frente Patriota Federal", votes: 1382 },
          { name: "Movimiento al Socialismo", votes: 965 },
          { name: "Provincias Unidas", votes: 3062 },
          { name: "Partido Frente Grande", votes: 863 },
          { name: "Defendamos Tierra del Fuego", votes: 20103 },
          { name: "Fuerza Patria", votes: 30000 },
          { name: "Alianza La Libertad Avanza", votes: 37310 },
          { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 3119 },
        ],
      },
    ],
    validation: {
      deputyPartyVotesMatchAffirmative: true,
      senatePartyVotesMatchAffirmative: true,
      categoryTotalsMatchEmitted: true,
    },
    status: "transcribed-primary-source-validated",
    note: "Transcripción del Acta N.º 8 de la Junta Electoral Nacional de Tierra del Fuego, Antártida e Islas del Atlántico Sur (30/10/2025). Informa 455 mesas, 154.189 electores y 108.565 votantes (70,41%). Senado: 101.332 afirmativos, 2.707 blancos y 4.526 nulos. Diputados: 96.804 afirmativos, 7.648 blancos y 4.113 nulos. Los 239 votos recurridos válidos y 5 impugnados válidos son subconjuntos de los afirmativos, no se vuelven a sumar. Las agrupaciones de ambas categorías concilian exactamente y los totales cierran.",
  },
];

// Cifras parciales recopiladas de publicaciones y documentos secundarios.
// IMPORTANTE: no están cotejadas contra las actas definitivas firmadas por la CNE.
// No usar como resultados validados ni mezclar con legislative2025Results.
export type Legislative2025UnverifiedFigure = {
  jurisdiction: string;
  sourceStatus: "not-cross-checked-with-cne";
  sourceNote: string;
  voters: number | null;
  categories: {
    category: "Diputados nacionales" | "Senadores nacionales";
    emitted: number | null;
    affirmative: number | null;
    blank: number | null;
    nullVotes: number | null;
    partyVotes: { name: string; votes: number }[];
    partyVotesComplete: boolean;
  }[];
};

export const legislative2025UnverifiedFigures: Legislative2025UnverifiedFigure[] = [
  {
    jurisdiction: "Ciudad Autónoma de Buenos Aires",
    sourceStatus: "not-cross-checked-with-cne",
    sourceNote: "Cifras parciales recuperadas de una consulta de resultados del PJN y una publicación periodística que cita el escrutinio definitivo. No cotejadas con el acta firmada de la CNE. El documento secundario informa 7.286 mesas, 2.695.520 electores, 65,18% de participación y 1.756.902 votantes. La suma de agrupaciones del cuadro consultado presenta diferencias frente a los afirmativos reconstruidos; se muestran solo las fuerzas con cifras corroboradas en la publicación y se omiten los totales no conciliados.",
    voters: 1756902,
    categories: [
      {
        category: "Senadores nacionales",
        emitted: 1756902,
        affirmative: 1693942,
        blank: null,
        nullVotes: null,
        partyVotes: [
          { name: "La Libertad Avanza", votes: 854122 },
          { name: "Fuerza Patria", votes: 519119 },
          { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 92657 },
          { name: "Ciudadanos Unidos", votes: 86100 },
        ],
        partyVotesComplete: false,
      },
      {
        category: "Diputados nacionales",
        emitted: 1756902,
        affirmative: 1651242,
        blank: null,
        nullVotes: null,
        partyVotes: [
          { name: "La Libertad Avanza", votes: 783585 },
          { name: "Fuerza Patria", votes: 445340 },
          { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 150523 },
          { name: "Ciudadanos Unidos", votes: 99034 },
        ],
        partyVotesComplete: false,
      },
    ],
  },
  {
    jurisdiction: "San Juan",
    sourceStatus: "not-cross-checked-with-cne",
    sourceNote: "Cifras parciales publicadas por medios locales al cierre del escrutinio definitivo; no cotejadas con el acta firmada de la CNE. Se recuperaron los totales de votos válidos, blancos y nulos, y los resultados de las tres fuerzas principales. Falta recuperar el desglose completo de agrupaciones, por lo que la suma partidaria no representa el total afirmativo.",
    voters: 453441,
    categories: [
      {
        category: "Diputados nacionales",
        emitted: 453441,
        affirmative: 441252,
        blank: 4599,
        nullVotes: 7590,
        partyVotes: [
          { name: "Fuerza San Juan", votes: 147918 },
          { name: "Por San Juan", votes: 133329 },
          { name: "La Libertad Avanza", votes: 111743 },
        ],
        partyVotesComplete: false,
      },
    ],
  },
  {
    jurisdiction: "Tucumán",
    sourceStatus: "not-cross-checked-with-cne",
    sourceNote: "Desglose publicado por prensa local a partir del escrutinio definitivo. Las nueve agrupaciones suman 1.039.887 afirmativos; con 9.772 blancos y 17.851 nulos, el total coincide con 1.067.510 votantes. Estos cálculos aritméticos no sustituyen el cotejo con el acta firmada de la CNE.",
    voters: 1067510,
    categories: [
      {
        category: "Diputados nacionales",
        emitted: 1067510,
        affirmative: 1039887,
        blank: 9772,
        nullVotes: 17851,
        partyVotes: [
          { name: "Frente Tucumán Primero", votes: 526249 },
          { name: "La Libertad Avanza", votes: 365024 },
          { name: "Unidos por Tucumán", votes: 84085 },
          { name: "Fuerza Republicana", votes: 22600 },
          { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 17301 },
          { name: "CREO", votes: 8537 },
          { name: "Frente del Pueblo Unido", votes: 5973 },
          { name: "Del Trabajo y del Pueblo", votes: 5593 },
          { name: "Política para la Clase Obrera", votes: 4525 },
        ],
        partyVotesComplete: true,
      },
    ],
  },
];
