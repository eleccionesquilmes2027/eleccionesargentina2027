export type WikipediaElectorateFallback = {
  registeredVoters: number;
  sourceLabel: string;
  sourceUrl: string;
};

// Complemento del padrón 2025 publicado por distrito en Wikipedia.
// Se utiliza exclusivamente cuando la transcripción local del acta no contiene
// el número de electores; no reemplaza los votos de las actas de la CNE.
const wikipedia2025 = "https://es.wikipedia.org/wiki/Elecciones_legislativas_de_Argentina_de_2025";

export const legislative2025WikipediaElectorate: Record<string, WikipediaElectorateFallback> = {
  "Ciudad Autónoma de Buenos Aires": {
    registeredVoters: 2695520,
    sourceLabel: "Wikipedia (electores registrados, elección 2025)",
    sourceUrl: wikipedia2025,
  },
  "San Juan": {
    registeredVoters: 625116,
    sourceLabel: "Wikipedia (electores registrados, elección 2025)",
    sourceUrl: wikipedia2025,
  },
  "San Luis": {
    registeredVoters: 431356,
    sourceLabel: "Wikipedia (electores registrados, elección 2025)",
    sourceUrl: wikipedia2025,
  },
  "Tucumán": {
    registeredVoters: 1347742,
    sourceLabel: "Wikipedia (electores registrados, elección 2025)",
    sourceUrl: wikipedia2025,
  },
};
