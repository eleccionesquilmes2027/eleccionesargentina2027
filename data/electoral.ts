export type Jurisdiction = { name: string; type: "provincia" | "ciudad autónoma" };

export const jurisdictions: Jurisdiction[] = [
  { name: "Buenos Aires", type: "provincia" },
  { name: "Catamarca", type: "provincia" },
  { name: "Chaco", type: "provincia" },
  { name: "Chubut", type: "provincia" },
  { name: "Córdoba", type: "provincia" },
  { name: "Corrientes", type: "provincia" },
  { name: "Entre Ríos", type: "provincia" },
  { name: "Formosa", type: "provincia" },
  { name: "Jujuy", type: "provincia" },
  { name: "La Pampa", type: "provincia" },
  { name: "La Rioja", type: "provincia" },
  { name: "Mendoza", type: "provincia" },
  { name: "Misiones", type: "provincia" },
  { name: "Neuquén", type: "provincia" },
  { name: "Río Negro", type: "provincia" },
  { name: "Salta", type: "provincia" },
  { name: "San Juan", type: "provincia" },
  { name: "San Luis", type: "provincia" },
  { name: "Santa Cruz", type: "provincia" },
  { name: "Santa Fe", type: "provincia" },
  { name: "Santiago del Estero", type: "provincia" },
  { name: "Tierra del Fuego, Antártida e Islas del Atlántico Sur", type: "provincia" },
  { name: "Tucumán", type: "provincia" },
  { name: "Ciudad Autónoma de Buenos Aires", type: "ciudad autónoma" },
];

export const officialSources = [
  {
    id: "cne-2023",
    name: "Cámara Nacional Electoral — Elecciones 2023",
    institution: "Poder Judicial de la Nación",
    url: "https://electoral.gob.ar/nuevo/paginas/btn/elecc2023.php",
    scope: "Actas y escrutinios definitivos por distrito y categoría.",
    status: "Fuente primaria",
  },
  {
    id: "cne-2025",
    name: "Cámara Nacional Electoral — Actas definitivas 2025",
    institution: "Poder Judicial de la Nación",
    url: "https://www.electoral.gov.ar/nuevo/paginas/btn/actas2025.php",
    scope: "Actas de escrutinio definitivo de las elecciones generales 2025 por distrito.",
    status: "Fuente primaria · actas publicadas; carga estructurada pendiente",
  },
  {
    id: "cne-consulta-definitivos",
    name: "Cámara Nacional Electoral — Consulta de escrutinios definitivos",
    institution: "Poder Judicial de la Nación",
    url: "https://www.padron.gob.ar/publica/index.php",
    scope: "Consulta estadística por mesa y zona; el acta de cada Junta Electoral Nacional es el documento jurídicamente definitivo.",
    status: "Fuente oficial · consulta estadística; verificar contra actas",
  },
  {
    id: "dine-2025",
    name: "Dirección Nacional Electoral — Resultados provisionales 2025",
    institution: "Ministerio del Interior",
    url: "https://datos.mininterior.gob.ar/dataset/elecciones_legislativas_2025",
    scope: "Dataset de resultados provisorios por mesa; licencia CC BY 4.0.",
    status: "Fuente oficial · datos provisorios",
  },
  {
    id: "cne-2023-def",
    name: "Cámara Nacional Electoral — Actas definitivas 2023",
    institution: "Poder Judicial de la Nación",
    url: "https://www.electoral.gob.ar/nuevo/paginas/btn/actas_esc_generales2023.php",
    scope: "Actas de escrutinio definitivo de las elecciones generales 2023 por distrito.",
    status: "Fuente primaria",
  },
  {
    id: "codigo-electoral",
    name: "Código Electoral Nacional",
    institution: "Argentina.gob.ar",
    url: "https://www.argentina.gob.ar/interior/observatorioelectoral/normativa-electoral/normativa-electoral-nacional/codigo-electoral",
    scope: "Ley 19.945 y modificatorias; reglas del proceso electoral nacional.",
    status: "Normativa oficial",
  },
];

export const electionRecords = [
  {
    year: 2025,
    date: "2025-10-26",
    name: "Elecciones legislativas nacionales",
    stage: "Generales",
    categories: ["Diputados nacionales", "Senadores nacionales en los distritos que renovaron"],
    resultStatus: "Actas definitivas publicadas; transcripción estructurada pendiente",
    resultType: "definitive-published",
    sourceIds: ["cne-2025", "dine-2025"],
  },
  {
    year: 2023,
    date: "2023-10-22",
    name: "Elecciones nacionales generales",
    stage: "Generales · primera vuelta presidencial",
    categories: ["Presidente y vicepresidente", "Diputados nacionales", "Senadores nacionales", "Parlamentarios del Mercosur"],
    resultStatus: "Resultados presidenciales definitivos incorporados; otras categorías en proceso",
    resultType: "partial-definitive",
    sourceIds: ["cne-2023", "cne-2023-def"],
  },
  {
    year: 2023,
    date: "2023-11-19",
    name: "Elección presidencial — segunda vuelta (balotaje)",
    stage: "Segunda vuelta",
    categories: ["Presidente y vicepresidente"],
    resultStatus: "Resultados presidenciales definitivos incorporados",
    resultType: "definitive",
    sourceIds: ["cne-2023"],
  },
];

export const presidential2023 = {
  electionDate: "22 de octubre de 2023",
  category: "Presidente y vicepresidente de la Nación",
  scrutiny: "Definitivo",
  participation: 77.04,
  votes: [
    { name: "Unión por la Patria", votes: 9853492, affirmativePct: 36.78 },
    { name: "La Libertad Avanza", votes: 8034990, affirmativePct: 29.99 },
    { name: "Juntos por el Cambio", votes: 6379023, affirmativePct: 23.81 },
    { name: "Hacemos por Nuestro País", votes: 1802068, affirmativePct: 6.73 },
    { name: "Frente de Izquierda y de Trabajadores - Unidad", votes: 722061, affirmativePct: 2.70 },
  ],
  totals: {
    affirmative: 26791634,
    blank: 597051,
    valid: 27388685,
    null: 235235,
    emitted: 27623920,
  },
  sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/btn/elecc2023.php",
  note: "Escrutinio definitivo de la categoría presidencial. Porcentajes sobre votos afirmativos; la suma puede diferir mínimamente de 100% por redondeo. Los resultados de otras categorías y etapas deben consultarse en sus actas específicas.",
};

export const election2027Status = {
  status: "Sin cronograma oficial incorporado",
  note: "No se publican fecha, candidaturas, alianzas ni encuestas como datos confirmados hasta contar con convocatoria y documentación oficial.",
};


export const presidentialRunoff2023 = {
  electionDate: "19 de noviembre de 2023",
  category: "Presidente y vicepresidente de la Nación · segunda vuelta",
  scrutiny: "Definitivo",
  participation: 76.32,
  votes: [
    { name: "La Libertad Avanza — Javier Milei / Victoria Villarruel", votes: 14554560, affirmativePct: 55.65 },
    { name: "Unión por la Patria — Sergio Massa / Agustín Rossi", votes: 11598720, affirmativePct: 44.35 },
  ],
  totals: {
    affirmative: 26153280,
    blank: 417574,
    valid: 26570854,
    null: 450746,
    emitted: 27021600,
  },
  sourceUrl: "https://www.electoral.gov.ar/nuevo/paginas/btn/actas2023.php",
  note: "Escrutinio definitivo consolidado a partir de las actas de las 24 Juntas Electorales Nacionales. Porcentajes sobre votos afirmativos. Los totales nacionales incluyen los sufragios computados en las actas definitivas; participación publicada: 76,32%.",
};
