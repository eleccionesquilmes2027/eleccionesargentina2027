export type CongressionalBlock = { name: string; seats: number };
export type ChamberSnapshot = { seats: number; quorum: number; blocks: CongressionalBlock[]; sourceUrl: string; rosterUrl: string; sourceLabel: string };
export const congressSnapshot: { asOf: string; deputies: ChamberSnapshot; senate: ChamberSnapshot } = {
  asOf: "01/12/2026",
  deputies: {
    seats: 257, quorum: 129,
    sourceLabel: "Honorable Cámara de Diputados · listado de diputados por bloque",
    sourceUrl: "https://www.hcdn.gob.ar/diputados/diputados-por-bloque.html",
    rosterUrl: "https://www.hcdn.gob.ar/diputados/",
    blocks: [
      { name: "La Libertad Avanza", seats: 95 }, { name: "Unión por la Patria", seats: 92 },
      { name: "Provincias Unidas", seats: 18 }, { name: "PRO", seats: 12 },
      { name: "Argentina Federal", seats: 9 }, { name: "UCR - Unión Cívica Radical", seats: 6 },
      { name: "Elijo Catamarca", seats: 3 }, { name: "Independencia", seats: 3 },
      { name: "Coalición Cívica", seats: 2 }, { name: "Encuentro Federal", seats: 2 },
      { name: "MID - Movimiento de Integración y Desarrollo", seats: 2 }, { name: "Primero San Luis", seats: 2 },
      { name: "Producción y Trabajo", seats: 2 }, { name: "PTS - Frente de Izquierda y de Trabajadores Unidad", seats: 2 },
      { name: "Adelante Buenos Aires", seats: 1 }, { name: "Coherencia", seats: 1 },
      { name: "Defendamos Córdoba", seats: 1 }, { name: "Izquierda Socialista - Frente de Izquierda Unidad", seats: 1 },
      { name: "La Neuquinidad", seats: 1 }, { name: "Partido Obrero - Frente de Izquierda y de Trabajadores Unidad", seats: 1 },
      { name: "Por Santa Cruz", seats: 1 }
    ]
  },
  senate: {
    seats: 72, quorum: 37,
    sourceLabel: "Honorable Senado de la Nación · listado oficial por bloques",
    sourceUrl: "https://www.senado.gob.ar/senadores/listados/agrupados-por-bloques",
    rosterUrl: "https://www.senado.gob.ar/senadores/listados/listaSenadoRes",
    blocks: [
      { name: "Justicialista", seats: 22 }, { name: "La Libertad Avanza", seats: 21 },
      { name: "UCR - Unión Cívica Radical", seats: 10 }, { name: "Convicción Federal", seats: 3 },
      { name: "Frente Pro", seats: 3 }, { name: "Frente Cívico por Santiago", seats: 2 },
      { name: "Movere Santa Cruz", seats: 2 }, { name: "Movimiento por Misiones", seats: 2 },
      { name: "Provincias Unidas", seats: 2 }, { name: "Despierta Chubut", seats: 1 },
      { name: "Independencia", seats: 1 }, { name: "Justicia Social Federal", seats: 1 },
      { name: "La Neuquinidad", seats: 1 }, { name: "Primero los Salteños", seats: 1 }
    ]
  }
};
