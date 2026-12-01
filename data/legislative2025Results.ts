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
  examinedPollingStations: number;
  registeredVoters: number;
  voters: number;
  participationPct: number;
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
];
