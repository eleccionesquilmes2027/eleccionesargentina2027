export type Legislative2025District = {
  jurisdiction: string;
  deputies: number;
  senators: number;
  actaStatus: "published-pending-transcription" | "transcribed-primary-source-validated" | "transcribed-primary-source-review-required";
  sourceUrl: string;
};

const cneActasUrl = "https://www.electoral.gov.ar/nuevo/paginas/btn/actas2025.php";

export const legislative2025Districts: Legislative2025District[] = [
  { jurisdiction: "Buenos Aires", deputies: 35, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Ciudad Autónoma de Buenos Aires", deputies: 13, senators: 3, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Catamarca", deputies: 3, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Chaco", deputies: 4, senators: 3, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Chubut", deputies: 2, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Córdoba", deputies: 9, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Corrientes", deputies: 3, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Entre Ríos", deputies: 5, senators: 3, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/ENTRE%20RIOS.pdf" },
  { jurisdiction: "Formosa", deputies: 2, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Jujuy", deputies: 3, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "La Pampa", deputies: 3, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "La Rioja", deputies: 2, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Mendoza", deputies: 5, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Misiones", deputies: 3, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Neuquén", deputies: 3, senators: 3, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Río Negro", deputies: 2, senators: 3, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Salta", deputies: 3, senators: 3, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "San Juan", deputies: 3, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "San Luis", deputies: 3, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Santa Cruz", deputies: 3, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Santa Fe", deputies: 9, senators: 0, actaStatus: "transcribed-primary-source-review-required", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SANTA%20FE.pdf" },
  { jurisdiction: "Santiago del Estero", deputies: 3, senators: 3, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Tierra del Fuego, Antártida e Islas del Atlántico Sur", deputies: 2, senators: 3, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
  { jurisdiction: "Tucumán", deputies: 4, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: cneActasUrl },
];

export const legislative2025Totals = {
  districts: legislative2025Districts.length,
  deputies: legislative2025Districts.reduce((sum, district) => sum + district.deputies, 0),
  senateDistricts: legislative2025Districts.filter(district => district.senators > 0).length,
  senators: legislative2025Districts.reduce((sum, district) => sum + district.senators, 0),
};

export const legislative2025DataStatus = {
  electionDate: "2025-10-26",
  source: "Cámara Nacional Electoral — Actas de escrutinio definitivo, elecciones generales 2025",
  sourceUrl: cneActasUrl,
  legalSource: "Decreto 335/2025",
  legalSourceUrl: "https://www.argentina.gob.ar/normativa/nacional/decreto-335-2025-412945/texto",
  officialActasPublished: true,
  structuredResultsTranscribed: false,
  note: "La matriz documenta cargos sometidos a renovación según el Decreto 335/2025. Entre Ríos cuenta con una transcripción conciliada; Santa Fe tiene una transcripción parcial con una discrepancia interna del acta que requiere revisión; los otros 22 distritos siguen pendientes. Las actas deben procesarse y validarse distrito por distrito antes de cargar cifras.",
};
