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
    id: "decreto-335-2025",
    name: "Decreto 335/2025 — Convocatoria y distribución de cargos",
    institution: "Poder Ejecutivo Nacional · Boletín Oficial",
    url: "https://www.argentina.gob.ar/normativa/nacional/decreto-335-2025-412945/texto",
    scope: "Fecha de elección y bancas de Diputados y Senado sometidas a renovación por distrito.",
    status: "Normativa oficial",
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
  status: "Calendario nacional previsto; convocatoria formal pendiente",
  nationalDate: "2027-10-24",
  nationalDateStatus: "Fecha prevista por el artículo 53 del Código Electoral Nacional; sujeta a convocatoria formal.",
  primariesStatus: "Pendiente de definición legislativa: la reforma electoral con suspensión de PASO aún debe completar su trámite.",
  note: "No se publican candidaturas, alianzas ni encuestas como datos confirmados sin documentación oficial. Las fechas provinciales se clasifican según su grado de formalización.",
};

export type CalendarStatus = "decreto-publicado" | "anunciado-pendiente-decreto" | "fecha-legal-prevista";
export const election2027Calendar: {
  jurisdiction: string;
  date: string;
  event: string;
  status: CalendarStatus;
  detail: string;
  sourceUrl: string;
}[] = [
  {
    jurisdiction: "Neuquén",
    date: "2027-02-14",
    event: "Gobernador/a, vicegobernador/a, legislatura provincial y autoridades municipales",
    status: "decreto-publicado",
    detail: "Convocatoria publicada mediante Decreto 1860/2026. Incluye gobernador/a, vicegobernador/a, legislatura provincial y autoridades municipales.",
    sourceUrl: "https://boficial.neuquen.gov.ar/LeyesDecretosDetalle?Id=426435",
  },
  {
    jurisdiction: "Chubut",
    date: "2027-03-21",
    event: "Gobernador/a, vicegobernador/a y legislatura provincial",
    status: "decreto-publicado",
    detail: "Convocatoria publicada mediante Decreto 1872/2026. Incluye gobernador/a, vicegobernador/a y cargos legislativos provinciales.",
    sourceUrl: "https://electoralchubut.gob.ar/wp-content/uploads/2026/11/DTO-1872.pdf",
  },
  {
    jurisdiction: "Santa Fe",
    date: "2027-04-18",
    event: "PASO provinciales · gobernador/a, legisladores y cargos locales",
    status: "anunciado-pendiente-decreto",
    detail: "Fecha anunciada por el Poder Ejecutivo provincial para seleccionar candidaturas provinciales; formalización pendiente.",
    sourceUrl: "https://www.santafe.gov.ar/",
  },
  {
    jurisdiction: "Tucumán",
    date: "2027-05-09",
    event: "Gobernador/a, vicegobernador/a y cargos provinciales",
    status: "decreto-publicado",
    detail: "Convocatoria provincial informada para elegir gobernador/a, vicegobernador/a, legisladores, intendentes y concejales.",
    sourceUrl: "https://www.tucuman.gob.ar/",
  },
  {
    jurisdiction: "Salta",
    date: "2027-05-16",
    event: "Gobernador/a, vicegobernador/a y legislatura provincial",
    status: "decreto-publicado",
    detail: "Convocatoria oficializada mediante Decreto 762/2026 para elegir autoridades ejecutivas y legislativas provinciales.",
    sourceUrl: "https://electoralsalta.gob.ar/informacion/2027/cronograma.pdf",
  },
  {
    jurisdiction: "Santa Fe",
    date: "2027-06-13",
    event: "Elecciones generales provinciales · gobernador/a, legisladores y cargos locales",
    status: "anunciado-pendiente-decreto",
    detail: "Fecha anunciada por el Poder Ejecutivo provincial; formalización pendiente.",
    sourceUrl: "https://www.santafe.gov.ar/",
  },
  {
    jurisdiction: "Catamarca",
    date: "2027-10-24",
    event: "Gobernador/a, vicegobernador/a y cargos provinciales junto con la elección nacional",
    status: "anunciado-pendiente-decreto",
    detail: "Unificación anunciada por el gobernador; se debe actualizar al publicarse la convocatoria provincial.",
    sourceUrl: "https://www.catamarca.gob.ar/",
  },
  {
    jurisdiction: "Argentina",
    date: "2027-10-24",
    event: "Elecciones nacionales generales",
    status: "fecha-legal-prevista",
    detail: "Cuarto domingo de octubre conforme al artículo 53 del Código Electoral Nacional. Convocatoria formal pendiente.",
    sourceUrl: "https://www.argentina.gob.ar/interior/observatorioelectoral/normativa-electoral/normativa-electoral-nacional/codigo-electoral",
  },
];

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


// Proyección de cargos nacionales 2027 por distrito. Distribución periodística
// publicada el 02/12/2026; no reemplaza la convocatoria formal de la CNE.
export const deputies2027ByDistrict: { jurisdiction: string; seats: number }[] = [
  { jurisdiction: "Buenos Aires", seats: 35 },
  { jurisdiction: "Ciudad Autónoma de Buenos Aires", seats: 12 },
  { jurisdiction: "Catamarca", seats: 2 },
  { jurisdiction: "Chaco", seats: 3 },
  { jurisdiction: "Chubut", seats: 3 },
  { jurisdiction: "Córdoba", seats: 9 },
  { jurisdiction: "Corrientes", seats: 4 },
  { jurisdiction: "Entre Ríos", seats: 4 },
  { jurisdiction: "Formosa", seats: 3 },
  { jurisdiction: "Jujuy", seats: 3 },
  { jurisdiction: "La Pampa", seats: 2 },
  { jurisdiction: "La Rioja", seats: 3 },
  { jurisdiction: "Mendoza", seats: 5 },
  { jurisdiction: "Misiones", seats: 4 },
  { jurisdiction: "Neuquén", seats: 2 },
  { jurisdiction: "Río Negro", seats: 3 },
  { jurisdiction: "Salta", seats: 4 },
  { jurisdiction: "San Juan", seats: 3 },
  { jurisdiction: "San Luis", seats: 2 },
  { jurisdiction: "Santa Cruz", seats: 2 },
  { jurisdiction: "Santa Fe", seats: 10 },
  { jurisdiction: "Santiago del Estero", seats: 4 },
  { jurisdiction: "Tierra del Fuego, Antártida e Islas del Atlántico Sur", seats: 3 },
  { jurisdiction: "Tucumán", seats: 5 },
];

export const deputiesTotalByDistrict: { jurisdiction: string; totalSeats: number; sourceUrl: string }[] = [
  { jurisdiction: "Buenos Aires", totalSeats: 70, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Ciudad Autónoma de Buenos Aires", totalSeats: 25, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Catamarca", totalSeats: 5, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Chaco", totalSeats: 7, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Chubut", totalSeats: 5, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Córdoba", totalSeats: 18, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Corrientes", totalSeats: 7, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Entre Ríos", totalSeats: 9, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Formosa", totalSeats: 5, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Jujuy", totalSeats: 6, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "La Pampa", totalSeats: 5, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "La Rioja", totalSeats: 5, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Mendoza", totalSeats: 10, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Misiones", totalSeats: 7, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Neuquén", totalSeats: 5, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Río Negro", totalSeats: 5, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Salta", totalSeats: 7, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "San Juan", totalSeats: 6, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "San Luis", totalSeats: 5, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Santa Cruz", totalSeats: 5, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Santa Fe", totalSeats: 19, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Santiago del Estero", totalSeats: 7, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Tierra del Fuego, Antártida e Islas del Atlántico Sur", totalSeats: 5, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
  { jurisdiction: "Tucumán", totalSeats: 9, sourceUrl: "https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" },
];

export const senate2027Districts = [
  "Catamarca", "Chubut", "Córdoba", "Corrientes",
  "La Pampa", "Mendoza", "Santa Fe", "Tucumán",
];

const executiveElectionSource2027 = "https://www.clarin.com/informacion-general/vota-argentina-2027-cargos-juego-fechas-clave-elecciones_0_zbZlAL8re6.html";
export const executiveElections2027: {
  jurisdiction: string;
  office: string;
  date: string | null;
  sourceUrl: string;
}[] = [
  { jurisdiction: "Buenos Aires", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Catamarca", office: "Gobernador/a y vicegobernador/a", date: "2027-10-24", sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Chaco", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Chubut", office: "Gobernador/a y vicegobernador/a", date: "2027-03-21", sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Córdoba", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Entre Ríos", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Formosa", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Jujuy", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "La Pampa", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "La Rioja", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Mendoza", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Misiones", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Neuquén", office: "Gobernador/a y vicegobernador/a", date: "2027-02-14", sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Río Negro", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Salta", office: "Gobernador/a y vicegobernador/a", date: "2027-05-16", sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "San Juan", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "San Luis", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Santa Cruz", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Santa Fe", office: "Gobernador/a y vicegobernador/a", date: "2027-06-13", sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Tierra del Fuego, Antártida e Islas del Atlántico Sur", office: "Gobernador/a y vicegobernador/a", date: null, sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Tucumán", office: "Gobernador/a y vicegobernador/a", date: "2027-05-09", sourceUrl: executiveElectionSource2027 },
  { jurisdiction: "Ciudad Autónoma de Buenos Aires", office: "Jefe/a y vicejefe/a de Gobierno", date: null, sourceUrl: executiveElectionSource2027 },
];
