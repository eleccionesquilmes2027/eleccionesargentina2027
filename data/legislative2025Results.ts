export type Legislative2025CategoryResult = {
  category: "Diputados nacionales" | "Senadores nacionales";
  emitted: number;
  affirmative: number;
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
  };
  status: "transcribed-primary-source-validated";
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
